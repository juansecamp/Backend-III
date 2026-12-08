import bcrypt from 'bcrypt';
import userRepository from '../repositories/user.repository.js';
import { USER_ROLES, HTTP_STATUS } from '../constants/index.js';
import AppError from '../utils/AppError.js';

const SALT_ROUNDS = 10;
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const validRoles = Object.values(USER_ROLES);

export class UserService {
  // recibo el repository por constructor para poder cambiarlo por uno falso en los tests
  constructor(repository) {
    this.repository = repository;
  }

  // se puede filtrar por rol, ej: ?role=courier
  async getUsers(role) {
    if (role !== undefined && !validRoles.includes(role)) {
      throw new AppError(`Rol inválido. Valores permitidos: ${validRoles.join(', ')}`, HTTP_STATUS.BAD_REQUEST);
    }
    return this.repository.getAll(role ? { role } : {});
  }

  async getUserById(id) {
    const user = await this.repository.getById(id);
    if (!user) throw new AppError('Usuario no encontrado', HTTP_STATUS.NOT_FOUND);
    return user;
  }

  async createUser({ firstName, lastName, email, password, role }) {
    if (!firstName || !lastName || !email || !password) {
      throw new AppError(
        'Faltan campos obligatorios: firstName, lastName, email, password',
        HTTP_STATUS.BAD_REQUEST
      );
    }
    if (!emailRegex.test(email)) {
      throw new AppError('El email no tiene un formato válido', HTTP_STATUS.BAD_REQUEST);
    }
    if (password.length < 6) {
      throw new AppError('La contraseña debe tener al menos 6 caracteres', HTTP_STATUS.BAD_REQUEST);
    }
    if (role && !validRoles.includes(role)) {
      throw new AppError(`Rol inválido. Valores permitidos: ${validRoles.join(', ')}`, HTTP_STATUS.BAD_REQUEST);
    }

    const exists = await this.repository.existsByEmail(email);
    if (exists) {
      throw new AppError('Ya existe un usuario con ese email', HTTP_STATUS.CONFLICT);
    }

    const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

    return this.repository.create({
      firstName,
      lastName,
      email,
      password: hashedPassword,
      role: role ?? USER_ROLES.USER,
    });
  }

  // solo dejo cambiar nombre, apellido y rol
  async updateUser(id, { firstName, lastName, role }) {
    await this.getUserById(id);

    if (role && !validRoles.includes(role)) {
      throw new AppError(`Rol inválido. Valores permitidos: ${validRoles.join(', ')}`, HTTP_STATUS.BAD_REQUEST);
    }

    const changes = {};
    if (firstName !== undefined) changes.firstName = firstName;
    if (lastName !== undefined) changes.lastName = lastName;
    if (role !== undefined) changes.role = role;

    return this.repository.update(id, changes);
  }

  async deleteUser(id) {
    const user = await this.repository.deactivate(id);
    if (!user) throw new AppError('Usuario no encontrado', HTTP_STATUS.NOT_FOUND);
    return user;
  }
}

export default new UserService(userRepository);
