export const ADMIN_EMAIL =
  process.env.NEXT_PUBLIC_ADMIN_EMAIL || "m.ammar.khan25786@gmail.com";

export function isAdminSession(session) {
  return session?.user?.email === ADMIN_EMAIL;
}
