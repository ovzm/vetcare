import { Router } from "express";
import * as consultaController from "../controllers/consulta.controller.js";
import { autenticar } from "../middlewares/auth.middleware.js";

const router = Router();

// Todas as rotas de consultas exigem JWT
router.use(autenticar);

router.get("/", consultaController.listar);
router.get("/:id", consultaController.buscarPorId);
router.post("/", consultaController.criar);
router.put("/:id", consultaController.atualizar);
router.patch("/:id", consultaController.atualizarParcial);
router.delete("/:id", consultaController.remover);

export default router;
