// Middleware que protege as rotas: exige o header
//   Authorization: Bearer <token>
// e coloca os dados do usuário em req.usuario.
import { verificarToken } from "../utils/jwt.js";

export async function autenticar(req, res, next) {
  const authorization = req.get("Authorization") || "";
  const [tipo, token] = authorization.split(" ");

  if (tipo !== "Bearer" || !token) {
    return res.status(401).json({ erro: "Token não informado" });
  }

  try {
    const payload = await verificarToken(token);
    req.usuario = { id: payload.sub, email: payload.email, nome: payload.nome };
    next();
  } catch (error) {
    const mensagem =
      error.code === "ERR_JWT_EXPIRED" ? "Token expirado" : "Token inválido";
    return res.status(401).json({ erro: mensagem });
  }
}
