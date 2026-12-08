import { isValidObjectId } from 'mongoose';
import { DeliveryModel } from '../models/delivery.model.js';

const projection = { __v: 0 };
const orderFields = 'code status priority total user';
const courierFields = 'firstName lastName email role';

class DeliveryRepository {
  async getAll(filter = {}) {
    return DeliveryModel.find(filter, projection)
      .populate('order', orderFields)
      .populate('courier', courierFields)
      .sort({ scheduledDate: 1 })
      .lean();
  }

  async getById(id) {
    if (!isValidObjectId(id)) return null;
    return DeliveryModel.findById(id, projection)
      .populate('order', orderFields)
      .populate('courier', courierFields)
      .lean();
  }

  async insertMany(deliveries) {
    const result = await DeliveryModel.insertMany(deliveries);
    return result.length;
  }
}

export default new DeliveryRepository();
