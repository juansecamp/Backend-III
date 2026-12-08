import productRepository from '../repositories/product.repository.js';
import { PRODUCT_STATUS, HTTP_STATUS } from '../constants/index.js';
import AppError from '../utils/AppError.js';

const allowedFields = ['title', 'description', 'code', 'price', 'stock', 'category', 'status'];
const requiredFields = ['title', 'code', 'price', 'category'];

// me quedo solo con los campos que se pueden mandar
const cleanData = (data) => {
  const result = {};
  for (const field of allowedFields) {
    if (data[field] !== undefined) result[field] = data[field];
  }
  return result;
};

// el estado depende del stock, salvo que este discontinuado
const getStatus = (stock, status) => {
  if (status === PRODUCT_STATUS.DISCONTINUED) return PRODUCT_STATUS.DISCONTINUED;
  return stock > 0 ? PRODUCT_STATUS.AVAILABLE : PRODUCT_STATUS.OUT_OF_STOCK;
};

const validateNumbers = ({ price, stock }) => {
  if (price !== undefined && (typeof price !== 'number' || price < 0)) {
    throw new AppError('El precio debe ser un número mayor o igual a 0', HTTP_STATUS.BAD_REQUEST);
  }
  if (stock !== undefined && (!Number.isInteger(stock) || stock < 0)) {
    throw new AppError('El stock debe ser un entero mayor o igual a 0', HTTP_STATUS.BAD_REQUEST);
  }
};

export class ProductService {
  // recibo el repository por constructor para poder cambiarlo por uno falso en los tests
  constructor(repository) {
    this.repository = repository;
  }

  // por defecto solo muestro los que tienen stock
  async getProducts({ includeOutOfStock = false } = {}) {
    const filter = includeOutOfStock ? {} : { status: PRODUCT_STATUS.AVAILABLE };
    return this.repository.getAll(filter);
  }

  async getProductById(id) {
    const product = await this.repository.getById(id);
    if (!product) throw new AppError('Producto no encontrado', HTTP_STATUS.NOT_FOUND);
    return product;
  }

  async createProduct(data) {
    const product = cleanData(data);

    const missing = requiredFields.filter((f) => product[f] === undefined || product[f] === '');
    if (missing.length > 0) {
      throw new AppError(`Faltan campos obligatorios: ${missing.join(', ')}`, HTTP_STATUS.BAD_REQUEST);
    }

    product.stock = product.stock ?? 0;
    validateNumbers(product);

    const exists = await this.repository.getByCode(product.code);
    if (exists) {
      throw new AppError(`Ya existe un producto con el código "${product.code}"`, HTTP_STATUS.CONFLICT);
    }

    product.status = getStatus(product.stock, product.status);
    return this.repository.create(product);
  }

  async updateProduct(id, data) {
    const current = await this.getProductById(id);
    const changes = cleanData(data);
    validateNumbers(changes);

    if (changes.code && changes.code !== current.code) {
      const exists = await this.repository.getByCode(changes.code);
      if (exists) {
        throw new AppError(`Ya existe un producto con el código "${changes.code}"`, HTTP_STATUS.CONFLICT);
      }
    }

    // el status solo se recalcula si cambia el stock o el status, si no lo dejo como esta
    if (changes.stock !== undefined || changes.status !== undefined) {
      const stock = changes.stock ?? current.stock;
      const status = changes.status ?? current.status;
      changes.status = getStatus(stock, status);
    }

    return this.repository.update(id, changes);
  }

  async deleteProduct(id) {
    const deleted = await this.repository.softDelete(id);
    if (!deleted) throw new AppError('Producto no encontrado', HTTP_STATUS.NOT_FOUND);
    return deleted;
  }
}

export default new ProductService(productRepository);
