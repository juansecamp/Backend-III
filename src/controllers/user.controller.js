import userService from '../services/user.service.js';
import { HTTP_STATUS } from '../constants/index.js';

class UserController {
  getAll = async (req, res, next) => {
    try {
      const users = await userService.getUsers(req.query.role);
      res.status(HTTP_STATUS.OK).json({ status: 'success', payload: users });
    } catch (error) {
      next(error);
    }
  };

  getById = async (req, res, next) => {
    try {
      const user = await userService.getUserById(req.params.uid);
      res.status(HTTP_STATUS.OK).json({ status: 'success', payload: user });
    } catch (error) {
      next(error);
    }
  };

  create = async (req, res, next) => {
    try {
      const user = await userService.createUser(req.body);
      res.status(HTTP_STATUS.CREATED).json({ status: 'success', payload: user });
    } catch (error) {
      next(error);
    }
  };

  update = async (req, res, next) => {
    try {
      const user = await userService.updateUser(req.params.uid, req.body);
      res.status(HTTP_STATUS.OK).json({ status: 'success', payload: user });
    } catch (error) {
      next(error);
    }
  };

  remove = async (req, res, next) => {
    try {
      await userService.deleteUser(req.params.uid);
      res.status(HTTP_STATUS.OK).json({ status: 'success', message: 'Usuario eliminado' });
    } catch (error) {
      next(error);
    }
  };
}

export default new UserController();
