// Adiciona a versão da API no cabeçalho de todas as respostas.
// O cliente (ex.: app mobile) pode conferir se está falando com a versão certa.
import { version } from "../utils/versao.js";

export function versaoMiddleware(req, res, next) {
  res.setHeader("X-Powered-By", `VetCare API v${version}`);
  res.setHeader("X-API-Version", version);
  next();
}
