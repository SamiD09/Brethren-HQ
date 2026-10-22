export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs' && process.env.NODE_ENV === 'development') {
    const { ensureStartupCheck } = await import('@/server/auth/startup-check');
    ensureStartupCheck();
  }
}
