# Dependency Pathway Demo

Node.js + TypeScript service (`InvoicePulse`) built to demonstrate Swayashin's `dependency@1.0.0` automated security remediation workflow with `npm` + `package-lock.json` (v3).

## Seeded Real Vulnerabilities
- **Direct minimal upgrades**: `lodash@4.17.20`, `semver@7.5.1`, `qs@6.11.0`
- **Transitive / parent upgrade**: `express@4.18.2` (pulling vulnerable `path-to-regexp@0.1.7` and nested middleware advisories)
- **Unused vulnerable dependency cleanup**: `minimist@1.2.5` (declared in `dependencies` and locked in `package-lock.json`, zero imports in source)

## Local Verification

```bash
npm install
npm test
npm audit
```
