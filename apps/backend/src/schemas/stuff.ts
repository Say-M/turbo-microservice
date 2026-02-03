import { z } from "zod";
import { GenderType } from "@/enums/gender";

export const createStuffSchema = z.object({
  name: z.string().min(1).max(255).trim(),
  email: z.email().min(3).max(255).trim().toLowerCase().optional(),
  mobile: z.string().length(11).trim(),
  salary: z.number().min(1),
  joiningDate: z.iso.datetime().optional(),
  gender: z
    .enum([GenderType.MALE, GenderType.FEMALE, GenderType.OTHER])
    .default(GenderType.OTHER),
  address: z.string().max(255).trim().optional(),
});

export type CreateStuffSchemaType = z.infer<typeof createStuffSchema>;

export const updateStuffSchema = createStuffSchema.partial();
export type UpdateStuffSchemaType = z.infer<typeof updateStuffSchema>;

export const listStuffQuerySchema = z.object({
  turfId: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid turfId"),
  cursor: z
    .string()
    .regex(/^[0-9a-fA-F]{24}$/, "Invalid cursor")
    .optional(),
  limit: z.coerce.number().int().min(1).max(100).default(10),
});

export type ListStuffQuerySchemaType = z.infer<typeof listStuffQuerySchema>;

export const stuffIdSchema = z.object({
  stuffId: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid stuffId"),
});

export type StuffIdSchemaType = z.infer<typeof stuffIdSchema>;
