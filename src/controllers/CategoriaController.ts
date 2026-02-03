import { Request, Response, NextFunction } from 'express';
import { CategoriaService } from '../services/CategoriaService';
import {
  CategoriaCreateSchema,
  CategoriaUpdateSchema,
  CategoriaParamsSchema,
} from '../validates/CategoriaValidation';

export class CategoriaController {
  static async create(req: Request, res: Response, next: NextFunction) {
    try {
      const data = CategoriaCreateSchema.parse(req.body);
      const categoria = await CategoriaService.create(data);

      return res.status(201).json({
        success: true,
        message: 'Categoria criada com sucesso',
        data: categoria,
      });
    } catch (error) {
      next(error);
    }
  }

  static async findAll(_req: Request, res: Response, next: NextFunction) {
    try {
      const categorias = await CategoriaService.findAll();

      return res.status(200).json({
        success: true,
        message: 'Categorias encontradas',
        data: categorias,
        total: categorias.length,
      });
    } catch (error) {
      next(error);
    }
  }

  static async findById(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = CategoriaParamsSchema.parse(req.params);
      const categoria = await CategoriaService.findById(id);

      return res.status(200).json({
        success: true,
        message: 'Categoria encontrada',
        data: categoria,
      });
    } catch (error) {
      next(error);
    }
  }

  static async update(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = CategoriaParamsSchema.parse(req.params);
      const data = CategoriaUpdateSchema.parse(req.body);
      const categoria = await CategoriaService.update(id, data);

      return res.status(200).json({
        success: true,
        message: 'Categoria atualizada com sucesso',
        data: categoria,
      });
    } catch (error) {
      next(error);
    }
  }

  static async delete(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = CategoriaParamsSchema.parse(req.params);
      await CategoriaService.delete(id);

      return res.status(204).send();
    } catch (error) {
      next(error);
    }
  }
}
