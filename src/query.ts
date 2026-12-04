import qs from 'qs';

export interface InvoiceFilter {
  status: string[];
  minCents: number;
  maxCents: number;
}

export function parseInvoiceFilterQuery(queryString: string): InvoiceFilter {
  const parsed = qs.parse(queryString, { ignoreQueryPrefix: true });
  const rawStatuses = parsed.status;
  const status = Array.isArray(rawStatuses)
    ? rawStatuses.map(String)
    : typeof rawStatuses === 'string' && rawStatuses.trim()
      ? [rawStatuses.trim()]
      : ['open'];

  const minCents = Math.max(0, Number(parsed.minCents ?? 0) || 0);
  const maxCents = Number(parsed.maxCents ?? 10_000_000) || 10_000_000;

  return { status, minCents, maxCents };
}
