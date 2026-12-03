// Exige o header "ApiKey" com a chave definida em API_KEY no .env.
// A API Key identifica o APLICATIVO que chama a API (app mobile, front-end).
// O JWT identifica o USUÁRIO. Por isso as rotas protegidas exigem os dois.
export function exigirApiKey(req, res, next) {
  const chaveEsperada = process.env.API_KEY;
  if (!chaveEsperada) {
    return res.status(500).json({ erro: "API_KEY não configurada no .env" });
  }
  if (req.get("ApiKey") !== chaveEsperada) {
    return res.status(401).json({ erro: "API Key inválida ou ausente" });
  }
  next();
}
