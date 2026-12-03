import { Router } from "express";
import * as petController from "../controllers/pet.controller.js";
import { autenticar } from "../middlewares/auth.middleware.js";

const router = Router();

// Todas as rotas de pets exigem JWT
router.use(autenticar);

router.get("/", petController.listar);
router.get("/:id", petController.buscarPorId);
router.get("/:id/consultas", petController.listarConsultas);
router.post("/", petController.criar);
router.put("/:id", petController.atualizar);
router.patch("/:id", petController.atualizarParcial);
router.delete("/:id", petController.remover);

export default router;
