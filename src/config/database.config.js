// Conexión a MongoDB. Es infraestructura: se ejecuta una sola vez al arrancar.
// Ningún Controller ni Service usa Mongoose; solo los Repositories (y los Models).
import mongoose from 'mongoose';
import config from './env.config.js';

export const connectDB = async () => {
  try {
    await mongoose.connect(config.mongodbUri);
    console.log('✅ Conectado a MongoDB');
  } catch (error) {
    console.error('❌ No se pudo conectar a MongoDB:', error.message);
    process.exit(1);
  }
};
