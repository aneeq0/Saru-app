const DEV_WEB_ORIGINS = [
  'http://localhost:5173',
  'http://localhost:5174',
  'http://127.0.0.1:5173',
  'http://127.0.0.1:5174',
] as const;

/** Known Vercel admin hosts — always allowed so login works if WEB_ORIGIN is stale. */
const PROD_FALLBACK_ORIGINS = [
  'https://saru-app.vercel.app',
  'https://saru-app-guzv.vercel.app',
] as const;

/**
 * Resolve browser origins allowed for CORS / Socket.IO.
 * Production uses WEB_ORIGIN (comma-separated) plus known Vercel fallbacks.
 * Dev merges localhost defaults.
 */
export function resolveWebOrigins(
  webOrigin: string | undefined,
  nodeEnv = process.env.NODE_ENV,
): string[] {
  const configured = (webOrigin ?? '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  if (nodeEnv === 'production') {
    return [...new Set([...configured, ...PROD_FALLBACK_ORIGINS])];
  }

  return [...new Set([...configured, ...DEV_WEB_ORIGINS])];
}
