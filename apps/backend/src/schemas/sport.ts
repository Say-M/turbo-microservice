import { z } from "zod";

export const timeStringToSeconds = (timeString: string): number => {
  let totalSeconds = 0;

  // Define regex patterns for hours, minutes, and seconds
  const timePattern = /^(\d+h)?\s*(\d+m)?\s*(\d+s)?$/;
  const hourPattern = /(\d+)h/;
  const minutePattern = /(\d+)m/;
  const secondPattern = /(\d+)s/;

  // Check if the entire string matches the expected pattern
  if (!timePattern.test(timeString.trim()) || !timeString) {
    return NaN;
  }

  // Extract and convert hours, minutes, and seconds to seconds
  const hoursMatch = timeString.match(hourPattern);
  const minutesMatch = timeString.match(minutePattern);
  const secondsMatch = timeString.match(secondPattern);

  if (hoursMatch?.[1]) {
    const hours = parseInt(hoursMatch[1], 10);
    if (isNaN(hours)) return NaN; // Ensure valid number
    totalSeconds += hours * 3600;
  }

  if (minutesMatch?.[1]) {
    const minutes = parseInt(minutesMatch[1], 10);
    if (isNaN(minutes)) return NaN; // Ensure valid number
    totalSeconds += minutes * 60;
  }

  if (secondsMatch?.[1]) {
    const seconds = parseInt(secondsMatch[1], 10);
    if (isNaN(seconds)) return NaN; // Ensure valid number
    totalSeconds += seconds;
  }

  return totalSeconds;
};

const slotSchema = z.object({
  name: z.string().min(3).max(255),
  startTime: z.string().min(5).max(5),
  endTime: z.string().min(5).max(5),
  pricePerHour: z.number().positive().min(1).nullable().optional(),
  minHours: z
    .string()
    .nullable()
    .optional()
    .refine(
      (value) => {
        if (value) {
          const time = timeStringToSeconds(value);
          return time > 0;
        }
        return true;
      },
      { message: "Invalid time frame" },
    )
    .transform((value) => (value ? timeStringToSeconds(value) : undefined)),
  maxHours: z
    .string()
    .nullable()
    .optional()
    .refine(
      (value) => {
        if (value) {
          const time = timeStringToSeconds(value);
          return time > 0;
        }
        return true;
      },
      { message: "Invalid time frame" },
    )
    .transform((value) => (value ? timeStringToSeconds(value) : undefined)),
  pricePerPerson: z.number().positive().min(1).nullable().optional(),
  minPerson: z.number().positive().min(1).nullable().optional(),
  maxPerson: z.number().positive().min(1).nullable().optional(),
  bookingAmount: z.number().positive().min(1),
  status: z.boolean().default(true),
});

export const createSportSchema = z.object({
  categoryId: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid categoryId"),
  groundId: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid groundId"),
  name: z.string().min(3).max(255).trim(),
  description: z.string().min(3).max(3000).trim(),
  features: z.array(z.string()).default([]),
  slots: z.array(slotSchema).min(1),
});

export type CreateSportSchemaType = z.infer<typeof createSportSchema>;

export const updateSportSchema = createSportSchema
  .extend({
    slots: z.array(
      slotSchema.extend({
        _id: z
          .string()
          .regex(/^[0-9a-fA-F]{24}$/, "Invalid _id")
          .optional(),
      }),
    ),
    removedSlots: z
      .array(z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid _id"))
      .optional(),
  })
  .partial();
export type UpdateSportSchemaType = z.infer<typeof updateSportSchema>;

export const listSportQuerySchema = z.object({
  turfId: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid turfId"),
  cursor: z
    .string()
    .regex(/^[0-9a-fA-F]{24}$/, "Invalid cursor")
    .optional(),
  limit: z.coerce.number().int().min(1).max(100).default(10),
});

export type ListSportQuerySchemaType = z.infer<typeof listSportQuerySchema>;

export const sportIdSchema = z.object({
  sportId: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid sportId"),
});

export type SportIdSchemaType = z.infer<typeof sportIdSchema>;
