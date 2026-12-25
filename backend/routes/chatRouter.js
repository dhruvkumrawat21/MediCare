import express from "express";
import { chat } from "../controllers/chatController.js";
import { rateLimit } from "../middlewares/rateLimit.js";

const chatRouter = express.Router();

chatRouter.post("/", rateLimit({ perClient: 10, windowMs: 60 * 1000, perDay: 400 }), chat);

export default chatRouter;
