// REPOSITORY: único lugar que conoce Mongoose/MongoDB para Productos.
// No es un "pasamanos": encapsula filtros por defecto (excluir borrados),
// proyecciones (ocultar campos internos) y el manejo de IDs inválidos.
// NO contiene lógica de negocio (eso va en el Service).
import { isValidObjectId } from 'mongoose';
import { ProductModel } from '../models/product.model.js';

// Filtro por defecto: nunca devolvemos productos borrados lógicamente.
const DEFAULT_FILTER = { isDeleted: false };

// Proyección por defecto: ocultamos campos internos que el cliente no necesita.
const PUBLIC_PROJECTION = { isDeleted: 0, __v: 0 };

class ProductRepository {
  async getAll(filter = {}) {
    return ProductModel.find({ ...DEFAULT_FILTER, ...filter }, PUBLIC_PROJECTION)
      .sort({ createdAt: -1 })
      .lean();
  }

  async getById(id) {
    if (!isValidObjectId(id)) return null;
    return ProductModel.findOne({ _id: id, ...DEFAULT_FILTER }, PUBLIC_PROJECTION).lean();
  }

  async getByCode(code) {
    return ProductModel.findOne({ code, ...DEFAULT_FILTER }, PUBLIC_PROJECTION).lean();
  }

  async create(data) {
    const created = await ProductModel.create(data);
    return this.getById(created._id);
  }

  async update(id, data) {
    if (!isValidObjectId(id)) return null;
    return ProductModel.findOneAndUpdate({ _id: id, ...DEFAULT_FILTER }, data, {
      new: true,
      runValidators: true,
      projection: PUBLIC_PROJECTION,
    }).lean();
  }

  // Borrado lógico: el documento queda en la base pero deja de aparecer en las consultas.
  async softDelete(id) {
    if (!isValidObjectId(id)) return null;
    return ProductModel.findOneAndUpdate(
      { _id: id, ...DEFAULT_FILTER },
      { isDeleted: true },
      { new: true, projection: PUBLIC_PROJECTION }
    ).lean();
  }
}

export default new ProductRepository();
