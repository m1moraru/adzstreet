import express from "express";
import { sendVerificationLink } from "../controllers/ageVerificationController.js";
import {
  requireAdminAuth,
  requireAdminRole,
} from "../middleware/adminAuthMiddleware.js";

const router = express.Router();

router.post(
  "/admin/providers/:id/send-verification-link",
  requireAdminAuth,
  requireAdminRole,
  sendVerificationLink
);

export default router;
