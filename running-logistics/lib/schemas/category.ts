import * as z from "zod";

export const categorySchema = z.object({
  id: z.uuid(),
  name: z.string().min(2),
  description: z.string().min(5),
  created_at: z.string(),
});

export const checkpointListSchema = z.array(categorySchema);
export type Category = z.infer<typeof categorySchema>;
