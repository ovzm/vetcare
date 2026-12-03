// Regras de negócio e acesso ao banco (Prisma) para Consultas.
// O usuário que registra a consulta vem do JWT (req.usuario.id).
import prisma from "../config/prisma.js";
import AppError from "../utils/AppError.js";
import {
  parseId, textoObrigatorio, textoOpcional, enumValido,
  numeroValido, dataValida, limpar, deveValidar,
} from "../utils/validacao.js";
import { paginar } from "../utils/paginacao.js";

const STATUS = ["AGENDADA", "REALIZADA", "CANCELADA"];

const incluir = {
  pet: { select: { id: true, nome: true, especie: true, tutor: { select: { id: true, nome: true, telefone: true } } } },
  usuario: { select: { id: true, nome: true, email: true } },
};

async function validar(dados = {}, parcial = false) {
  const { dataHora, motivo, diagnostico, tratamento, valor, status, petId } = dados;
  const r = {};

  if (deveValidar(parcial, dataHora)) r.dataHora = dataValida(dataHora, "dataHora");
  if (deveValidar(parcial, motivo)) r.motivo = textoObrigatorio(motivo, "motivo");
  r.diagnostico = textoOpcional(diagnostico);
  r.tratamento = textoOpcional(tratamento);
  if (valor !== undefined) r.valor = numeroValido(valor, "valor");
  if (status !== undefined) r.status = enumValido(status, STATUS, "status");
  if (deveValidar(parcial, petId)) {
    r.petId = parseId(petId, "petId");
    const pet = await prisma.pet.findUnique({ where: { id: r.petId } });
    if (!pet) throw new AppError("Pet informado não existe", 400);
  }

  return limpar(r, parcial);
}

// Filtros: ?petId=1  ?status=AGENDADA  ?data=2026-12-01 (consultas do dia)
// Paginação: ?pagina=1&limite=20
export async function listar(query = {}) {
  const { petId, status, data } = query;
  const where = {};
  if (petId) where.petId = parseId(petId, "petId");
  if (status) where.status = enumValido(status, STATUS, "status");
  if (data) {
    const inicio = dataValida(`${data}T00:00:00`, "data");
    const fim = new Date(inicio);
    fim.setDate(fim.getDate() + 1);
    where.dataHora = { gte: inicio, lt: fim };
  }
  return paginar(prisma, "consulta", { where, include: incluir, orderBy: { dataHora: "asc" } }, query);
}

export async function buscarPorId(id) {
  const consulta = await prisma.consulta.findUnique({ where: { id: parseId(id) }, include: incluir });
  if (!consulta) throw new AppError("Consulta não encontrada", 404);
  return consulta;
}

export async function criar(dados, usuarioId) {
  const data = await validar(dados);
  if ((data.status ?? "AGENDADA") === "AGENDADA" && data.dataHora < new Date()) {
    throw new AppError("Não é possível agendar consulta no passado", 400);
  }
  return prisma.consulta.create({ data: { ...data, usuarioId }, include: incluir });
}

export async function atualizar(id, dados, parcial = false) {
  const data = await validar(dados, parcial);
  const atual = await buscarPorId(id);
  if (atual.status === "CANCELADA") {
    throw new AppError("Consulta cancelada não pode ser alterada", 409);
  }
  return prisma.consulta.update({ where: { id: atual.id }, data, include: incluir });
}

export async function remover(id) {
  const consulta = await buscarPorId(id);
  await prisma.consulta.delete({ where: { id: consulta.id } });
}
