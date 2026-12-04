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
    message: "イベント名は2文字以上で入力してください",
  }),
  location: z.string().min(2, {
    message: "開催地・場所を入力してください",
  }),
  start_date: z.string().min(1, {
    message: "開始日を選択してください",
  }),
  end_date: z.string().optional(),
});
export type CreateEventInput = z.infer<typeof createEventSchema>;
