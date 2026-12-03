// Regras de negócio da autenticação.
// 1) O Firebase valida e-mail/senha (autenticação externa).
// 2) O usuário é salvo/atualizado no nosso banco via Prisma.
// 3) A API devolve um JWT próprio, usado nas demais rotas.
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
} from "firebase/auth";
import { firebaseAuth } from "../config/firebase.js";
import prisma from "../config/prisma.js";
import AppError from "../utils/AppError.js";
import { gerarToken, JWT_EXPIRES_IN } from "../utils/jwt.js";

// Traduz os códigos de erro do Firebase para respostas HTTP.
function erroFirebase(error) {
  const mapa = {
    "auth/email-already-in-use": ["E-mail já cadastrado", 409],
    "auth/invalid-email": ["E-mail inválido", 400],
    "auth/weak-password": ["Senha fraca: use pelo menos 6 caracteres", 400],
    "auth/invalid-credential": ["E-mail ou senha incorretos", 401],
    "auth/user-not-found": ["E-mail ou senha incorretos", 401],
    "auth/wrong-password": ["E-mail ou senha incorretos", 401],
    "auth/user-disabled": ["Usuário desativado", 403],
    "auth/too-many-requests": ["Muitas tentativas. Tente mais tarde", 429],
    "auth/network-request-failed": ["Não foi possível falar com o Firebase (sem internet?)", 503],
    "auth/operation-not-allowed": [
      "Habilite o provedor E-mail/Senha no console do Firebase",
      500,
    ],
  };
  const [mensagem, status] = mapa[error.code] || [
    `Erro no Firebase: ${error.code || error.message}`,
    500,
  ];
  return new AppError(mensagem, status);
}

function validarCredenciais({ email, senha }) {
  if (!email || !senha) {
    throw new AppError("Informe email e senha", 400);
  }
}

async function montarResposta(usuario) {
  const token = await gerarToken(usuario);
  return { token, tipo: "Bearer", expiraEm: JWT_EXPIRES_IN, usuario };
}

export async function registrar({ nome, email, senha }) {
  validarCredenciais({ email, senha });
  if (!nome) throw new AppError("Informe o nome", 400);

  let credencial;
  try {
    credencial = await createUserWithEmailAndPassword(firebaseAuth, email, senha);
    await updateProfile(credencial.user, { displayName: nome });
  } catch (error) {
    throw erroFirebase(error);
  }

  const usuario = await prisma.usuario.upsert({
    where: { id: credencial.user.uid },
    update: { nome, email },
    create: { id: credencial.user.uid, nome, email },
  });

  return montarResposta(usuario);
}

export async function login({ email, senha }) {
  validarCredenciais({ email, senha });

  let credencial;
  try {
    credencial = await signInWithEmailAndPassword(firebaseAuth, email, senha);
  } catch (error) {
    throw erroFirebase(error);
  }

  const { uid, displayName } = credencial.user;

  // Se o usuário foi criado direto no console do Firebase, cria ele no banco agora.
  const usuario = await prisma.usuario.upsert({
    where: { id: uid },
    update: {},
    create: { id: uid, email, nome: displayName || email },
  });

  return montarResposta(usuario);
}

export async function buscarUsuario(id) {
  const usuario = await prisma.usuario.findUnique({ where: { id } });
  if (!usuario) throw new AppError("Usuário não encontrado", 404);
  return usuario;
}

export async function renovarToken(id) {
  const usuario = await buscarUsuario(id);
  return montarResposta(usuario);
}
