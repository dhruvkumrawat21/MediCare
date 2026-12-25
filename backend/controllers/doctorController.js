import Doctor from "../models/Doctor.js";
import { uploadToCloudinary, deleteFromCloudinary } from "../utils/cloudinary.js";
import { withUpcomingSlots } from "../utils/upcomingSlots.js";
import { hashPassword, isHashed, verifyPassword } from "../utils/password.js";
import jwt from "jsonwebtoken"


//this docter creation willl be done by the admin panel  


//Helper Functions
//this below function will convert time 12 hrs to number of minutes since midnight
//and also return am or pm accordingluly
const parseTimeToMinutes = (t = "") => {
    const [time = "0:00", ampm = ""] = (t || "").split(" ");
    const [hh = 0, mm = 0] = time.split(":").map(Number);
    let h = hh % 12;
    if ((ampm || "").toUpperCase() === "PM") h += 12;
    return h * 60 + (mm || 0);
};

//this below function is for removing the duplicate slot and return the slot after filtering by using the tume 
function dedupeAndSortSchedule(schedule = {}) {
    const out = {};
    Object.entries(schedule).forEach(([date, slots]) => {
        if (!Array.isArray(slots)) return;
        const uniq = Array.from(new Set(slots));
        uniq.sort((a, b) => parseTimeToMinutes(a) - parseTimeToMinutes(b));
        out[date] = uniq;
    });
    return out;
}

//this function accet the object or json string 
function parseScheduleInput(s) {
    if (!s) return {};
    if (typeof s === "string") {
        try {
            s = JSON.parse(s);
        } catch {
            return {};
        }
    }
    return dedupeAndSortSchedule(s || {});
}

//this will convert the doctor data to the plain text (as data coming from doctor schema is not a plain data)
function normalizeDocForClient(raw = {}) {
    const doc = { ...raw };

    // convert Mongoose Map to plain object
    if (doc.schedule && typeof doc.schedule.forEach === "function") {
        const obj = {};
        doc.schedule.forEach((val, key) => {
            obj[key] = Array.isArray(val) ? val : [];
        });
        doc.schedule = obj;
    } else if (!doc.schedule || typeof doc.schedule !== "object") {
        doc.schedule = {};
    }

    doc.availability = doc.availability === undefined ? "Available" : doc.availability;
    doc.patients = doc.patients ?? "";
    doc.rating = doc.rating ?? 0;
    doc.fee = doc.fee ?? doc.fees ?? 0;

    return doc;
}


//to create a Doctor
//this docter creation will be done by the admin panel 
export async function createDoctor(req, res) {
    try {
        const body = req.body || {};
        if (!body.email || !body.password || !body.name) {
            return res.status(400).json({
                success: false,
                message: "Name, Email, Password are Mandatory."
            })
        }
        const emailLC = (body.email || "").toLowerCase();
        if (await Doctor.findOne({ email: emailLC })) {
            return res.status(409).json({
                success: false,
                message: "Email already in use."
            })
        }
        let imageUrl = body.imageUrl || null;
        let imagePublicId = body.imagePublicId || null;
        if (req.file?.path) {
            const uploaded = await uploadToCloudinary(req.file.path, "Doctor");
            imageUrl = uploaded?.secure_url || uploaded?.url || imageUrl;
            imagePublicId = uploaded?.public_id || uploaded?.publicID || imagePublicId;
        }

        const schedule = parseScheduleInput(body.schedule);

        const doc = new Doctor({
            email: emailLC,
            password: await hashPassword(body.password),
            name: body.name,
            specialization: body.specialization || "",
            imageUrl,
            imagePublicId,
            availability: body.availability || "Available",
            experience: body.experience || "",
            qualifications: body.qualifications || "",
            location: body.location || "",
            about: body.about || "",
            fee: body.fee !== undefined ? Number(body.fee) : 0,
            schedule,
            success: body.success || "",
            patients: body.patients || "",
            rating: body.rating !== undefined ? Number(body.rating) : 0,
        });

        await doc.save();
        const secret = process.env.JWT_SECRET;
        if (!secret) {
            console.warn("JWT Secret not defined.");
            return res.status(500).json({
                success: false,
                message: "Server Misconfigure."
            });
        }
        const token = jwt.sign({
            id: doc._id.toString(),
            email: doc.email,
            role: "doctor"
        }, secret, { expiresIn: "7d" });
        const out = normalizeDocForClient(doc.toObject());
        delete out.password;
        return res.status(200).json({
            success: true,
            data: out,
            token
        });
    }
    catch (err) {
        console.error("CreatedDoctor error: ", err);
        return res.status(500).json({
            success: false,
            message: "Server Error"
        })
    }
}




