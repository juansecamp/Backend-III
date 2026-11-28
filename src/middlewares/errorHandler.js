// Middleware centralizado de errores: así los controllers no repiten try/catch con res.status(500).
import config from '../config/index.js';
import { HTTP_STATUS, NODE_ENVS } from '../constants/index.js';

export const notFoundHandler = (req, res) => {
  res.status(HTTP_STATUS.NOT_FOUND).json({
    status: 'error',
    error: `Ruta no encontrada: ${req.method} ${req.originalUrl}`,
  });
};

// eslint-disable-next-line no-unused-vars
export const errorHandler = (err, req, res, next) => {
  // JSON mal formado en el body
  if (err.type === 'entity.parse.failed') {
    return res.status(HTTP_STATUS.BAD_REQUEST).json({ status: 'error', error: 'JSON inválido en el body' });
  }

  const statusCode = err.statusCode || HTTP_STATUS.INTERNAL_SERVER_ERROR;
  const isServerError = statusCode >= HTTP_STATUS.INTERNAL_SERVER_ERROR;

  if (isServerError) console.error(err);

  res.status(statusCode).json({
    status: 'error',
    // En producción no mostramos detalles internos de errores 500
    error:
      isServerError && config.nodeEnv === NODE_ENVS.PRODUCTION ? 'Error interno del servidor' : err.message,
  });
};
