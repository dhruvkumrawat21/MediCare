import express from "express";

import { cancelAppointment, confirmPayment, createAppointment, getAppointmentByDoctor, getAppointmentByPatient, getAppointments, getRegisterUserCount, getStats, updateAppointment } from "../controllers/appointmentController.js";
import { adminOnly, adminOrAppointmentDoctor, adminOrSameDoctor, patientOnly } from "../middlewares/access.js";

const appointmentRouter = express.Router();

appointmentRouter.get("/", adminOnly, getAppointments);
appointmentRouter.get("/confirm", confirmPayment);
appointmentRouter.get("/stats/summary", adminOnly, getStats);


//authentic Routes
appointmentRouter.post('/', patientOnly, createAppointment);
appointmentRouter.get("/me", patientOnly, getAppointmentByPatient);

appointmentRouter.get("/doctor/:doctorId", adminOrSameDoctor, getAppointmentByDoctor);

appointmentRouter.post("/:id/cancel", adminOrAppointmentDoctor, cancelAppointment);
appointmentRouter.get('/paitents/count', adminOnly, getRegisterUserCount);
appointmentRouter.put("/:id", adminOrAppointmentDoctor, updateAppointment);

export default appointmentRouter;
