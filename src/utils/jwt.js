// Criação e validação do token JWT próprio da API (biblioteca jose, HS256).
import { SignJWT, jwtVerify } from "jose";
import { createSecretKey, randomUUID } from "node:crypto";

const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "1h";

function getSecret() {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET não definido no .env");
  }
  return createSecretKey(process.env.JWT_SECRET, "utf-8");
}

// Gera um token assinado contendo os dados do usuário.
export async function gerarToken(usuario) {
  return new SignJWT({ email: usuario.email, nome: usuario.nome })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(usuario.id)
    .setJti(randomUUID())
    .setIssuedAt()
    .setExpirationTime(JWT_EXPIRES_IN)
    .sign(getSecret());
}

// Valida o token e devolve o payload. Lança erro se inválido ou expirado.
export async function verificarToken(token) {
  const { payload } = await jwtVerify(token, getSecret(), {
    algorithms: ["HS256"],
  });
  return payload;
}

export { JWT_EXPIRES_IN };
