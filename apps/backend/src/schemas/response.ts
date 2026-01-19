import { z } from "zod";


export const responseSchema = z.object({
    status: z.number(),
    message: z.string(),
    timestamp: z.iso.datetime(),
    error: z.any().optional(),
    data: z.record(z.string(), z.any()).optional(),
    pagination: z
        .object({
            total: z.number(),
            page: z.number(),
            limit: z.number(),
        })
        .optional(),
});
