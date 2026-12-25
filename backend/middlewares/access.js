import jwt from "jsonwebtoken";
import { clerkMiddleware, createClerkClient, getAuth, verifyToken } from "@clerk/express";
import Appointment from "../models/Appointment.js";
import Doctor from "../models/Doctor.js";

//Who can do what:
//  admin   - signs in on the admin app with an email listed in ADMIN_EMAILS
//  doctor  - signs in with email and password, and gets our own JWT
//  patient - signs in on the patient app with Clerk

const EMAIL_CACHE_MS = 5 * 60 * 1000;
const emailCache = new Map();

const deny = (res, status, message) => res.status(status).json({ success: false, message });

function readBearerToken(req) {
    const header = req.headers.authorization || "";
    return header.startsWith("Bearer ") ? header.slice(7).trim() : null;
}

function adminEmails() {
    return (process.env.ADMIN_EMAILS || "")
        .split(",")
        .map((email) => email.trim().toLowerCase())
        .filter(Boolean);
}

//the admin app has its own Clerk project, so it needs its own secret key
const adminSecretKey = () => process.env.ADMIN_CLERK_SECRET_KEY || process.env.CLERK_SECRET_KEY;

const clerkApi = {
    verify: (token) => verifyToken(token, { secretKey: adminSecretKey() }),
    async verifiedEmails(userId) {
        const user = await createClerkClient({ secretKey: adminSecretKey() }).users.getUser(userId);
        return user.emailAddresses
            .filter((item) => item.verification?.status === "verified")
            .map((item) => item.emailAddress.toLowerCase());
    },
};

async function isAdminToken(token, api) {
    const allowed = adminEmails();
    if (!allowed.length) {
        console.warn("ADMIN_EMAILS is not set, so nobody can use the admin routes.");
        return false;
    }

    const { sub: userId } = await api.verify(token);
    const cached = emailCache.get(userId);
    let emails = cached && cached.expires > Date.now() ? cached.emails : null;
    if (!emails) {
        emails = await api.verifiedEmails(userId);
        emailCache.set(userId, { emails, expires: Date.now() + EMAIL_CACHE_MS });
    }
    return emails.some((email) => allowed.includes(email));
}

async function readDoctor(token) {
    const payload = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ["HS256"] });
    if (payload.role !== "doctor") return null;
    return Doctor.findById(payload.id).select("-password");
}

//sets req.actor to { role: "admin" } or { role: "doctor", id }
export function createIdentify(api = clerkApi) {
    return async function identify(req, res, next) {
        const token = readBearerToken(req);
        if (!token) return deny(res, 401, "Please sign in to continue");

        try {
            const algorithm = jwt.decode(token, { complete: true })?.header?.alg;
            if (algorithm === "HS256") {
                const doctor = await readDoctor(token);
                if (!doctor) return deny(res, 401, "Please sign in again");
                req.doctor = doctor;
                req.actor = { role: "doctor", id: String(doctor._id) };
                return next();
            }
            if (await isAdminToken(token, api)) {
                req.actor = { role: "admin" };
                return next();
            }
            return deny(res, 403, "This account does not have admin access");
        } catch (err) {
            console.error("Sign-in check failed:", err?.reason || err?.message || err);
            return deny(res, 401, "Your sign-in has expired. Please sign in again");
        }
    };
}

export function requireAdmin(req, res, next) {
    if (req.actor?.role === "admin") return next();
    return deny(res, 403, "Only an admin can do this");
}

//for /doctor/:doctorId
export function requireAdminOrSameDoctor(req, res, next) {
    if (req.actor?.role === "admin" || req.actor?.id === String(req.params.doctorId)) return next();
    return deny(res, 403, "You can only see your own appointments");
}

//for /:id of an appointment
export async function requireAdminOrAppointmentDoctor(req, res, next) {
    if (req.actor?.role === "admin") return next();
    try {
        const appointment = await Appointment.findById(req.params.id).select("doctorId").lean();
        if (!appointment) return deny(res, 404, "Appointment not found");
        if (String(appointment.doctorId) === req.actor?.id) return next();
        return deny(res, 403, "You can only change your own appointments");
    } catch (err) {
        console.error("Appointment access check failed:", err?.message || err);
        return deny(res, 400, "Invalid appointment");
    }
}

const identify = createIdentify();

export const adminOnly = [identify, requireAdmin];
export const adminOrSameDoctor = [identify, requireAdminOrSameDoctor];
export const adminOrAppointmentDoctor = [identify, requireAdminOrAppointmentDoctor];

export const patientOnly = [
    clerkMiddleware(),
    (req, res, next) => (getAuth(req)?.userId ? next() : deny(res, 401, "Please sign in to continue")),
];
