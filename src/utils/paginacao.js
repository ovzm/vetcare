// Paginação das listagens: ?pagina=1&limite=20
// Evita devolver milhares de registros de uma vez (importante para app mobile).
import AppError from "./AppError.js";

const LIMITE_PADRAO = 20;
const LIMITE_MAXIMO = 100;

export function lerPaginacao({ pagina, limite } = {}) {
  const p = pagina === undefined ? 1 : Number(pagina);
  const l = limite === undefined ? LIMITE_PADRAO : Number(limite);
  if (!Number.isInteger(p) || p < 1) throw new AppError("'pagina' deve ser um inteiro a partir de 1", 400);
  if (!Number.isInteger(l) || l < 1 || l > LIMITE_MAXIMO) {
    throw new AppError(`'limite' deve ser um inteiro entre 1 e ${LIMITE_MAXIMO}`, 400);
  }
  return { pagina: p, limite: l, skip: (p - 1) * l, take: l };
}

// Busca a página e o total em uma única transação e monta a resposta padrão.
export async function paginar(prisma, modelo, { where, include, orderBy }, query) {
  const { pagina, limite, skip, take } = lerPaginacao(query);
  const [dados, total] = await prisma.$transaction([
    prisma[modelo].findMany({ where, include, orderBy, skip, take }),
    prisma[modelo].count({ where }),
  ]);
  return {
    dados,
    paginacao: { pagina, limite, total, totalPaginas: Math.ceil(total / limite) },
  };
}
