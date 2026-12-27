const paths = new Set(['/clickless/install/', '/diypets/', '/postie/']);

export function reportProjectCta(event, adapter, origin) {
  // An interaction is not consent, and the adapter must ask the consent layer
  // again on every click so an opt-out also takes effect without reloading.
  if (event?.isTrusted !== true || event.defaultPrevented || event.button !== 0) return false;
  const link = event.target?.closest?.('a[data-insights-cta]');
  if (!link || !adapter || typeof adapter.hasAnalyticsConsent !== 'function' ||
      typeof adapter.record !== 'function') return false;
  try {
    const target = new URL(link.href, origin);
    if (target.origin !== origin || !paths.has(target.pathname) || target.search || target.hash) return false;
    if (adapter.hasAnalyticsConsent() !== true) return false;
    adapter.record('insights_project_cta'); // No URL, query, label, user or project identifier.
    return true;
  } catch {
    return false; // Never break navigation if consent or telemetry fails.
  }
}

if (typeof document !== 'undefined') {
  document.addEventListener('click', event => {
    reportProjectCta(event, globalThis.smDexConsentAnalytics, location.origin);
  });
}
