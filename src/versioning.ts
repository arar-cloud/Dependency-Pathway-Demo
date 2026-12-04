import semver from 'semver';

const MINIMUM_WEBHOOK_VERSION = '>=2.1.0';

export function isSupportedWebhookSchema(versionHeader: string | undefined): boolean {
  const cleaned = semver.coerce(versionHeader ?? '');
  if (!cleaned) return false;
  return semver.satisfies(cleaned, MINIMUM_WEBHOOK_VERSION);
}
