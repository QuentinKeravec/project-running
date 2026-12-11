import {
  checkpointListSchema,
  CreateCheckpointInput,
  createCheckpointPayloadSchema,
  type Checkpoint,
  checkpointSchema,
  type CreateCheckpointItemsBulkInput,
  createCheckpointItemsBulkSchema,
} from "@/lib/schemas/checkpoint";
import { CreateCheckpointExtra } from "@/types";
import { ApiError, apiFetchWithToken, apiFetch } from "@/lib/api/client";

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

  try {
    return await apiFetchWithToken<Checkpoint>(
      `/races/${raceId}/checkpoints`,
      accessToken,
      { method: "POST", body: JSON.stringify(validPayload) },
      checkpointSchema,
    );
  } catch (err) {
    if (err instanceof ApiError) {
      throw new ApiError(err.status, `エイドを作成できません (${err.status})`);
    }
    throw err;
  }
}

export async function deleteCheckpointItems(
  checkpointId: string,
  accessToken: string,
): Promise<void> {
  try {
    return await apiFetchWithToken<void>(
      `/checkpoints/${checkpointId}/items`,
      accessToken,
      { method: "DELETE" },
    );
  } catch (err) {
    if (err instanceof ApiError) {
      throw new ApiError(
        err.status,
        `アイテムをロードできません (${err.status})`,
      );
    }
    throw err;
  }
}

export async function createCheckpointItemsBulk(
  payload: CreateCheckpointItemsBulkInput,
  accessToken: string,
): Promise<void> {
  const parsedPayload = createCheckpointItemsBulkSchema.parse(payload);
  try {
    return await apiFetchWithToken<void>(
      "/checkpoints/checkpoint-items/bulk",
      accessToken,
      { method: "POST", body: JSON.stringify(parsedPayload) },
    );
  } catch (err) {
    if (err instanceof ApiError) {
      throw new ApiError(err.status, `アイテム作成エラー (${err.status})`);
    }
    throw err;
  }
}
