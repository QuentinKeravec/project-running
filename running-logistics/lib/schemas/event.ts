import * as z from "zod";

export const eventSchema = z.object({
  id: z.uuid(),
  name: z.string().min(1),
  start_date: z.string(),
  end_date: z.string(),
  location: z.string(),
  created_at: z.string(),
  races_count: z.number().int().nonnegative().default(0),
});

export const eventsListSchema = z.array(eventSchema);
export type Event = z.infer<typeof eventSchema>;

export const createEventSchema = z.object({
  name: z.string().min(2, {
    message: "Le nom de l'événement doit contenir au moins 2 caractères.",
  }),
  location: z.string().min(2, {
    message: "Le lieu/commune est requis (ex: Fouesnant).",
  }),
  start_date: z.string().min(1, {
    message: "La date de début est requise.",
  }),
  end_date: z.string().optional(),
});

export type CreateEventInput = z.infer<typeof createEventSchema>;
