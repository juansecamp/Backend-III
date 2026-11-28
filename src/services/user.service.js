// SERVICE: lógica de negocio de Usuarios.
// Valida datos, evita emails duplicados, encripta la contraseña y asigna roles.
// No sabe nada de Mongoose ni de req/res.
import bcrypt from 'bcrypt';
import userRepository from '../repositories/user.repository.js';
import { USER_ROLES, HTTP_STATUS } from '../constants/index.js';
import AppError from '../utils/AppError.js';

const SALT_ROUNDS = 10;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const VALID_ROLES = Object.values(USER_ROLES);

class UserService {
  async getUsers() {
    return userRepository.getAll();
  }

  async getUserById(id) {
    const user = await userRepository.getById(id);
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
    if (!EMAIL_REGEX.test(email)) {
      throw new AppError('El email no tiene un formato válido', HTTP_STATUS.BAD_REQUEST);
    }
    if (password.length < 6) {
      throw new AppError('La contraseña debe tener al menos 6 caracteres', HTTP_STATUS.BAD_REQUEST);
    }
    if (role && !VALID_ROLES.includes(role)) {
      throw new AppError(`Rol inválido. Valores permitidos: ${VALID_ROLES.join(', ')}`, HTTP_STATUS.BAD_REQUEST);
    }
    if (await userRepository.existsByEmail(email)) {
      throw new AppError('Ya existe un usuario con ese email', HTTP_STATUS.CONFLICT);
    }

    const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

    return userRepository.create({
      firstName,
      lastName,
      email,
      password: hashedPassword,
      role: role ?? USER_ROLES.USER, // rol por defecto vía constante, no string suelto
    });
  }

  async updateUser(id, { firstName, lastName, role }) {
    await this.getUserById(id);

    if (role && !VALID_ROLES.includes(role)) {
      throw new AppError(`Rol inválido. Valores permitidos: ${VALID_ROLES.join(', ')}`, HTTP_STATUS.BAD_REQUEST);
    }

    // Solo se permiten estos campos; email y password no se cambian por acá.
    const changes = Object.fromEntries(
      Object.entries({ firstName, lastName, role }).filter(([, v]) => v !== undefined)
    );

    return userRepository.update(id, changes);
  }

  async deleteUser(id) {
    const user = await userRepository.deactivate(id);
    if (!user) throw new AppError('Usuario no encontrado', HTTP_STATUS.NOT_FOUND);
    return user;
  }
}

export default new UserService();
