import { z } from "zod";

const addressSchema = z.object({
  city: z.string().min(1).trim(),
  street: z.string().min(1).trim(),
});

const socialsSchema = z
  .object({
    facebook: z.string().trim().optional(),
    twitter: z.string().trim().optional(),
    instagram: z.string().trim().optional(),
  })
  .optional();

export const createTurfSchema = z.object({
  subdomain: z
    .string()
    .min(2, "Subdomain must be at least 2 characters")
    .max(63)
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Invalid subdomain format"),
  name: z.string().min(3).max(255).trim(),
  email: z.email().trim().toLowerCase().min(3).max(255).optional(),
  mobile: z.string().length(11).trim(),
  address: addressSchema,
  facilities: z.array(z.string()).default([]),
  mapLink: z.string().trim().optional(),
  socials: socialsSchema,
  customDomain: z.string().trim().toLowerCase().max(253).nullable().optional(),
});

export type CreateTurfSchemaType = z.infer<typeof createTurfSchema>;

export const updateTurfSchema = createTurfSchema.partial();

export type UpdateTurfSchemaType = z.infer<typeof updateTurfSchema>;

export const listTurfQuerySchema = z.object({
  cursor: z
    .string()
    .regex(/^[0-9a-fA-F]{24}$/, "Invalid cursor")
    .optional(),
  limit: z.coerce.number().int().min(1).max(100).default(10),
});

export type ListTurfQuerySchemaType = z.infer<typeof listTurfQuerySchema>;

export const turfIdSchema = z.object({
  turfId: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid turfId"),
});

export type TurfIdSchemaType = z.infer<typeof turfIdSchema>;
