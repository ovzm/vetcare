import { Router } from "express";
import * as tutorController from "../controllers/tutor.controller.js";
import { autenticar } from "../middlewares/auth.middleware.js";

const router = Router();

// Todas as rotas de tutores exigem JWT
router.use(autenticar);

router.get("/", tutorController.listar);
router.get("/:id", tutorController.buscarPorId);
router.get("/:id/pets", tutorController.listarPets);
router.post("/", tutorController.criar);
router.put("/:id", tutorController.atualizar);
router.patch("/:id", tutorController.atualizarParcial);
router.delete("/:id", tutorController.remover);

export default router;
