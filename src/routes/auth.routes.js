import { Router } from "express";
import * as authController from "../controllers/auth.controller.js";
import { autenticar } from "../middlewares/auth.middleware.js";

const router = Router();

router.post("/register", authController.registrar);
router.post("/login", authController.login);
router.get("/me", autenticar, authController.me);
router.post("/refresh", autenticar, authController.refresh);

export default router;
