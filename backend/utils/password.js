import { randomBytes, scrypt as scryptCallback, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const scrypt = promisify(scryptCallback);
const PREFIX = "scrypt";
const KEY_LENGTH = 64;

export function isHashed(stored) {
    return typeof stored === "string" && stored.startsWith(`${PREFIX}$`);
}

//saved as scrypt$salt$hash, so the real password is never stored
export async function hashPassword(password) {
    const salt = randomBytes(16).toString("hex");
    const key = await scrypt(String(password), salt, KEY_LENGTH);
    return `${PREFIX}$${salt}$${key.toString("hex")}`;
}

export async function verifyPassword(password, stored) {
    if (typeof password !== "string" || typeof stored !== "string") return false;

    //old accounts still have a plain password until their next login
    if (!isHashed(stored)) {
        const a = Buffer.from(password);
        const b = Buffer.from(stored);
        return a.length === b.length && timingSafeEqual(a, b);
    }

    const [, salt, hash] = stored.split("$");
    if (!salt || !hash) return false;
    const expected = Buffer.from(hash, "hex");
    const actual = await scrypt(password, salt, KEY_LENGTH);
    return expected.length === actual.length && timingSafeEqual(expected, actual);
}
