import {
  checkpointListSchema,
  type Checkpoint,
} from "@/lib/schemas/checkpoint";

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
