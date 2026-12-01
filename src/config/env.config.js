import dotenv from 'dotenv';
import { NODE_ENVS } from '../constants/index.js';

dotenv.config();

// variables obligatorias, si falta alguna (o esta vacia) la app no arranca
const requiredVars = ['PORT', 'MONGODB_URI', 'NODE_ENV'];

const missing = requiredVars.filter((key) => !process.env[key] || process.env[key].trim() === '');

if (missing.length > 0) {
  throw new Error(
    `[config] Faltan variables de entorno obligatorias: ${missing.join(', ')}. ` +
      'Revisá tu archivo .env (podés usar .env.example como guía).'
  );
}

const port = Number(process.env.PORT);
if (!Number.isInteger(port) || port <= 0) {
  throw new Error(`[config] PORT debe ser un número entero positivo. Valor recibido: "${process.env.PORT}"`);
}

const validEnvs = Object.values(NODE_ENVS);
if (!validEnvs.includes(process.env.NODE_ENV)) {
  throw new Error(
    `[config] NODE_ENV inválido: "${process.env.NODE_ENV}". Valores permitidos: ${validEnvs.join(', ')}`
  );
}

const config = Object.freeze({
  port,
  mongodbUri: process.env.MONGODB_URI,
  nodeEnv: process.env.NODE_ENV,
});

export default config;
