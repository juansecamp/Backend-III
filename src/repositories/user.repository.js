import { isValidObjectId } from 'mongoose';
import { UserModel } from '../models/user.model.js';

// solo usuarios activos
const defaultFilter = { isActive: true };
// la password nunca sale del repository
const projection = { password: 0, __v: 0 };

class UserRepository {
  async getAll(filter = {}) {
    return UserModel.find({ ...defaultFilter, ...filter }, projection).sort({ createdAt: -1 }).lean();
  }

  async getById(id) {
    if (!isValidObjectId(id)) return null;
    return UserModel.findOne({ _id: id, ...defaultFilter }, projection).lean();
  }

  // devuelve solo los ids de los usuarios activos con ese rol
  async getIdsByRole(role) {
    const users = await UserModel.find({ ...defaultFilter, role }, { _id: 1 }).lean();
    return users.map((user) => user._id.toString());
  }

  // aca busco tambien los inactivos para no repetir emails
  async existsByEmail(email) {
    const user = await UserModel.exists({ email: email.toLowerCase() });
    return Boolean(user);
  }

  async create(data) {
    const newUser = await UserModel.create(data);
    return this.getById(newUser._id);
  }

  // para la carga masiva de mocks, devuelve cuantos se insertaron
  async insertMany(users) {
    const result = await UserModel.insertMany(users);
    return result.length;
  }

  async update(id, data) {
    if (!isValidObjectId(id)) return null;
    return UserModel.findOneAndUpdate({ _id: id, ...defaultFilter }, data, {
      new: true,
      runValidators: true,
      projection,
    }).lean();
  }

  async deactivate(id) {
    if (!isValidObjectId(id)) return null;
    return UserModel.findOneAndUpdate(
      { _id: id, ...defaultFilter },
      { isActive: false },
      { new: true, projection }
    ).lean();
  }
}

export default new UserRepository();
