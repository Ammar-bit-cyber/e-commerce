// Temporary diagnostic. Delete after use.
// Sends a deliberately fake authorization code to Google's token endpoint.
// Google validates client credentials before the code, so the error name
// tells us whether this deployment holds the correct OAuth client secret.
// Never returns any env value.

const REDIRECT_URI =
  "https://e-commerce-mocha-rho-31.vercel.app/api/auth/callback/google";

export async function GET() {
  const id = process.env.AUTH_GOOGLE_ID ?? "";
  const secret =
    process.env.GOOGLE_CLIENT_SECRET || process.env.AUTH_GOOGLE_SECRET || "";
  const secretSource = process.env.GOOGLE_CLIENT_SECRET
    ? "GOOGLE_CLIENT_SECRET"
    : process.env.AUTH_GOOGLE_SECRET
      ? "AUTH_GOOGLE_SECRET"
      : "NONE";

  const body = new URLSearchParams({
    grant_type: "authorization_code",
    code: "00000000000000000000000000000000000000000000000000000000",
    client_id: id,
    client_secret: secret,
    redirect_uri: REDIRECT_URI,
  });

  let status = 0;
  let parsed = {};

  try {
    const res = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body,
    });
    status = res.status;
    parsed = await res.json();
  } catch (error) {
    return Response.json({ verdict: "NETWORK_ERROR", detail: String(error) });
  }

  return Response.json({
    googleStatus: status,
    googleError: parsed.error ?? null,
    secretSource,
    presentVarNames: Object.keys(process.env)
      .filter((k) => /GOOGLE|AUTH|NEXTAUTH|MONGO/i.test(k))
      .sort(),
    newNameConfigured: Boolean(process.env.GOOGLE_CLIENT_SECRET),
    idMatchesExpected:
      id === "883829568839-r5n3b4u44sfh4hglqq3tct2eu98af6r6.apps.googleusercontent.com",
    secretConfigured: secret.length > 0,
    secretLength: secret.length,
    secretHasGocpxPrefix: secret.startsWith("GOCSPX-"),
    verdict:
      parsed.error === "invalid_client"
        ? "SECRET_IS_WRONG"
        : parsed.error === "invalid_grant"
          ? "SECRET_IS_CORRECT"
          : "UNEXPECTED",
  });
}
