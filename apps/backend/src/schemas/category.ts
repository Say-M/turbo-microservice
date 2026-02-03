import { z } from "zod";

export const createCategorySchema = z.object({
  name: z.string().min(3).max(255).trim(),
  status: z.boolean().default(true),
});

export type CreateCategorySchemaType = z.infer<typeof createCategorySchema>;

export const updateCategorySchema = createCategorySchema.partial();
export type UpdateCategorySchemaType = z.infer<typeof updateCategorySchema>;

export const listCategoryQuerySchema = z.object({
  turfId: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid turfId"),
  cursor: z
    .string()
    .regex(/^[0-9a-fA-F]{24}$/, "Invalid cursor")
    .optional(),
  limit: z.coerce.number().int().min(1).max(100).default(10),
});

export type ListCategoryQuerySchemaType = z.infer<
  typeof listCategoryQuerySchema
>;

export const categoryIdSchema = z.object({
  categoryId: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid categoryId"),
});

export type CategoryIdSchemaType = z.infer<typeof categoryIdSchema>;
