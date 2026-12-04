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
    message: "エイド名は2文字以上で入力してください",
  }),
  type: z.string().min(2, {
    message: "タイプは2文字以上で入力してください",
  }),
  km: z.coerce.number().min(0, {
    message: "距離は0以上の数値で入力してください",
  }),
});

export type CreateCheckpointInput = z.infer<typeof createCheckpointSchema>;

export const createCheckpointPayloadSchema = createCheckpointSchema.extend({
  race_id: z.uuid(),
  latitude: z.coerce.number(),
  longitude: z.coerce.number(),
  notes: z.string().nullable().optional(),
});
