import AppError from "../utils/AppError.js";

// Rota não encontrada.
export function naoEncontrado(req, res) {
  res.status(404).json({ erro: `Rota ${req.method} ${req.originalUrl} não encontrada` });
}

// Tratamento central de erros (AppError, erros do Prisma e erros genéricos).
// eslint-disable-next-line no-unused-vars
export function tratarErros(err, req, res, next) {
  if (err instanceof AppError) {
    return res.status(err.status).json({ erro: err.message });
  }

  // JSON mal formado no corpo da requisição
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ erro: "JSON inválido no corpo da requisição" });
  }

  // Erros conhecidos do Prisma
  if (err.code === "P2002") {
    const campos = err.meta?.target ?? "campo único";
    return res.status(409).json({ erro: `Já existe um registro com esse valor (${campos})` });
  }
  if (err.code === "P2003") {
    return res.status(409).json({ erro: "Operação bloqueada: existem registros vinculados" });
  }
  if (err.code === "P2025") {
    return res.status(404).json({ erro: "Registro não encontrado" });
  }

  console.error(err);
  res.status(500).json({ erro: "Erro interno do servidor" });
}
