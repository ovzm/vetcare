// Funções de validação reutilizadas pelos services.
import AppError from "./AppError.js";

export function parseId(valor, campo = "id") {
  const numero = Number(valor);
  if (!Number.isInteger(numero) || numero <= 0) {
    throw new AppError(`'${campo}' inválido`, 400);
  }
  return numero;
}

export function textoObrigatorio(valor, campo) {
  if (typeof valor !== "string" || !valor.trim()) {
    throw new AppError(`Campo '${campo}' é obrigatório`, 400);
  }
  return valor.trim();
}

export function textoOpcional(valor) {
  if (valor === undefined) return undefined;
  if (valor === null || String(valor).trim() === "") return null;
  return String(valor).trim();
}

export function enumValido(valor, opcoes, campo) {
  const v = String(valor ?? "").toUpperCase();
  if (!opcoes.includes(v)) {
    throw new AppError(`Campo '${campo}' deve ser um de: ${opcoes.join(", ")}`, 400);
  }
  return v;
}

export function numeroValido(valor, campo, { inteiro = false } = {}) {
  const n = Number(valor);
  if (valor === null || valor === "" || Number.isNaN(n) || n < 0 || (inteiro && !Number.isInteger(n))) {
    throw new AppError(`Campo '${campo}' deve ser um número${inteiro ? " inteiro" : ""} maior ou igual a zero`, 400);
  }
  return n;
}

export function dataValida(valor, campo) {
  const d = new Date(valor);
  if (!valor || Number.isNaN(d.getTime())) {
    throw new AppError(`Campo '${campo}' deve ser uma data válida (ex.: 2026-12-01T14:30:00)`, 400);
  }
  return d;
}

// Remove chaves undefined (útil no PATCH) e garante que algo foi enviado.
export function limpar(obj, parcial) {
  const r = Object.fromEntries(Object.entries(obj).filter(([, v]) => v !== undefined));
  if (parcial && Object.keys(r).length === 0) {
    throw new AppError("Nenhum campo para atualizar", 400);
  }
  return r;
}

// Só valida o campo se for criação (parcial = false) ou se ele veio no corpo.
export const deveValidar = (parcial, valor) => !parcial || valor !== undefined;
