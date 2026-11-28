// CONTROLLER: única puerta de entrada HTTP para Productos.
// Lee req, llama al Service y responde con el status code adecuado.
// NO importa Mongoose ni conoce la base de datos.
import productService from '../services/product.service.js';
import { HTTP_STATUS } from '../constants/index.js';

class ProductController {
  getAll = async (req, res, next) => {
    try {
      const includeOutOfStock = req.query.all === 'true';
      const products = await productService.getProducts({ includeOutOfStock });
      res.status(HTTP_STATUS.OK).json({ status: 'success', payload: products });
    } catch (error) {
      next(error);
    }
  };

  getById = async (req, res, next) => {
    try {
      const product = await productService.getProductById(req.params.pid);
      res.status(HTTP_STATUS.OK).json({ status: 'success', payload: product });
    } catch (error) {
      next(error);
    }
  };

  create = async (req, res, next) => {
    try {
      const product = await productService.createProduct(req.body);
      res.status(HTTP_STATUS.CREATED).json({ status: 'success', payload: product });
    } catch (error) {
      next(error);
    }
  };

  update = async (req, res, next) => {
    try {
      const product = await productService.updateProduct(req.params.pid, req.body);
      res.status(HTTP_STATUS.OK).json({ status: 'success', payload: product });
    } catch (error) {
      next(error);
    }
  };

  remove = async (req, res, next) => {
    try {
      await productService.deleteProduct(req.params.pid);
      res.status(HTTP_STATUS.OK).json({ status: 'success', message: 'Producto eliminado' });
    } catch (error) {
      next(error);
    }
  };
}

export default new ProductController();
