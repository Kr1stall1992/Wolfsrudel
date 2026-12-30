import { generateKeyPairSync } from "node:crypto";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";

const { publicKey, privateKey } = generateKeyPairSync("ec", { namedCurve: "prime256v1" });
const publicJwk = publicKey.export({ format: "jwk" });
const privateJwk = privateKey.export({ format: "jwk" });
const vapidPublicKey = Buffer.from([4, ...Buffer.from(publicJwk.x, "base64url"), ...Buffer.from(publicJwk.y, "base64url")])
  .toString("base64url");

const tempDirectory = await mkdtemp(join(tmpdir(), "wolfsrudel-push-"));
const envFile = join(tempDirectory, "push-secrets.env");
try {
  await writeFile(envFile, [
    `VAPID_PUBLIC_KEY=${vapidPublicKey}`,
    `VAPID_PRIVATE_KEY=${privateJwk.d}`,
    "VAPID_SUBJECT=https://github.com/Kr1stall1992/Wolfsrudel",
    "",
  ].join("\n"), { mode: 0o600 });

  const result = spawnSync("supabase", ["secrets", "set", "--env-file", envFile], { stdio: "inherit" });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exitCode = result.status ?? 1;
  else console.log("VAPID-Schlüssel wurden gesetzt. Dieses Setup nicht erneut ausführen.");
} finally {
  await rm(tempDirectory, { recursive: true, force: true });
}
