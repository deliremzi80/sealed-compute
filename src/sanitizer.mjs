/**
 * SealedCompute — Metadata Sanitizer & Pre-Flight Privacy Firewall
 * Strips agent IP, prompt text, internal hostnames, and treasury balances
 * before any intent leaves the host toward NEAR Intents or a compute provider.
 */

const FORBIDDEN_FIELDS = [
  'prompt',
  'systemPrompt',
  'apiKey',
  'seed',
  'privateKey',
  'hostIp',
  'clientIp',
  'treasuryBalance',
  'agentClusterId',
  'localPath',
];

const IP_RE = /\b(?:\d{1,3}\.){3}\d{1,3}\b/g;
const WIN_PATH_RE = /[A-Za-z]:\\[^\s"']+/g;
const UNIX_HOME_RE = /\/(?:home|Users)\/[^\s"']+/g;

export function sanitizeIntentPayload(input) {
  const findings = [];
  const clean = {};

  for (const [k, v] of Object.entries(input || {})) {
    if (FORBIDDEN_FIELDS.includes(k)) {
      findings.push({ level: 'CONFIRMED', field: k, reason: `Removed forbidden leaking field "${k}"` });
      continue;
    }
    if (typeof v === 'string') {
      let s = v;
      if (IP_RE.test(s)) {
        findings.push({ level: 'CONFIRMED', field: k, reason: `Redacted raw IPv4 address in "${k}"` });
        s = s.replace(IP_RE, '[REDACTED_IP]');
      }
      if (WIN_PATH_RE.test(s) || UNIX_HOME_RE.test(s)) {
        findings.push({ level: 'CONFIRMED', field: k, reason: `Redacted local filesystem path in "${k}"` });
        s = s.replace(WIN_PATH_RE, '[REDACTED_PATH]').replace(UNIX_HOME_RE, '[REDACTED_PATH]');
      }
      clean[k] = s;
    } else {
      clean[k] = v;
    }
  }

  return {
    clean,
    findings,
    leaksBlocked: findings.length,
  };
}
