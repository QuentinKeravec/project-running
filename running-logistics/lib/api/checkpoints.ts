import {
  checkpointListSchema,
  CreateCheckpointInput,
  createCheckpointPayloadSchema,
  type Checkpoint,
  checkpointSchema,
} from "@/lib/schemas/checkpoint";
import { CreateCheckpointExtra } from "@/types";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000";

export async function fetchCheckpoints(
  raceId: string,
  accessToken: string,
): Promise<Checkpoint[]> {
  const res = await fetch(`${API_URL}/races/${raceId}/checkpoints`, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!res.ok) {
    throw new Error(`エイドステーションを読み込めません (${res.status})`);
  }

  const json = await res.json();
  return checkpointListSchema.parse(json);
}

export async function deleteCheckpoint(
  checkpointId: string,
  accessToken: string,
): Promise<void> {
  const res = await fetch(`${API_URL}/checkpoints/${checkpointId}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`エイドをロードできません (${res.status}): ${body}`);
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
