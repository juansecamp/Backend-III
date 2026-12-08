import deliveryService from '../services/delivery.service.js';
import { HTTP_STATUS } from '../constants/index.js';

class DeliveryController {
  getAll = async (req, res, next) => {
    try {
      const deliveries = await deliveryService.getDeliveries({ status: req.query.status });
      res.status(HTTP_STATUS.OK).json({ status: 'success', payload: deliveries });
    } catch (error) {
      next(error);
    }
  };

  getById = async (req, res, next) => {
    try {
      const delivery = await deliveryService.getDeliveryById(req.params.did);
      res.status(HTTP_STATUS.OK).json({ status: 'success', payload: delivery });
    } catch (error) {
      next(error);
    }
  };
}

export default new DeliveryController();
