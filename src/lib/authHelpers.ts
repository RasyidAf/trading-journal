/**
 * Defer Supabase DB calls until after onAuthStateChange returns.
 * @see https://supabase.com/docs/guides/troubleshooting/why-is-my-supabase-api-call-not-returning-PGzXw0
 */
export function deferAfterAuthCallback(work: () => void): void {
  setTimeout(work, 0);
}
