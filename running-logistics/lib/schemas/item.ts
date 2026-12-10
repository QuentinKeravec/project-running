import { z } from "zod";

export const itemSchema = z.object({
  id: z.uuid(),
  name: z.string().min(2),
  unit_price: z.coerce.number().nullable(),
  unit: z.string().nullable(),
  image_url: z.string().nullable(),
});

export const itemListSchema = z.array(itemSchema);
export type Item = z.infer<typeof itemSchema>;

export const createItemSchema = z.object({
  name: z.string().min(2, "品名（アイテム名）は2文字以上で入力してください"),
  unit_price: z.coerce.number().min(0, "単価は0以上の数値で入力してください"),
  unit: z.string().default("個"),
  category_id: z.uuid("無効なカテゴリーIDです").optional().nullable(),
});
export type CreateItemInput = z.infer<typeof createItemSchema>;
