import { resolveWebOrigins } from './cors-origins';

describe('resolveWebOrigins', () => {
  it('merges localhost defaults outside production', () => {
    const origins = resolveWebOrigins('https://preview.example', 'development');
    expect(origins).toContain('https://preview.example');
    expect(origins).toContain('http://localhost:5173');
  });

  it('merges configured origins with known Vercel fallbacks in production', () => {
    const origins = resolveWebOrigins(
      'https://admin.vercel.app, https://admin.example.com',
      'production',
    );
    expect(origins).toEqual([
      'https://admin.vercel.app',
      'https://admin.example.com',
      'https://saru-app.vercel.app',
      'https://saru-app-guzv.vercel.app',
    ]);
  });

  it('still allows known Vercel hosts when WEB_ORIGIN is unset', () => {
    expect(resolveWebOrigins(undefined, 'production')).toEqual([
      'https://saru-app.vercel.app',
      'https://saru-app-guzv.vercel.app',
    ]);
  });
});
