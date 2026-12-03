// Regras de negócio e acesso ao banco (Prisma) para Tutores.
import prisma from "../config/prisma.js";
import AppError from "../utils/AppError.js";
import { parseId, textoObrigatorio, textoOpcional, limpar, deveValidar } from "../utils/validacao.js";
import { paginar } from "../utils/paginacao.js";

function validar(dados = {}, parcial = false) {
  const { nome, cpf, telefone, email, endereco } = dados;
  const r = {};

  if (deveValidar(parcial, nome)) r.nome = textoObrigatorio(nome, "nome");
  if (deveValidar(parcial, cpf)) {
    r.cpf = String(cpf ?? "").replace(/\D/g, "");
    if (r.cpf.length !== 11) throw new AppError("'cpf' deve ter 11 dígitos", 400);
  }
  if (deveValidar(parcial, telefone)) r.telefone = textoObrigatorio(telefone, "telefone");
  if (email !== undefined) {
    r.email = textoOpcional(email);
    if (r.email && !/^\S+@\S+\.\S+$/.test(r.email)) throw new AppError("E-mail inválido", 400);
  }
  r.endereco = textoOpcional(endereco);

  return limpar(r, parcial);
}

// Filtros: ?busca=joao  Paginação: ?pagina=1&limite=20
export async function listar(query = {}) {
  const { busca } = query;
  return paginar(prisma, "tutor", {
    where: busca ? { nome: { contains: busca, mode: "insensitive" } } : {},
    include: { _count: { select: { pets: true } } },
    orderBy: { nome: "asc" },
  }, query);
}

export async function buscarPorId(id) {
  const tutor = await prisma.tutor.findUnique({
    where: { id: parseId(id) },
    include: { pets: { orderBy: { nome: "asc" } } },
  });
  if (!tutor) throw new AppError("Tutor não encontrado", 404);
  return tutor;
}

export async function listarPets(id) {
  await buscarPorId(id);
  return prisma.pet.findMany({ where: { tutorId: parseId(id) }, orderBy: { nome: "asc" } });
}

export async function criar(dados) {
  return prisma.tutor.create({ data: validar(dados) });
}

export async function atualizar(id, dados, parcial = false) {
  const data = validar(dados, parcial);
  await buscarPorId(id);
  return prisma.tutor.update({ where: { id: parseId(id) }, data });
}

export async function remover(id) {
  const tutor = await buscarPorId(id);
  if (tutor.pets.length > 0) {
    throw new AppError("Não é possível remover: o tutor possui pets cadastrados", 409);
  }
  await prisma.tutor.delete({ where: { id: tutor.id } });
}
