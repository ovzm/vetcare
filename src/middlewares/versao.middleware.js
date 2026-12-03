import { version } from "../utils/versao.js";

export function versaoMiddleware(req, res, next) {
  res.setHeader("X-Powered-By", `VetCare API v${version}`);
  res.setHeader("X-API-Version", version);
  next();
}
