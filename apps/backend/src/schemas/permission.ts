import { z } from "zod";

export const createPermissionSchema = z.object({
  userId: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid userId"),
  name: z.string().min(1).max(255).trim(),
  role: z.string().min(1).max(255),
  permissions: z
    .record(
      z.string(),
      z.object({
        create: z.boolean().default(false),
        read: z.boolean().default(false),
        update: z.boolean().default(false),
        delete: z.boolean().default(false),
      }),
    )
    .optional(),
});

export type CreatePermissionSchemaType = z.infer<typeof createPermissionSchema>;

export const updatePermissionSchema = createPermissionSchema.partial();
export type UpdatePermissionSchemaType = z.infer<typeof updatePermissionSchema>;

export const listPermissionQuerySchema = z.object({
  turfId: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid turfId"),
  cursor: z
    .string()
    .regex(/^[0-9a-fA-F]{24}$/, "Invalid cursor")
    .optional(),
  limit: z.coerce.number().int().min(1).max(100).default(10),
});

export type ListPermissionQuerySchemaType = z.infer<
  typeof listPermissionQuerySchema
>;

export const permissionIdSchema = z.object({
  permissionId: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid permissionId"),
});

export type PermissionIdSchemaType = z.infer<typeof permissionIdSchema>;
