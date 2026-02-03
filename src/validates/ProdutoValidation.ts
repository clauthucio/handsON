import { z } from 'zod';

export const ProdutoCreateSchema = z.object({
  nome: z
    .string()
    .min(3, 'O nome do produto deve ter no mínimo 3 caracteres')
    .max(255, 'O nome do produto não pode exceder 255 caracteres'),
  descricao: z
    .string()
    .max(1000, 'A descrição não pode exceder 1000 caracteres')
    .optional(),
  preco: z
    .number()
    .positive('O preço deve ser maior que zero')
    .multipleOf(0.01, 'O preço deve ter no máximo 2 casas decimais'),
  estoque: z
    .number()
    .int('O estoque deve ser um número inteiro')
    .nonnegative('O estoque não pode ser negativo'),
  categoriaId: z
    .string()
    .uuid('ID da categoria inválido'),
});

export const ProdutoUpdateSchema = z.object({
  nome: z
    .string()
    .min(3, 'O nome do produto deve ter no mínimo 3 caracteres')
    .max(255, 'O nome do produto não pode exceder 255 caracteres')
    .optional(),
  descricao: z
    .string()
    .max(1000, 'A descrição não pode exceder 1000 caracteres')
    .optional(),
  preco: z
    .number()
    .positive('O preço deve ser maior que zero')
    .multipleOf(0.01, 'O preço deve ter no máximo 2 casas decimais')
    .optional(),
  estoque: z
    .number()
    .int('O estoque deve ser um número inteiro')
    .nonnegative('O estoque não pode ser negativo')
    .optional(),
  categoriaId: z
    .string()
    .uuid('ID da categoria inválido')
    .optional(),
});

export const ProdutoParamsSchema = z.object({
  id: z.string().uuid('ID inválido'),
});

export type ProdutoCreateInput = z.infer<typeof ProdutoCreateSchema>;
export type ProdutoUpdateInput = z.infer<typeof ProdutoUpdateSchema>;
