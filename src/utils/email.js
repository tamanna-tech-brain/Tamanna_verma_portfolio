/**
 * Email obfuscation helpers.
 * Email parts live in src/data/profile.json so no plain user@domain literal
 * is embedded in static markup or scraped directly from the initial DOM.
 */

export function isEmailTodo(emailConfig) {
  if (!emailConfig || emailConfig.isTodo) return true;
  const joined = [
    ...(emailConfig.userParts || []),
    ...(emailConfig.domainParts || []),
  ].join('');
  return !joined || joined.includes('TODO');
}

export function buildEmailAddress(emailConfig) {
  if (!emailConfig) return '';
  const user = (emailConfig.userParts || []).join('');
  const domain = (emailConfig.domainParts || []).join('.');
  if (!user || !domain) return '';
  return `${user}@${domain}`;
}

export function formatObfuscatedDisplay(emailConfig) {
  if (!emailConfig) return 'TODO_EMAIL [at] TODO_DOMAIN [dot] com';
  const user = (emailConfig.userParts || []).join('');
  const domain = (emailConfig.domainParts || []).join(' [dot] ');
  return `${user} [at] ${domain}`;
}
