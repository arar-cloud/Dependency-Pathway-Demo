import _ from 'lodash';

export interface RawInvoicePayload {
  invoice_id?: string;
  customer_name?: string;
  currency_code?: string;
  amount_cents?: number;
  metadata?: Record<string, string>;
  internal_debug_token?: string;
}

export interface NormalizedInvoice {
  invoiceId: string;
  customerName: string;
  currencyCode: string;
  amountCents: number;
  metadata: Record<string, string>;
}

const DEFAULT_INVOICE: NormalizedInvoice = {
  invoiceId: 'inv-unknown',
  customerName: 'Guest Account',
  currencyCode: 'USD',
  amountCents: 0,
  metadata: {},
};

export function normalizeInvoicePayload(raw: RawInvoicePayload): NormalizedInvoice {
  const cleanPicked = _.pick(raw, [
    'invoice_id',
    'customer_name',
    'currency_code',
    'amount_cents',
    'metadata',
  ]);

  const camelMapped: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(cleanPicked)) {
    camelMapped[_.camelCase(key)] = value;
  }

  return _.merge({}, DEFAULT_INVOICE, camelMapped) as NormalizedInvoice;
}
