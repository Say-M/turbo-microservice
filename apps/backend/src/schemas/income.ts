import { z } from "zod";

export const createIncomeSchema = z.object({
  name: z.string().min(3).max(255).trim(),
  type: z.enum(["Equipment", "Booking", "Other"]),
  bookingId: z
    .string()
    .regex(/^[0-9a-fA-F]{24}$/, "Invalid bookingId")
    .optional(),
  amount: z.number().min(1),
  note: z.string().max(3000).trim().optional(),
  transactionDate: z.string().datetime().optional(),
});

export type CreateIncomeSchemaType = z.infer<typeof createIncomeSchema>;

export const updateIncomeSchema = createIncomeSchema.partial();
export type UpdateIncomeSchemaType = z.infer<typeof updateIncomeSchema>;

export const listIncomeQuerySchema = z.object({
  turfId: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid turfId"),
  cursor: z
    .string()
    .regex(/^[0-9a-fA-F]{24}$/, "Invalid cursor")
    .optional(),
  limit: z.coerce.number().int().min(1).max(100).default(10),
});

export type ListIncomeQuerySchemaType = z.infer<typeof listIncomeQuerySchema>;

export const incomeIdSchema = z.object({
  incomeId: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid incomeId"),
});

export type IncomeIdSchemaType = z.infer<typeof incomeIdSchema>;
