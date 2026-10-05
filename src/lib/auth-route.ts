// Session restoration must also leave the sign-in page. Never interrupt a
// password recovery flow or redirect users away from a manual deep link.
export function restoredSessionRoute(
  hash: string,
  event: string,
  intent: string | null,
  recovery: boolean,
  completed: boolean,
): string | null {
  if (event === 'PASSWORD_RECOVERY' || intent === 'recovery') return '/auth/reset';
  if (recovery || hash.startsWith('#/auth/reset')) return null;
  const authEntry = hash === '#/auth' || hash.startsWith('#/auth?');
  if (intent || (authEntry && ['INITIAL_SESSION', 'SIGNED_IN'].includes(event)))
    return completed ? '/' : '/profile';
  return null;
}
