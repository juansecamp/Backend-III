import mocksService from '../services/mocks.service.js';
import { HTTP_STATUS } from '../constants/index.js';

class MocksController {
  getUsers = async (req, res, next) => {
    try {
      const users = await mocksService.getMockUsers(req.query.qty, req.query.role);
      res.status(HTTP_STATUS.OK).json({ status: 'success', payload: users });
    } catch (error) {
      next(error);
    }
  };

  getCouriers = async (req, res, next) => {
    try {
      const couriers = await mocksService.getMockCouriers(req.query.qty);
      res.status(HTTP_STATUS.OK).json({ status: 'success', payload: couriers });
    } catch (error) {
      next(error);
    }
  };

  getOrders = async (req, res, next) => {
    try {
      const data = await mocksService.getMockOrders(req.query.qty);
      res.status(HTTP_STATUS.OK).json({ status: 'success', payload: data });
    } catch (error) {
      next(error);
    }
  };

  seed = async (req, res, next) => {
    try {
      const result = await mocksService.seed(req.query.entity, req.query.qty);
      res.status(HTTP_STATUS.CREATED).json({ status: 'success', ...result });
    } catch (error) {
      next(error);
    }
  };
}

export default new MocksController();