//to get doctors
export const getDoctors = async (req, res) => {
    try {
        const { q = "", limit: limitRaw = 200, page: pageRaw = 1 } = req.query;     // limit per page is set to the 200 dr. per page
        const limit = Math.min(500, Math.max(1, parseInt(limitRaw, 10) || 200));
        const page = Math.max(1, parseInt(pageRaw, 10) || 1);
        const skip = (page - 1) * limit;    //if limit exceeded go to the next page

        const match = {};
        if (q && typeof q === "string" && q.trim()) {
            const re = new RegExp(q.trim(), "i");
            match.$or = [{ name: re }, { specialization: re }, { speciality: re }, { email: re }];  //filtering the doctor by specilization speciality and email 
        }

        const docs = await Doctor.aggregate([
            { $match: match },
            {
                $lookup: {
                    from: "appointments",
                    localField: "_id",
                    foreignField: "doctorId",
                    as: "appointments",
                },
            },
            {
                $addFields: {
                    appointmentsTotal: { $size: "$appointments" },
                    appointmentsCompleted: {
                        $size: {
                            $filter: { input: "$appointments", as: "a", cond: { $in: ["$$a.status", ["Confirmed", "Completed"]] } }
                        }
                    },
                    appointmentsCanceled: {
                        $size: {
                            $filter: { input: "$appointments", as: "a", cond: { $eq: ["$$a.status", "Canceled"] } }
                        }
                    },
                    earnings: {
                        $sum: {
                            $map: {
                                input: {
                                    $filter: { input: "$appointments", as: "a", cond: { $in: ["$$a.status", ["Confirmed", "Completed"]] } }
                                },
                                as: "p",
                                in: { $ifNull: ["$$p.fees", 0] }
                            }
                        }
                    }
                }
            },
            { $project: { appointments: 0, password: 0 } },
            { $sort: { name: 1 } },
            { $skip: skip },
            { $limit: limit }
        ]);

        //normalizing the data and fetching the data for the specific doctor 
        const normalized = docs.map((d) => ({
            _id: d._id,
            id: d._id,
            name: d.name || "",
            specialization: d.specialization || d.speciality || "",
            fee: d.fee ?? d.fees ?? d.consultationFee ?? 0,
            imageUrl: d.imageUrl || d.image || d.avatar || null,
            appointmentsTotal: d.appointmentsTotal || 0,
            appointmentsCompleted: d.appointmentsCompleted || 0,
            appointmentsCanceled: d.appointmentsCanceled || 0,
            earnings: d.earnings || 0,
            availability: d.availability ?? "Available",
            schedule: withUpcomingSlots(d.schedule),
            patients: d.patients ?? "",
            rating: d.rating ?? 0,
            about: d.about ?? "",
            experience: d.experience ?? "",
            qualifications: d.qualifications ?? "",
            location: d.location ?? "",
            success: d.success ?? "",
            raw: d,
        }));

        const total = await Doctor.countDocuments(match);   //total no of doctors present in db
        return res.json({ success: true, data: normalized, doctors: normalized, meta: { page, limit, total } });
    } catch (err) {
        console.error("getDoctors error :", err);
        return res.status(500).json({ success: false, message: "Server error" });
    }
};


//to get doctor by id  that is to fetch one doctor
export async function getDoctorById(req, res) {
    try {
        const { id } = req.params;
        const doc = await Doctor.findById(id).select("-password").lean();
        if (!doc) {
            return res.status(404).json({
                success: false,
                message: "doctor not found"
            });
        }
        return res.json({
            success: true,
            data: normalizeDocForClient({ ...doc, schedule: withUpcomingSlots(doc.schedule) }),
        });
    }
    catch (err) {
        console.error("getDoctorsById error :", err);
        return res.status(500).json({ success: false, message: "Server error" });
    }
}



