/**
 * Centralized error logging. Swap the body of `logError` for a real APM SDK
 * (e.g. Sentry.captureException) once a DSN/account is configured — every
 * call site already routes through here.
 */
export function logError(context: string, error: unknown, extra?: Record<string, unknown>): void {
  console.error(`[${context}]`, error, extra ?? "");
}
