// SERVICE: lógica de negocio de Productos.
// Valida datos, decide el estado según el stock y aplica reglas antes de llamar al Repository.
// No sabe nada de Mongoose ni de req/res.
import productRepository from '../repositories/product.repository.js';
import { PRODUCT_STATUS, HTTP_STATUS } from '../constants/index.js';
import AppError from '../utils/AppError.js';

const ALLOWED_FIELDS = ['title', 'description', 'code', 'price', 'stock', 'category', 'status'];
const REQUIRED_FIELDS = ['title', 'code', 'price', 'category'];

// Se queda solo con los campos permitidos (evita que el cliente toque isDeleted, _id, etc.)
const pickAllowed = (data) =>
  Object.fromEntries(Object.entries(data).filter(([key]) => ALLOWED_FIELDS.includes(key)));

// Regla de negocio: el estado se calcula a partir del stock,
// salvo que el producto esté discontinuado.
const resolveStatus = (stock, requestedStatus) => {
  if (requestedStatus === PRODUCT_STATUS.DISCONTINUED) return PRODUCT_STATUS.DISCONTINUED;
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

class ProductService {
  // Por defecto solo se muestran productos con stock disponible.
  // Con includeOutOfStock=true se listan todos (ej: para un panel de admin).
  async getProducts({ includeOutOfStock = false } = {}) {
    const filter = includeOutOfStock ? {} : { status: PRODUCT_STATUS.AVAILABLE };
    return productRepository.getAll(filter);
  }

  async getProductById(id) {
    const product = await productRepository.getById(id);
    if (!product) throw new AppError('Producto no encontrado', HTTP_STATUS.NOT_FOUND);
    return product;
  }

  async createProduct(data) {
    const product = pickAllowed(data);

    const missing = REQUIRED_FIELDS.filter((f) => product[f] === undefined || product[f] === '');
    if (missing.length) {
      throw new AppError(`Faltan campos obligatorios: ${missing.join(', ')}`, HTTP_STATUS.BAD_REQUEST);
    }

    product.stock = product.stock ?? 0;
    validateNumbers(product);

    if (await productRepository.getByCode(product.code)) {
      throw new AppError(`Ya existe un producto con el código "${product.code}"`, HTTP_STATUS.CONFLICT);
    }

    product.status = resolveStatus(product.stock, product.status);
    return productRepository.create(product);
  }

  async updateProduct(id, data) {
    const current = await this.getProductById(id);
    const changes = pickAllowed(data);
    validateNumbers(changes);

    if (changes.code && changes.code !== current.code && (await productRepository.getByCode(changes.code))) {
      throw new AppError(`Ya existe un producto con el código "${changes.code}"`, HTTP_STATUS.CONFLICT);
    }

    const newStock = changes.stock ?? current.stock;
    const newStatus = changes.status ?? current.status;
    changes.status = resolveStatus(newStock, newStatus);

    return productRepository.update(id, changes);
  }

  async deleteProduct(id) {
    const deleted = await productRepository.softDelete(id);
    if (!deleted) throw new AppError('Producto no encontrado', HTTP_STATUS.NOT_FOUND);
    return deleted;
  }
}

export default new ProductService();
