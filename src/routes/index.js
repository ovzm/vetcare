// Junta todas as rotas da API.
import { Router } from "express";
import { version } from "../utils/versao.js";
import authRoutes from "./auth.routes.js";
import tutorRoutes from "./tutor.routes.js";
import petRoutes from "./pet.routes.js";
import consultaRoutes from "./consulta.routes.js";

const router = Router();

router.get("/", (req, res) => {
  res.json({
    api: "VetCare API - Clínica Veterinária (Express + Prisma + Firebase + JWT)",
    versao: version,
    rotas: ["/api/auth", "/api/tutores", "/api/pets", "/api/consultas", "/health"],
  });
});

router.use("/auth", authRoutes);
router.use("/tutores", tutorRoutes);
router.use("/pets", petRoutes);
router.use("/consultas", consultaRoutes);

export default router;
