// Controller: recebe a requisição HTTP, chama o service e devolve a resposta.
import * as authService from "../services/auth.service.js";

export async function registrar(req, res, next) {
  try {
    const resultado = await authService.registrar(req.body || {});
    res.status(201).json(resultado);
  } catch (error) {
    next(error);
  }
}

export async function login(req, res, next) {
  try {
    const resultado = await authService.login(req.body || {});
    res.status(200).json(resultado);
  } catch (error) {
    next(error);
  }
}

export async function me(req, res, next) {
  try {
    const usuario = await authService.buscarUsuario(req.usuario.id);
    res.json(usuario);
  } catch (error) {
    next(error);
  }
}

export async function refresh(req, res, next) {
  try {
    const resultado = await authService.renovarToken(req.usuario.id);
    res.json(resultado);
  } catch (error) {
    next(error);
  }
}
