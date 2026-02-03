import { AppDataSource } from '../database/data-source';
import { Produto } from '../entities/Produto';
import { Categoria } from '../entities/Categoria';
import { NotFoundError } from '../middlewares/errorHandler';
import { ProdutoCreateInput, ProdutoUpdateInput } from '../validates/ProdutoValidation';

const produtoRepository = AppDataSource.getRepository(Produto);
const categoriaRepository = AppDataSource.getRepository(Categoria);

export class ProdutoService {
  static async create(data: ProdutoCreateInput): Promise<Produto> {
    // Verificar se categoria existe
    const categoria = await categoriaRepository.findOne({
      where: { id: data.categoriaId },
    });

    if (!categoria) {
      throw new NotFoundError(`Categoria com ID ${data.categoriaId} não encontrada`);
    }

    const produto = produtoRepository.create({
      ...data,
      categoria,
    });

    return await produtoRepository.save(produto);
  }

  static async findAll(): Promise<Produto[]> {
    return await produtoRepository.find({
      relations: ['categoria'],
    });
  }

  static async findByCategoriaId(categoriaId: string): Promise<Produto[]> {
    // Verificar se categoria existe
    const categoria = await categoriaRepository.findOne({
      where: { id: categoriaId },
    });

    if (!categoria) {
      throw new NotFoundError(`Categoria com ID ${categoriaId} não encontrada`);
    }

    return await produtoRepository.find({
      where: { categoria: { id: categoriaId }    },
      relations: ['categoria'],
    });
  }

  static async findById(id: string): Promise<Produto> {
    const produto = await produtoRepository.findOne({
      where: { id },
      relations: ['categoria'],
    });

    if (!produto) {
      throw new NotFoundError(`Produto com ID ${id} não encontrado`);
    }

    return produto;
  }

  static async update(id: string, data: ProdutoUpdateInput): Promise<Produto> {
    const produto = await this.findById(id);

    // Se categoriaId foi fornecido, verificar se categoria existe
    if (data.categoriaId) {
      const categoria = await categoriaRepository.findOne({
        where: { id: data.categoriaId },
      });

      if (!categoria) {
        throw new NotFoundError(`Categoria com ID ${data.categoriaId} não encontrada`);
      }

      produto.categoria = categoria;
    }

    // Atualizar outros campos
    if (data.nome) produto.nome = data.nome;
    if (data.descricao !== undefined) produto.descricao = data.descricao;
    if (data.preco !== undefined) produto.preco = data.preco;
    if (data.estoque !== undefined) produto.estoque = data.estoque;

    return await produtoRepository.save(produto);
  }

  static async delete(id: string): Promise<void> {
    const produto = await this.findById(id);
    await produtoRepository.remove(produto);
  }
}
