import express from "express";
import cors from "cors";
import morgan from "morgan";
import routes from "./routes/index.js";
import prisma from "./config/prisma.js";
import { exigirApiKey } from "./middlewares/apiKey.middleware.js";
import { versaoMiddleware } from "./middlewares/versao.middleware.js";
import { naoEncontrado, tratarErros } from "./middlewares/error.middleware.js";

const app = express();

app.disable("x-powered-by");
app.use(cors({ origin: true, credentials: true }));
app.use(morgan("dev"));
app.use(express.json());
app.use(versaoMiddleware);

app.get("/health", async (req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ status: "ok", banco: "conectado" });
  } catch {
    res.status(503).json({ status: "erro", banco: "desconectado" });
  }
});

app.use("/api", exigirApiKey, routes);

app.use(naoEncontrado);
app.use(tratarErros);

export default app;
