import orderService from '../services/order.service.js';
import { HTTP_STATUS } from '../constants/index.js';

class OrderController {
  getAll = async (req, res, next) => {
    try {
      const { status, priority } = req.query;
      const orders = await orderService.getOrders({ status, priority });
      res.status(HTTP_STATUS.OK).json({ status: 'success', payload: orders });
    } catch (error) {
      next(error);
    }
  };

  getById = async (req, res, next) => {
    try {
      const order = await orderService.getOrderById(req.params.oid);
      res.status(HTTP_STATUS.OK).json({ status: 'success', payload: order });
    } catch (error) {
      next(error);
    }
  };
}

export default new OrderController();
