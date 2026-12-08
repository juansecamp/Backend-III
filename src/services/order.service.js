import orderRepository from '../repositories/order.repository.js';
import { ORDER_STATUS, ORDER_PRIORITY, HTTP_STATUS } from '../constants/index.js';
import AppError from '../utils/AppError.js';

const checkValue = (value, allowed, field) => {
  if (value !== undefined && !allowed.includes(value)) {
    throw new AppError(`${field} inválido. Valores permitidos: ${allowed.join(', ')}`, HTTP_STATUS.BAD_REQUEST);
  }
};

export class OrderService {
  constructor(repository) {
    this.repository = repository;
  }

  // se puede filtrar por estado y prioridad
  async getOrders({ status, priority } = {}) {
    checkValue(status, Object.values(ORDER_STATUS), 'status');
    checkValue(priority, Object.values(ORDER_PRIORITY), 'priority');

    const filter = {};
    if (status) filter.status = status;
    if (priority) filter.priority = priority;

    return this.repository.getAll(filter);
  }

  async getOrderById(id) {
    const order = await this.repository.getById(id);
    if (!order) throw new AppError('Pedido no encontrado', HTTP_STATUS.NOT_FOUND);
    return order;
  }
}

export default new OrderService(orderRepository);
