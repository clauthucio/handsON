import { Request, Response, NextFunction } from 'express';
import { ProdutoService } from '../services/ProdutoService';
import {
  ProdutoCreateSchema,
  ProdutoUpdateSchema,
  ProdutoParamsSchema,
} from '../validates/ProdutoValidation';

export class ProdutoController {
  static async create(req: Request, res: Response, next: NextFunction) {
    try {
      const data = ProdutoCreateSchema.parse(req.body);
      const produto = await ProdutoService.create(data);

      return res.status(201).json({
        success: true,
        message: 'Produto criado com sucesso',
        data: produto,
      });
    } catch (error) {
      next(error);
    }
  }

  static async findAll(_req: Request, res: Response, next: NextFunction) {
    try {
      const produtos = await ProdutoService.findAll();

      return res.status(200).json({
        success: true,
        message: 'Produtos encontrados',
        data: produtos,
        total: produtos.length,
      });
    } catch (error) {
      next(error);
    }
  }

  static async findById(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = ProdutoParamsSchema.parse(req.params);
      const produto = await ProdutoService.findById(id);

      return res.status(200).json({
        success: true,
        message: 'Produto encontrado',
        data: produto,
      });
    } catch (error) {
      next(error);
    }
  }

  static async findByCategoriaId(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    try {
      const { categoriaId } = req.params;

      if (!categoriaId) {
        return res.status(400).json({
          success: false,
          message: 'categoriaId é obrigatório',
        });
      }

      const produtos = await ProdutoService.findByCategoriaId(categoriaId);

      return res.status(200).json({
        success: true,
        message: 'Produtos encontrados',
        data: produtos,
        total: produtos.length,
      });
    } catch (error) {
      next(error);
    }
  }

  static async update(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = ProdutoParamsSchema.parse(req.params);
      const data = ProdutoUpdateSchema.parse(req.body);
      const produto = await ProdutoService.update(id, data);

      return res.status(200).json({
        success: true,
        message: 'Produto atualizado com sucesso',
        data: produto,
      });
    } catch (error) {
      next(error);
    }
  }

  static async delete(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = ProdutoParamsSchema.parse(req.params);
      await ProdutoService.delete(id);

      return res.status(204).send();
    } catch (error) {
      next(error);
    }
  }
}
