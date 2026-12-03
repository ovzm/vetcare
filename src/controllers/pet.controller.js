// Controller de Pets: recebe req/res, chama o service e devolve a resposta.
import * as petService from "../services/pet.service.js";

export async function listar(req, res, next) {
  try {
    res.json(await petService.listar(req.query));
  } catch (error) {
    next(error);
  }
}

export async function buscarPorId(req, res, next) {
  try {
    res.json(await petService.buscarPorId(req.params.id));
  } catch (error) {
    next(error);
  }
}

// GET /pets/:id/consultas (histórico do pet)
export async function listarConsultas(req, res, next) {
  try {
    res.json(await petService.listarConsultas(req.params.id));
  } catch (error) {
    next(error);
  }
}

export async function criar(req, res, next) {
  try {
    const novo = await petService.criar(req.body);
    res.status(201).json(novo);
  } catch (error) {
    next(error);
  }
}

// PUT: substitui o registro (campos obrigatórios precisam vir)
export async function atualizar(req, res, next) {
  try {
    res.json(await petService.atualizar(req.params.id, req.body));
  } catch (error) {
    next(error);
  }
}

// PATCH: atualiza só os campos enviados
export async function atualizarParcial(req, res, next) {
  try {
    res.json(await petService.atualizar(req.params.id, req.body, true));
  } catch (error) {
    next(error);
  }
}

export async function remover(req, res, next) {
  try {
    await petService.remover(req.params.id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}
