import mongoose from 'mongoose';
import config from './env.config.js';

export const connectDB = async () => {
  console.log('⏳ Conectando a MongoDB...');
  try {
    // si mongo no responde en 5 seg corta (por defecto mongoose espera 30)
    await mongoose.connect(config.mongodbUri, { serverSelectionTimeoutMS: 5000 });
    console.log('✅ Conectado a MongoDB');
  } catch (error) {
    console.error('❌ No se pudo conectar a MongoDB:', error.message);
    process.exit(1);
  }
};
