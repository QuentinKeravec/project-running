import * as z from "zod";

export const checkpointSchema = z.object({
  id: z.uuid(),
  race_id: z.uuid(),
  name: z.string().min(2),
  type: z.string().min(2),
  km: z.coerce.number().min(0),
  latitude: z.coerce.number(),
  longitude: z.coerce.number(),
  notes: z.string().nullable().optional(),
  created_at: z.string(),
});

export const checkpointListSchema = z.array(checkpointSchema);
export type Checkpoint = z.infer<typeof checkpointSchema>;

export const createCheckpointSchema = z.object({
  name: z.string().min(2, {
    message: "Le nom du ravitaillement doit contenir au moins 2 caractères.",
  }),
  type: z.string().min(2, {
    message: "Le type du ravitaillement doit contenir au moins 2 caractères.",
  }),
  km: z.coerce.number().min(0, {
    message: "La distance doit être supérieure à 0",
  }),
});

export type CheckpointFormValues = z.infer<typeof createCheckpointSchema>;
