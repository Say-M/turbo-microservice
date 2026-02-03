import { z } from "zod";
import { ExpenseType } from "@/enums/transaction";

export const createExpenseSchema = z.object({
  name: z.string().min(3).max(255).trim(),
  type: z.enum(ExpenseType),
  stuffId: z
    .string()
    .regex(/^[0-9a-fA-F]{24}$/, "Invalid stuffId")
    .optional(),
  amount: z.number().min(1),
  note: z.string().max(3000).trim().optional(),
  transactionDate: z.iso.datetime().optional(),
});

export type CreateExpenseSchemaType = z.infer<typeof createExpenseSchema>;

export const updateExpenseSchema = createExpenseSchema.partial();
export type UpdateExpenseSchemaType = z.infer<typeof updateExpenseSchema>;

export const listExpenseQuerySchema = z.object({
  turfId: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid turfId"),
  cursor: z
    .string()
    .regex(/^[0-9a-fA-F]{24}$/, "Invalid cursor")
    .optional(),
  limit: z.coerce.number().int().min(1).max(100).default(10),
});

export type ListExpenseQuerySchemaType = z.infer<typeof listExpenseQuerySchema>;

export const expenseIdSchema = z.object({
  expenseId: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid expenseId"),
});

export type ExpenseIdSchemaType = z.infer<typeof expenseIdSchema>;
