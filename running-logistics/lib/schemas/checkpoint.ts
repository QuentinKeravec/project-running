import * as z from "zod";

export const createCheckpointSchema = z.object({
  name: z.string().min(2, {
    message: "Le nom du ravitaillement doit contenir au moins 2 caractères.",
  }),
  type: z.string().min(2, {
    message: "Le type du ravitaillement doit contenir au moins 2 caractères.",
  }),
  km: z.coerce.number().min(0.1, {
    message: "La distance doit être supérieure à 0",
  }),
});

export type CheckpointFormValues = z.infer<typeof createCheckpointSchema>;
