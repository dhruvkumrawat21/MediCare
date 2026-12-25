import express from 'express';
import multer from 'multer';

import { createService, deleteService, getServiceById, getServices, updateService } from '../controllers/serviceController.js';
import { adminOnly } from '../middlewares/access.js';

const upload = multer({ dest: "/tmp" });
const serviceRouter = express.Router();

serviceRouter.get("/", getServices);
serviceRouter.get("/:id", getServiceById);

serviceRouter.post('/', adminOnly, upload.single("image"), createService);
serviceRouter.put('/:id', adminOnly, upload.single("image"), updateService);

serviceRouter.delete("/:id", adminOnly, deleteService);

export default serviceRouter;