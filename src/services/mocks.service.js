import bcrypt from 'bcrypt';
import userRepository from '../repositories/user.repository.js';
import orderRepository from '../repositories/order.repository.js';
import deliveryRepository from '../repositories/delivery.repository.js';
import { generateUser, generateOrder, generateDelivery } from '../utils/mocking.js';
import {
  USER_ROLES,
  MOCK_ENTITIES,
  MOCK_CONFIG,
  DELIVERY_STATUS_BY_ORDER,
  DELIVERY_STATUS_WITH_COURIER,
  HTTP_STATUS,
} from '../constants/index.js';
import AppError from '../utils/AppError.js';

const pickRandom = (list) => list[Math.floor(Math.random() * list.length)];
const removePassword = ({ password, ...user }) => user;

export class MocksService {
  constructor({ userRepository, orderRepository, deliveryRepository }) {
    this.userRepository = userRepository;
    this.orderRepository = orderRepository;
    this.deliveryRepository = deliveryRepository;
  }

  parseQty(qty) {
    if (qty === undefined) return MOCK_CONFIG.DEFAULT_QTY;

    const number = Number(qty);
    if (!Number.isInteger(number) || number < 1 || number > MOCK_CONFIG.MAX_QTY) {
      throw new AppError(
        `qty debe ser un número entero entre 1 y ${MOCK_CONFIG.MAX_QTY}`,
        HTTP_STATUS.BAD_REQUEST
      );
    }
    return number;
  }

  validateRole(role) {
    const validRoles = Object.values(USER_ROLES);
    if (role !== undefined && !validRoles.includes(role)) {
      throw new AppError(`Rol inválido. Valores permitidos: ${validRoles.join(', ')}`, HTTP_STATUS.BAD_REQUEST);
    }
  }

  // hasheo una sola vez la password y la uso para todos
  async buildUsers(qty, role) {
    const hashedPassword = await bcrypt.hash(MOCK_CONFIG.PASSWORD, 10);
    return Array.from({ length: qty }, () => generateUser(role, hashedPassword));
  }

  // cada pedido va a un cliente y su entrega lleva repartidor solo si el estado lo necesita
  buildOrdersWithDeliveries(qty, clientIds, courierIds) {
    const orders = Array.from({ length: qty }, () => generateOrder(pickRandom(clientIds)));

    const deliveries = orders.map((order) => {
      const deliveryStatus = DELIVERY_STATUS_BY_ORDER[order.status];
      const needsCourier = DELIVERY_STATUS_WITH_COURIER.includes(deliveryStatus);
      return generateDelivery(order, needsCourier ? pickRandom(courierIds) : null);
    });

    return { orders, deliveries };
  }

  async getMockUsers(qty, role) {
    const amount = this.parseQty(qty);
    this.validateRole(role);
    const users = await this.buildUsers(amount, role);
    return users.map(removePassword);
  }

  async getMockCouriers(qty) {
    return this.getMockUsers(qty, USER_ROLES.COURIER);
  }

  // como no se guarda nada, genero tambien los clientes y repartidores para que se vean las relaciones
  async getMockOrders(qty) {
    const amount = this.parseQty(qty);

    const clients = await this.buildUsers(Math.ceil(amount / 2), USER_ROLES.USER);
    const couriers = await this.buildUsers(Math.ceil(amount / 4), USER_ROLES.COURIER);

    const { orders, deliveries } = this.buildOrdersWithDeliveries(
      amount,
      clients.map((c) => c._id),
      couriers.map((c) => c._id)
    );

    return {
      users: clients.map(removePassword),
      couriers: couriers.map(removePassword),
      orders,
      deliveries,
    };
  }

  async seed(entity = MOCK_ENTITIES.USERS, qty) {
    const amount = this.parseQty(qty);
    const validEntities = Object.values(MOCK_ENTITIES);

    if (!validEntities.includes(entity)) {
      throw new AppError(`entity inválida. Valores permitidos: ${validEntities.join(', ')}`, HTTP_STATUS.BAD_REQUEST);
    }

    if (entity === MOCK_ENTITIES.USERS) {
      const users = await this.buildUsers(amount);
      const inserted = await this.userRepository.insertMany(users);
      return { insertados: inserted, coleccion: MOCK_ENTITIES.USERS };
    }

    if (entity === MOCK_ENTITIES.COURIERS) {
      const couriers = await this.buildUsers(amount, USER_ROLES.COURIER);
      const inserted = await this.userRepository.insertMany(couriers);
      return { insertados: inserted, coleccion: MOCK_ENTITIES.USERS, rol: USER_ROLES.COURIER };
    }

    // para los pedidos uso clientes y repartidores que ya esten en la base
    const clientIds = await this.userRepository.getIdsByRole(USER_ROLES.USER);
    const courierIds = await this.userRepository.getIdsByRole(USER_ROLES.COURIER);

    if (clientIds.length === 0) {
      throw new AppError(
        'No hay clientes en la base. Primero ejecutá POST /api/mocks/seed?entity=users',
        HTTP_STATUS.BAD_REQUEST
      );
    }
    if (courierIds.length === 0) {
      throw new AppError(
        'No hay repartidores en la base. Primero ejecutá POST /api/mocks/seed?entity=couriers',
        HTTP_STATUS.BAD_REQUEST
      );
    }

    const { orders, deliveries } = this.buildOrdersWithDeliveries(amount, clientIds, courierIds);
    const insertedOrders = await this.orderRepository.insertMany(orders);
    const insertedDeliveries = await this.deliveryRepository.insertMany(deliveries);

    return { insertados: insertedOrders, coleccion: MOCK_ENTITIES.ORDERS, entregas: insertedDeliveries };
  }
}

export default new MocksService({ userRepository, orderRepository, deliveryRepository });
