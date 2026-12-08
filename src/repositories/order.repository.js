import { isValidObjectId } from 'mongoose';
import { OrderModel } from '../models/order.model.js';

const projection = { __v: 0 };
// del usuario solo traigo los datos basicos
const userFields = 'firstName lastName email role';

class OrderRepository {
  async getAll(filter = {}) {
    return OrderModel.find(filter, projection).populate('user', userFields).sort({ createdAt: -1 }).lean();
  }

  async getById(id) {
    if (!isValidObjectId(id)) return null;
    return OrderModel.findById(id, projection).populate('user', userFields).lean();
  }

  async insertMany(orders) {
    const result = await OrderModel.insertMany(orders);
    return result.length;
  }
}

export default new OrderRepository();
