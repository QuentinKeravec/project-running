import * as z from "zod";

export const raceSchema = z.object({
  id: z.uuid(),
  event_id: z.uuid(),
  name: z.string().min(1),
  type: z.string().min(1),
  distance_km: z.coerce.number().min(0.1),
  start_time: z.string().min(1),
  max_participants: z.coerce.number().int().positive().optional().nullable(),
  created_at: z.string(),
  route_geometry: z
    .array(z.tuple([z.number(), z.number()]))
    .nullable()
    .optional(),
});

export const raceListSchema = z.array(raceSchema);
export type Race = z.infer<typeof raceSchema>;

export const createRaceSchema = z.object({
  name: z.string().min(3, {
    message: "Le nom de la course doit contenir au moins 3 caractères.",
  }),
  type: z.string().min(1, {
    message: "Le type de course est requis.",
  }),
  distance_km: z.coerce.number().min(0.1, {
    message: "La distance doit être supérieure à 0",
  }),
  start_time: z.string().min(1, {
    message: "La date et l'heure de départ sont requises.",
  }),
  max_participants: z.coerce.number().int().positive().optional().nullable(),
});

export type CreateRaceInput = z.infer<typeof createRaceSchema>;

export type CreateRacePayload = Omit<
  CreateRaceInput,
  "start_time" | "max_participants"
> & {
  event_id: string;
  start_time: string;
  max_participants: number | null;
};
