// Erro de aplicação com status HTTP. Os services lançam AppError e o
// middleware de erro transforma em resposta JSON.
export default class AppError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.status = status;
  }
}
