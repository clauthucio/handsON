import { Router } from 'express';
import { CategoriaController } from '../controllers/CategoriaController';

const router = Router();

// POST /api/categorias - Criar nova categoria
router.post('/', CategoriaController.create);

// GET /api/categorias - Listar todas as categorias
router.get('/', CategoriaController.findAll);

// GET /api/categorias/:id - Obter categoria por ID
router.get('/:id', CategoriaController.findById);

// PUT /api/categorias/:id - Atualizar categoria
router.put('/:id', CategoriaController.update);

// DELETE /api/categorias/:id - Deletar categoria
router.delete('/:id', CategoriaController.delete);

export default router;
