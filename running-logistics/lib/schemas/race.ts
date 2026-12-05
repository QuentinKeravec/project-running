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
    message: "レース名は3文字以上で入力してください",
  }),
  type: z.string().min(1, {
    message: "レース種目を選択してください",
  }),
  distance_km: z.coerce.number().min(0.1, {
    message: "距離は0.1km以上で入力してください",
  }),
  start_time: z.string().min(1, {
    message: "スタート日時を選択してください",
  }),
  max_participants: z.coerce.number().int().positive().nullable(),
});

export type CreateRaceInput = z.infer<typeof createRaceSchema>;

export const createRacePayloadSchema = createRaceSchema.extend({
  event_id: z.uuid(),
});

export const RaceRouteGeometrySchema = z.object({
  route_geometry: z
    .array(z.tuple([z.number(), z.number()]))
    .nullable()
    .optional(),
});

export type RaceRouteGeometry = z.infer<typeof RaceRouteGeometrySchema>;
