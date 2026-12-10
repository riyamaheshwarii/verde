import {
  createHmac,
  timingSafeEqual,
} from "crypto";

const SECRET = process.env.ADMIN_SESSION_SECRET;

export const ADMIN_COOKIE_NAME = "verde_admin_session";

const SESSION_DURATION = 8 * 60 * 60 * 1000; // 8 hours

function getSecret() {
  if (!SECRET) {
    throw new Error("ADMIN_SESSION_SECRET is not configured.");
  }

  return SECRET;
}

export function createAdminToken(): string {
  const payload = {
    role: "admin",
    expiresAt: Date.now() + SESSION_DURATION,
  };

  const encodedPayload = Buffer.from(
    JSON.stringify(payload)
  ).toString("base64url");

  const signature = createHmac("sha256", getSecret())
    .update(encodedPayload)
    .digest("base64url");

  return `${encodedPayload}.${signature}`;
}

export function verifyAdminToken(token: string): boolean {
  try {
    const [encodedPayload, providedSignature] = token.split(".");

    if (!encodedPayload || !providedSignature) {
      return false;
    }

    const expectedSignature = createHmac("sha256", getSecret())
      .update(encodedPayload)
      .digest();

    const actualSignature = Buffer.from(
      providedSignature,
      "base64url"
    );

    if (
      actualSignature.length !== expectedSignature.length ||
      !timingSafeEqual(actualSignature, expectedSignature)
    ) {
      return false;
    }

    const payload = JSON.parse(
      Buffer.from(encodedPayload, "base64url").toString("utf8")
    );

    return (
      payload.role === "admin" &&
      typeof payload.expiresAt === "number" &&
      payload.expiresAt > Date.now()
    );
  } catch {
    return false;
  }
}