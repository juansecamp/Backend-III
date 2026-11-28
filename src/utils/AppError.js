// Error de negocio con status HTTP. Lo lanzan los Services y lo responde el middleware de errores.
export default class AppError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
  }
}
