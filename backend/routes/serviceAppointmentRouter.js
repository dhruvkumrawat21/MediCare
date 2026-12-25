import express from "express";
import { cancelServiceAppointment, confirmServicePayment, createServiceAppointment, getServiceAppointmentById, getServiceAppointmentByPatient, getServiceAppointments, getServiceAppointmentStats, updateServiceAppointment } from "../controllers/serviceAppointmentController.js";
import { adminOnly, patientOnly } from "../middlewares/access.js";

const serviceAppointmentRouter = express.Router();

serviceAppointmentRouter.get("/", adminOnly, getServiceAppointments);
serviceAppointmentRouter.get("/confirm", confirmServicePayment);
serviceAppointmentRouter.get("/stats/summary", adminOnly, getServiceAppointmentStats);

serviceAppointmentRouter.post("/", patientOnly, createServiceAppointment);

serviceAppointmentRouter.get("/me", patientOnly, getServiceAppointmentByPatient);

serviceAppointmentRouter.get("/:id", adminOnly, getServiceAppointmentById);
serviceAppointmentRouter.put("/:id", adminOnly, updateServiceAppointment);
serviceAppointmentRouter.post("/:id/cancel", adminOnly, cancelServiceAppointment);

export default serviceAppointmentRouter;