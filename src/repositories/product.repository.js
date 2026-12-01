import { isValidObjectId } from 'mongoose';
import { ProductModel } from '../models/product.model.js';

// nunca traigo los productos borrados
const defaultFilter = { isDeleted: false };
// campos que no quiero devolver
const projection = { isDeleted: 0, __v: 0 };

class ProductRepository {
  async getAll(filter = {}) {
    return ProductModel.find({ ...defaultFilter, ...filter }, projection).sort({ createdAt: -1 }).lean();
  }

  async getById(id) {
    if (!isValidObjectId(id)) return null;
    return ProductModel.findOne({ _id: id, ...defaultFilter }, projection).lean();
  }

  async getByCode(code) {
    return ProductModel.findOne({ code, ...defaultFilter }, projection).lean();
  }

  async create(data) {
    const newProduct = await ProductModel.create(data);
    return this.getById(newProduct._id);
  }

  async update(id, data) {
    if (!isValidObjectId(id)) return null;
    return ProductModel.findOneAndUpdate({ _id: id, ...defaultFilter }, data, {
      new: true,
      runValidators: true,
      projection,
    }).lean();
  }

  // borrado logico, queda en la base pero no se muestra
  async softDelete(id) {
    if (!isValidObjectId(id)) return null;
    return ProductModel.findOneAndUpdate(
      { _id: id, ...defaultFilter },
      { isDeleted: true },
      { new: true, projection }
    ).lean();
  }
}

export default new ProductRepository();
