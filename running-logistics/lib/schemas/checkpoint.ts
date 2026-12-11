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

export const checkpointWithItemSchema = z.object({
  checkpoint_id: z.uuid(),
  checkpoint_name: z.string(),
  km: z.coerce.number().min(0),
  item_id: z.uuid(),
  item_name: z.string(),
  unit_price: z.coerce.number().nullable(),
  unit: z.string().nullable(),
  quantity: z.coerce.number().int().min(0),
  image_url: z.string().nullable(),
});

export const checkpointWithItemListSchema = z.array(checkpointWithItemSchema);

export type CheckpointWithItem = z.infer<typeof checkpointWithItemSchema>;

export const checkpointItemSchema = z.object({
  id: z.uuid(),
  checkpoint_id: z.uuid(),
  item_id: z.uuid(),
  quantity: z.coerce.number().int().min(0),
  is_delivered: z.boolean().default(false),
  created_at: z.string(),
});
export const checkpointItemListSchema = z.array(checkpointItemSchema);
export type CheckpointItem = z.infer<typeof checkpointItemSchema>;

export const checkpointItemInputSchema = z.object({
  item_id: z.uuid(),
  quantity: z.coerce.number().int().min(1),
});

export const createCheckpointItemsBulkSchema = z.object({
  checkpoint_id: z.uuid(),
  items: z.array(checkpointItemInputSchema).min(1),
});

export type CreateCheckpointItemsBulkInput = z.infer<
  typeof createCheckpointItemsBulkSchema
>;
