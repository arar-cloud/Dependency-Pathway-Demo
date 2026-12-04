import express, { type Request, type Response } from 'express';
import { normalizeInvoicePayload } from './normalize';
import { parseInvoiceFilterQuery } from './query';
import { isSupportedWebhookSchema } from './versioning';

export function createInvoiceApp() {
  const app = express();
  app.use(express.json());

  app.get('/health', (_req: Request, res: Response) => {
    res.json({ ok: true, service: 'invoice-pulse' });
  });

  app.get('/invoices', (req: Request, res: Response) => {
    const rawQuery = req.originalUrl.includes('?') ? req.originalUrl.split('?')[1] : '';
    const filter = parseInvoiceFilterQuery(rawQuery);
    res.json({ filter, items: [] });
  });

  app.post('/webhooks/invoice', (req: Request, res: Response) => {
    const schemaVersion = req.header('x-schema-version');
    if (!isSupportedWebhookSchema(schemaVersion)) {
      res.status(400).json({ error: 'unsupported_schema_version' });
      return;
    }
    const normalized = normalizeInvoicePayload(req.body ?? {});
    res.status(202).json({ accepted: true, invoice: normalized });
  });

  return app;
}
