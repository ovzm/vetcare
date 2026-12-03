// Regras de negócio e acesso ao banco (Prisma) para Pets.
import prisma from "../config/prisma.js";
import AppError from "../utils/AppError.js";
import {
  parseId, textoObrigatorio, textoOpcional, enumValido,
  numeroValido, dataValida, limpar, deveValidar,
} from "../utils/validacao.js";
import { paginar } from "../utils/paginacao.js";

const ESPECIES = ["CACHORRO", "GATO", "AVE", "ROEDOR", "REPTIL", "OUTRO"];
const SEXOS = ["MACHO", "FEMEA"];

async function garantirTutor(tutorId) {
  const tutor = await prisma.tutor.findUnique({ where: { id: tutorId } });
  if (!tutor) throw new AppError("Tutor informado não existe", 400);
}

async function validar(dados = {}, parcial = false) {
  const { nome, especie, raca, sexo, dataNascimento, peso, tutorId } = dados;
  const r = {};

  if (deveValidar(parcial, nome)) r.nome = textoObrigatorio(nome, "nome");
  if (deveValidar(parcial, especie)) r.especie = enumValido(especie, ESPECIES, "especie");
  r.raca = textoOpcional(raca);
  if (sexo !== undefined) r.sexo = sexo ? enumValido(sexo, SEXOS, "sexo") : null;
  if (dataNascimento !== undefined) {
    r.dataNascimento = dataNascimento ? dataValida(dataNascimento, "dataNascimento") : null;
    if (r.dataNascimento && r.dataNascimento > new Date()) {
      throw new AppError("'dataNascimento' não pode ser no futuro", 400);
    }
  }
  if (peso !== undefined) r.peso = peso === null ? null : numeroValido(peso, "peso");
  if (deveValidar(parcial, tutorId)) {
    r.tutorId = parseId(tutorId, "tutorId");
    await garantirTutor(r.tutorId);
  }

  return limpar(r, parcial);
}

// Filtros: ?busca= ?especie= ?tutorId=  Paginação: ?pagina=1&limite=20
export async function listar(query = {}) {
  const { busca, especie, tutorId } = query;
  const where = {};
  if (busca) where.nome = { contains: busca, mode: "insensitive" };
  if (especie) where.especie = enumValido(especie, ESPECIES, "especie");
  if (tutorId) where.tutorId = parseId(tutorId, "tutorId");
  return paginar(prisma, "pet", {
    where,
    include: { tutor: { select: { id: true, nome: true, telefone: true } } },
    orderBy: { nome: "asc" },
  }, query);
}

export async function buscarPorId(id) {
  const pet = await prisma.pet.findUnique({
    where: { id: parseId(id) },
    include: { tutor: true, _count: { select: { consultas: true } } },
  });
  if (!pet) throw new AppError("Pet não encontrado", 404);
  return pet;
}

// Histórico de consultas do pet (mais recentes primeiro)
export async function listarConsultas(id) {
  await buscarPorId(id);
  return prisma.consulta.findMany({
    where: { petId: parseId(id) },
    include: { usuario: { select: { nome: true, email: true } } },
    orderBy: { dataHora: "desc" },
  });
}

export async function criar(dados) {
  return prisma.pet.create({ data: await validar(dados) });
}

export async function atualizar(id, dados, parcial = false) {
  const data = await validar(dados, parcial);
  await buscarPorId(id);
  return prisma.pet.update({ where: { id: parseId(id) }, data });
}

export async function remover(id) {
  const pet = await buscarPorId(id);
  if (pet._count.consultas > 0) {
    throw new AppError("Não é possível remover: o pet possui consultas registradas", 409);
  }
  await prisma.pet.delete({ where: { id: pet.id } });
}
