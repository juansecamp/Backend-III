import deliveryRepository from '../repositories/delivery.repository.js';
import { DELIVERY_STATUS, HTTP_STATUS } from '../constants/index.js';
import AppError from '../utils/AppError.js';

export class DeliveryService {
  constructor(repository) {
    this.repository = repository;
  }

  async getDeliveries({ status } = {}) {
    const validStatus = Object.values(DELIVERY_STATUS);
    if (status !== undefined && !validStatus.includes(status)) {
      throw new AppError(`status inválido. Valores permitidos: ${validStatus.join(', ')}`, HTTP_STATUS.BAD_REQUEST);
    }

    return this.repository.getAll(status ? { status } : {});
  }

  async getDeliveryById(id) {
    const delivery = await this.repository.getById(id);
    if (!delivery) throw new AppError('Entrega no encontrada', HTTP_STATUS.NOT_FOUND);
    return delivery;
  }
}

export default new DeliveryService(deliveryRepository);
