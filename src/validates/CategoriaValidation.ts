import { z } from 'zod';

export const CategoriaCreateSchema = z.object({
  nome: z
    .string()
    .min(3, 'O nome da categoria deve ter no mínimo 3 caracteres')
    .max(255, 'O nome da categoria não pode exceder 255 caracteres'),
  descricao: z
    .string()
    .max(1000, 'A descrição não pode exceder 1000 caracteres')
    .optional(),
});

export const CategoriaUpdateSchema = z.object({
  nome: z
    .string()
    .min(3, 'O nome da categoria deve ter no mínimo 3 caracteres')
    .max(255, 'O nome da categoria não pode exceder 255 caracteres')
    .optional(),
  descricao: z
    .string()
    .max(1000, 'A descrição não pode exceder 1000 caracteres')
    .optional(),
});

export const CategoriaParamsSchema = z.object({
  id: z.string().uuid('ID inválido'),
});

export type CategoriaCreateInput = z.infer<typeof CategoriaCreateSchema>;
export type CategoriaUpdateInput = z.infer<typeof CategoriaUpdateSchema>;
