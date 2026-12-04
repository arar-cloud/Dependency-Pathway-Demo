import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import type { AddressInfo } from 'node:net';
import { createInvoiceApp, normalizeInvoicePayload, parseInvoiceFilterQuery, isSupportedWebhookSchema } from '../src';

function requestJson(
  port: number,
  method: string,
  path: string,
  headers: Record<string, string> = {},
  body?: unknown
): Promise<{ status: number; json: any }> {
  return new Promise((resolve, reject) => {
    const payload = body !== undefined ? JSON.stringify(body) : undefined;
    const req = http.request(
      {
        hostname: '127.0.0.1',
        port,
        path,
        method,
        headers: {
          ...headers,
          ...(payload ? { 'content-type': 'application/json', 'content-length': Buffer.byteLength(payload) } : {}),
        },
      },
      (res) => {
        const chunks: Buffer[] = [];
        res.on('data', (chunk) => chunks.push(chunk));
        res.on('end', () => {
          const raw = Buffer.concat(chunks).toString('utf8');
          resolve({ status: res.statusCode ?? 0, json: JSON.parse(raw) });
        });
      }
    );
    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
}

test('normalizeInvoicePayload strips unknown fields and camelCases properties', () => {
  const out = normalizeInvoicePayload({
    invoice_id: 'inv-402',
    customer_name: 'Acme Studio',
    currency_code: 'EUR',
    amount_cents: 12900,
    internal_debug_token: 'secret-should-strip',
    metadata: { region: 'eu-west' },
  });
  assert.equal(out.invoiceId, 'inv-402');
  assert.equal(out.customerName, 'Acme Studio');
  assert.equal(out.currencyCode, 'EUR');
  assert.equal(out.amountCents, 12900);
  assert.equal((out as any).internalDebugToken, undefined);
});

test('parseInvoiceFilterQuery parses array statuses and numeric bounds', () => {
  const filter = parseInvoiceFilterQuery('?status[]=paid&status[]=open&minCents=500&maxCents=25000');
  assert.deepEqual(filter, { status: ['paid', 'open'], minCents: 500, maxCents: 25000 });
});

test('isSupportedWebhookSchema validates semver >= 2.1.0', () => {
  assert.equal(isSupportedWebhookSchema('2.1.4'), true);
  assert.equal(isSupportedWebhookSchema('2.0.9'), false);
  assert.equal(isSupportedWebhookSchema('invalid'), false);
});

test('InvoicePulse HTTP server handles GET /invoices and POST /webhooks/invoice cleanly', async () => {
  const app = createInvoiceApp();
  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address() as AddressInfo;

  try {
    const badSchema = await requestJson(port, 'POST', '/webhooks/invoice', { 'x-schema-version': '1.8.0' }, {});
    assert.equal(badSchema.status, 400);
    assert.equal(badSchema.json.error, 'unsupported_schema_version');

    const accepted = await requestJson(
      port,
      'POST',
      '/webhooks/invoice',
      { 'x-schema-version': '2.3.1' },
      { invoice_id: 'inv-99', amount_cents: 4500 }
    );
    assert.equal(accepted.status, 202);
    assert.equal(accepted.json.invoice.invoiceId, 'inv-99');

    const queried = await requestJson(port, 'GET', '/invoices?status[]=overdue&minCents=100');
    assert.equal(queried.status, 200);
    assert.deepEqual(queried.json.filter.status, ['overdue']);
    assert.equal(queried.json.filter.minCents, 100);
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
});
