import {
  checkpointListSchema,
  CreateCheckpointInput,
  createCheckpointPayloadSchema,
  type Checkpoint,
  checkpointSchema,
} from "@/lib/schemas/checkpoint";
import { CreateCheckpointExtra } from "@/types";
import { ApiError, apiFetchWithToken, apiFetch } from "@/lib/api/client";
import { getClientToken } from "@/lib/supabase/get-client-token";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000";

export async function fetchCheckpoints(raceId: string): Promise<Checkpoint[]> {
  try {
    return await apiFetch<Checkpoint[]>(
      `/races/${raceId}/checkpoints`,
      { cache: "no-store" },
      checkpointListSchema,
    );
  } catch (err) {
    if (err instanceof ApiError) {
      throw new ApiError(
        err.status,
        `エイドステーションを読み込めません (${err.status})`,
      );
    }
    throw err;
  }
}

export async function deleteCheckpoint(
  checkpointId: string,
  accessToken: string,
): Promise<void> {
  try {
    return await apiFetchWithToken<void>(
      `/checkpoints/${checkpointId}`,
      accessToken,
      { method: "DELETE" },
    );
  } catch (err) {
    if (err instanceof ApiError) {
      throw new ApiError(
        err.status,
        `エイドをロードできません (${err.status})`,
      );
    }
    throw err;
  }
}

export async function createCheckpoint(
  input: CreateCheckpointInput,
  extra: CreateCheckpointExtra,
  raceId: string,
  accessToken: string,
): Promise<Checkpoint> {
  const payload = {
    ...input,
    race_id: raceId,
    latitude: extra.latitude,
    longitude: extra.longitude,
    notes: extra.notes ?? null,
    km: Number(input.km),
  };

  const validPayload = createCheckpointPayloadSchema.parse(payload);

  const res = await fetch(`${API_URL}/races/${raceId}/checkpoints`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify(validPayload),
  });

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`エイドを作成できません (${res.status}) ${body}`);
  }

  const json = await res.json();
  return checkpointSchema.parse(json);
}
