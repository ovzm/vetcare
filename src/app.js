import express from "express";
import cors from "cors";
import morgan from "morgan";
import routes from "./routes/index.js";
import prisma from "./config/prisma.js";
import { exigirApiKey } from "./middlewares/apiKey.middleware.js";
import { versaoMiddleware } from "./middlewares/versao.middleware.js";
import { naoEncontrado, tratarErros } from "./middlewares/error.middleware.js";

const app = express();

app.disable("x-powered-by"); // o header é definido pelo versaoMiddleware
app.use(cors({ origin: true, credentials: true }));
app.use(morgan("dev"));
app.use(express.json());
app.use(versaoMiddleware); // X-API-Version em todas as respostas

// Health check público (útil para deploy: Render, Railway etc.)
app.get("/health", async (req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ status: "ok", banco: "conectado" });
  } catch {
    res.status(503).json({ status: "erro", banco: "desconectado" });
  }
});

// Todas as rotas /api exigem a API Key (header "ApiKey").
// As rotas de dados exigem também o JWT (ver cada arquivo de rotas).
app.use("/api", exigirApiKey, routes);

app.use(naoEncontrado);
app.use(tratarErros);

export default app;
