import { z } from "zod";

export const itemSchema = z.object({
  name: z.string().min(2, "Le nom doit contenir au moins 2 caractères"),
  unit_price: z.coerce.number().min(0, "Le prix ne peut pas être négatif"),
  unit: z.string().default("unité"),
  category_id: z.uuid("Catégorie invalide").optional().nullable(),
});

export type ItemFormValues = z.infer<typeof itemSchema>;
