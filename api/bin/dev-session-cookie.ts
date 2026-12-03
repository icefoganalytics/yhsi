// Development only: prints an `appSession` cookie for a local user that holds every role, so the
// web app can be exercised (by hand or by web/scripts/smoke-routes.mjs) without the OIDC provider.
//
// Usage: dev api npx ts-node -r tsconfig-paths/register bin/dev-session-cookie.ts [email]
//
// The cookie is encrypted exactly as express-openid-connect does it (compact JWE, alg "dir",
// enc "A256GCM", key derived from SECRET via HKDF), so it only works where SECRET is known.
import { createCipheriv, hkdfSync, randomBytes } from "crypto"

import db from "@/db/db-client"
import { UserRoleOptions } from "@/middleware/authorization"

const DEV_SESSION_DURATION_SECONDS = 24 * 60 * 60

function base64Url(input: Buffer | string): string {
  return Buffer.from(input).toString("base64url")
}

function encryptSession(payload: object, secret: string, header: object): string {
  const key = Buffer.from(hkdfSync("sha256", secret, Buffer.alloc(0), "JWE CEK", 32))
  const protectedHeader = base64Url(JSON.stringify({ alg: "dir", enc: "A256GCM", ...header }))
  const iv = randomBytes(12)
  const cipher = createCipheriv("aes-256-gcm", key, iv)
  cipher.setAAD(Buffer.from(protectedHeader, "ascii"))
  const ciphertext = Buffer.concat([cipher.update(JSON.stringify(payload), "utf8"), cipher.final()])

  return [
    protectedHeader,
    "",
    base64Url(iv),
    base64Url(ciphertext),
    base64Url(cipher.getAuthTag()),
  ].join(".")
}

async function main() {
  if (process.env.NODE_ENV !== "development")
    throw new Error("dev-session-cookie is development only.")

  const secret = process.env.SECRET
  if (!secret) throw new Error("SECRET is unset.")

  const email = process.argv[2] || "dev.user@yhsi.localhost"
  const attributes = {
    first_name: "Dev",
    last_name: "User",
    roles: UserRoleOptions.join(","),
    status: "Active",
  }
  const existing = await db("Security.User").where({ email }).first()
  if (existing) {
    await db("Security.User").where({ id: existing.id }).update(attributes)
  } else {
    await db("Security.User").insert({ email, ...attributes })
  }

  const now = Math.floor(Date.now() / 1000)
  // express-openid-connect only decodes id_token claims; it does not re-verify the signature.
  const idToken = [
    base64Url(JSON.stringify({ alg: "none", typ: "JWT" })),
    base64Url(
      JSON.stringify({
        sub: `dev|${email}`,
        email,
        email_verified: true,
        given_name: attributes.first_name,
        family_name: attributes.last_name,
        name: `${attributes.first_name} ${attributes.last_name}`,
        iat: now,
        exp: now + DEV_SESSION_DURATION_SECONDS,
      })
    ),
    "",
  ].join(".")

  const cookie = encryptSession({ id_token: idToken }, secret, {
    iat: now,
    uat: now,
    exp: now + DEV_SESSION_DURATION_SECONDS,
  })
  console.log(`appSession=${cookie}`)
}

main()
  .catch((error) => {
    console.error(error)
    process.exitCode = 1
  })
  .finally(() => db.destroy())
