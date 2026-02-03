import { AppDataSource } from '../database/data-source';
import { Categoria } from '../entities/Categoria';
import { ConflictError, NotFoundError } from '../middlewares/errorHandler';
import { CategoriaCreateInput, CategoriaUpdateInput } from '../validates/CategoriaValidation';

const categoriaRepository = AppDataSource.getRepository(Categoria);

export class CategoriaService {
  static async create(data: CategoriaCreateInput): Promise<Categoria> {
    // Verificar se categoria com mesmo nome já existe
    const existing = await categoriaRepository.findOne({
      where: { nome: data.nome },
    });

    if (existing) {
      throw new ConflictError('Uma categoria com este nome já existe');
    }

    const categoria = categoriaRepository.create(data);
    return await categoriaRepository.save(categoria);
  }

  static async findAll(): Promise<Categoria[]> {
    return await categoriaRepository.find({
      relations: ['produtos'],
    });
  }

  static async findById(id: string): Promise<Categoria> {
    const categoria = await categoriaRepository.findOne({
      where: { id },
      relations: ['produtos'],
    });

    if (!categoria) {
      throw new NotFoundError(`Categoria com ID ${id} não encontrada`);
    }

    return categoria;
  }

  static async update(
    id: string,
    data: CategoriaUpdateInput
  ): Promise<Categoria> {
    const categoria = await this.findById(id);

    // Verificar unicidade do nome se foi alterado
    if (data.nome && data.nome !== categoria.nome) {
      const existing = await categoriaRepository.findOne({
        where: { nome: data.nome },
      });

      if (existing) {
        throw new ConflictError('Uma categoria com este nome já existe');
      }
    }

    Object.assign(categoria, data);
    return await categoriaRepository.save(categoria);
  }

  static async delete(id: string): Promise<void> {
    const categoria = await this.findById(id);
    await categoriaRepository.remove(categoria);
  }
}
