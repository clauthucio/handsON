import { Router } from 'express';
import { ProdutoController } from '../controllers/ProdutoController';

const router = Router();

// POST /api/produtos - Criar novo produto
router.post('/', ProdutoController.create);

// GET /api/produtos - Listar todos os produtos
router.get('/', ProdutoController.findAll);

// GET /api/produtos/categoria/:categoriaId - Listar produtos por categoria
router.get('/categoria/:categoriaId', ProdutoController.findByCategoriaId);

// GET /api/produtos/:id - Obter produto por ID
router.get('/:id', ProdutoController.findById);

// PUT /api/produtos/:id - Atualizar produto
router.put('/:id', ProdutoController.update);

// DELETE /api/produtos/:id - Deletar produto
router.delete('/:id', ProdutoController.delete);

export default router;
