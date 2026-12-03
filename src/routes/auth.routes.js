import { Router } from "express";
import * as authController from "../controllers/auth.controller.js";
import { autenticar } from "../middlewares/auth.middleware.js";

const router = Router();

router.post("/register", authController.registrar); // cria usuário no Firebase + banco
router.post("/login", authController.login);        // valida no Firebase e devolve JWT
router.get("/me", autenticar, authController.me);    // dados do usuário logado
router.post("/refresh", autenticar, authController.refresh); // novo JWT

export default router;