// to update teh doctor
export async function updateDoctor(req, res) {
    try {
        const { id } = req.params;
        const body = req.body || {};

        if (!req.doctor || String(req.doctor._id || req.doctor.id) !== String(id)) {
            return res.status(403).json({ success: false, message: "Not authorized to update this doctor" });
        }

        //doctor not existing
        const existing = await Doctor.findById(id);
        if (!existing) return res.status(404).json({ success: false, message: "Doctor not found" });

        //if  doctor exists and we want to update the image of the doctor
        //then previous one should be deleted from the cloudinary 
        //and then update in the cloudinary 
        if (req.file?.path) {
            const uploaded = await uploadToCloudinary(req.file.path, "Doctor");
            if (uploaded) {
                const previousPublicId = existing.imagePublicId;
                existing.imageUrl = uploaded.secure_url || uploaded.url || existing.imageUrl;
                existing.imagePublicId = uploaded.public_id || uploaded.publicId || existing.imagePublicId;
                if (previousPublicId && previousPublicId !== existing.imagePublicId) {
                    deleteFromCloudinary(previousPublicId).catch((e) => console.warn("deleteFromCloudinary warning:", e?.message || e));
                }
            }
        } else if (body.imageUrl) {
            existing.imageUrl = body.imageUrl;
        }

        //schedule can be update 
        if (body.schedule) existing.schedule = parseScheduleInput(body.schedule);


        //updating each of the below
        const updatable = ["name", "specialization", "experience", "qualifications", "location", "about", "fee", "availability", "success", "patients", "rating"];
        updatable.forEach((k) => { if (body[k] !== undefined) existing[k] = body[k]; });


        if (body.email && body.email !== existing.email) {
            const other = await Doctor.findOne({ email: body.email.toLowerCase() });
            if (other && other._id.toString() !== id) return res.status(409).json({ success: false, message: "Email already in use" });
            existing.email = body.email.toLowerCase();
        }

        if (body.password) existing.password = await hashPassword(body.password);

        await existing.save();

        const out = normalizeDocForClient(existing.toObject());
        delete out.password;
        return res.json({ success: true, data: out });  //updated data will return here
    } catch (err) {
        console.error("updateDoctor error:", err);
        return res.status(500).json({ success: false, message: "Server error" });
    }
}



//deleting the doctor
export async function deleteDoctor(req, res) {
    try {
        const { id } = req.params;
        const existing = await Doctor.findById(id);
        if (!existing) return res.status(404).json({
            success: false,
            message: "Doctor not found"
        })
        if (existing.imagePublicId) {
            try {
                await deleteFromCloudinary(existing.imagePublicId);
            } catch (e) {
                console.warn("DeleteFromCloudinary warning : ", e?.message || e);
            }
        }
        await Doctor.findByIdAndDelete(id);
        return res.json({ success: true, message: "Doctor deleted successfully" });
    } catch (err) {
        console.error("deleteDoctor error:", err);
        return res.status(500).json({ success: false, message: "Server error" });
    }
}



//to toggle availability of the doctor 

export async function toggleAvailability(req, res) {
    try {
        const { id } = req.params;
        const body = req.body || {};

        if (!req.doctor || String(req.doctor._id || req.doctor.id) !== String(id)) {
            return res.status(403).json({ success: false, message: "Not authorized to toggle the availability of the doctor" });
        }

        const doc = await Doctor.findById(id);
        if (!doc) return res.status(404).json({
            success: false,
            message: "Doctor not found",
        })
        if (typeof doc.availability === "boolean") doc.availability = !doc.availability;
        else doc.availability = doc.availability === "Available" ? "Unavailable" : "Available";

        await doc.save();
        const out = normalizeDocForClient(doc.toObject());
        delete out.password;
        return res.json({ success: true, data: out });

    } catch (err) {
        console.error("toToggleAvailabilityDoctor error:", err);
        return res.status(500).json({ success: false, message: "Server error" });
    }
}


//to login the doctor
export async function doctorLogin(req, res) {
    try {
        const { email, password } = req.body || {};
        if (typeof email !== "string" || typeof password !== "string" || !email || !password) return res.status(400).json({
            success: false,
            message: "Email and Password are required",
        })

        const doc = await Doctor.findOne({ email: email.toLowerCase() }).select("+password");
        if (!doc) return res.status(401).json({
            success: false,
            message: "Invalid credentials",
        })
        if (!(await verifyPassword(password, doc.password))) return res.status(401).json({
            success: false,
            message: " Invalid Credentials",
        })

        //old plain password: save it as a hash now
        if (!isHashed(doc.password)) {
            await Doctor.updateOne({ _id: doc._id }, { password: await hashPassword(password) });
        }

        const secret = process.env.JWT_SECRET
        if (!secret) return res.status(500).json({
            success: false,
            message: "Secret Misconfigured",
        })

        const token = jwt.sign({
            id: doc._id.toString(),
            email: doc.email,
            role: "doctor"
        }, secret, { expiresIn: "7d" });

        const out = doc.toObject();
        delete out.password;
        return res.json({ success: true, token, data: out });

    } catch (err) {
        console.error("loginDoctor error:", err);
        return res.status(500).json({ success: false, message: "Server error" });
    }
}