// REPOSITORY: único lugar que conoce Mongoose/MongoDB para Usuarios.
// Encapsula: filtro por defecto (solo usuarios activos) y proyección que
// NUNCA expone la contraseña. NO contiene lógica de negocio.
import { isValidObjectId } from 'mongoose';
import { UserModel } from '../models/user.model.js';

const DEFAULT_FILTER = { isActive: true };

// La contraseña jamás sale del repository en las consultas públicas.
const PUBLIC_PROJECTION = { password: 0, __v: 0 };

class UserRepository {
  async getAll(filter = {}) {
    return UserModel.find({ ...DEFAULT_FILTER, ...filter }, PUBLIC_PROJECTION)
      .sort({ createdAt: -1 })
      .lean();
  }

  async getById(id) {
    if (!isValidObjectId(id)) return null;
    return UserModel.findOne({ _id: id, ...DEFAULT_FILTER }, PUBLIC_PROJECTION).lean();
  }

  // Busca por email incluyendo usuarios inactivos (para evitar duplicados).
  async existsByEmail(email) {
    const found = await UserModel.exists({ email: email.toLowerCase() });
    return Boolean(found);
  }

  async create(data) {
    const created = await UserModel.create(data);
    return this.getById(created._id);
  }

  async update(id, data) {
    if (!isValidObjectId(id)) return null;
    return UserModel.findOneAndUpdate({ _id: id, ...DEFAULT_FILTER }, data, {
      new: true,
      runValidators: true,
      projection: PUBLIC_PROJECTION,
    }).lean();
  }

  // Baja lógica del usuario.
  async deactivate(id) {
    if (!isValidObjectId(id)) return null;
    return UserModel.findOneAndUpdate(
      { _id: id, ...DEFAULT_FILTER },
      { isActive: false },
      { new: true, projection: PUBLIC_PROJECTION }
    ).lean();
  }
}

export default new UserRepository();
