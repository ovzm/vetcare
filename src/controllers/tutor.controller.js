// Controller de Tutores: recebe req/res, chama o service e devolve a resposta.
import * as tutorService from "../services/tutor.service.js";

export async function listar(req, res, next) {
  try {
    res.json(await tutorService.listar(req.query));
  } catch (error) {
    next(error);
  }
}

export async function buscarPorId(req, res, next) {
  try {
    res.json(await tutorService.buscarPorId(req.params.id));
  } catch (error) {
    next(error);
  }
}

// GET /tutores/:id/pets
export async function listarPets(req, res, next) {
  try {
    res.json(await tutorService.listarPets(req.params.id));
  } catch (error) {
    next(error);
  }
}

export async function criar(req, res, next) {
  try {
    const novo = await tutorService.criar(req.body);
    res.status(201).json(novo);
  } catch (error) {
    next(error);
  }
}

// PUT: substitui o registro (campos obrigatórios precisam vir)
export async function atualizar(req, res, next) {
  try {
    res.json(await tutorService.atualizar(req.params.id, req.body));
  } catch (error) {
    next(error);
  }
}

// PATCH: atualiza só os campos enviados
export async function atualizarParcial(req, res, next) {
  try {
    res.json(await tutorService.atualizar(req.params.id, req.body, true));
  } catch (error) {
    next(error);
  }
}

export async function remover(req, res, next) {
  try {
    await tutorService.remover(req.params.id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}
