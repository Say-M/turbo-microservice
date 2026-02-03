import { z } from "zod";
import { UnitType } from "@/enums/ground";

export const createGroundSchema = z.object({
  name: z.string().min(3).max(255).trim(),
  size: z.string().min(1).trim(),
  unit: z.enum([UnitType.METER, UnitType.FEET, UnitType.YARD]),
});

export type CreateGroundSchemaType = z.infer<typeof createGroundSchema>;

export const updateGroundSchema = createGroundSchema.partial();
export type UpdateGroundSchemaType = z.infer<typeof updateGroundSchema>;

export const listGroundQuerySchema = z.object({
  turfId: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid turfId"),
  cursor: z
    .string()
    .regex(/^[0-9a-fA-F]{24}$/, "Invalid cursor")
    .optional(),
  limit: z.coerce.number().int().min(1).max(100).default(10),
});

export type ListGroundQuerySchemaType = z.infer<typeof listGroundQuerySchema>;

export const groundIdSchema = z.object({
  groundId: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid groundId"),
});

export type GroundIdSchemaType = z.infer<typeof groundIdSchema>;
