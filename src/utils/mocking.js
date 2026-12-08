import { fakerES as faker } from '@faker-js/faker';
import {
  USER_ROLES,
  ORDER_STATUS,
  ORDER_PRIORITY,
  DELIVERY_STATUS,
  DELIVERY_STATUS_BY_ORDER,
} from '../constants/index.js';

// si no me piden un rol, mezclo clientes y repartidores (admins no genero)
const randomRoles = [USER_ROLES.USER, USER_ROLES.COURIER];

// saca tildes y espacios para armar el email
const normalize = (text) =>
  text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, '')
    .toLowerCase();

export const generateUser = (role, hashedPassword) => {
  const firstName = faker.person.firstName();
  const lastName = faker.person.lastName();

  return {
    _id: faker.database.mongodbObjectId(),
    firstName,
    lastName,
    email: `${normalize(firstName)}.${normalize(lastName)}.${faker.string.numeric(4)}@test.com`,
    password: hashedPassword,
    role: role ?? faker.helpers.arrayElement(randomRoles),
    isActive: true,
  };
};

export const generateOrder = (userId) => {
  const items = Array.from({ length: faker.number.int({ min: 1, max: 4 }) }, () => ({
    description: faker.commerce.productName(),
    quantity: faker.number.int({ min: 1, max: 5 }),
    unitPrice: Number(faker.commerce.price({ min: 500, max: 50000 })),
  }));

  const sum = items.reduce((acc, item) => acc + item.quantity * item.unitPrice, 0);
  const total = Math.round(sum * 100) / 100;

  return {
    _id: faker.database.mongodbObjectId(),
    code: `ORD-${faker.string.alphanumeric({ length: 8, casing: 'upper' })}`,
    user: userId,
    items,
    total,
    address: {
      street: faker.location.streetAddress(),
      city: faker.location.city(),
      province: faker.location.state(),
      zipCode: faker.location.zipCode(),
    },
    status: faker.helpers.arrayElement(Object.values(ORDER_STATUS)),
    priority: faker.helpers.arrayElement(Object.values(ORDER_PRIORITY)),
  };
};

// la entrega toma el estado segun el pedido, courierId viene en null si no corresponde repartidor
export const generateDelivery = (order, courierId) => {
  const status = DELIVERY_STATUS_BY_ORDER[order.status];
  const delivered = status === DELIVERY_STATUS.DELIVERED;

  // si ya se entrego, la fecha programada quedo en el pasado y la entrega es despues de esa fecha
  const scheduledDate = delivered ? faker.date.recent({ days: 10 }) : faker.date.soon({ days: 15 });
  const deliveredAt = delivered ? faker.date.between({ from: scheduledDate, to: new Date() }) : null;

  return {
    _id: faker.database.mongodbObjectId(),
    order: order._id,
    courier: courierId,
    status,
    scheduledDate,
    deliveredAt,
  };
};