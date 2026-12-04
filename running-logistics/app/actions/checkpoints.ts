"use server";

import { revalidatePath } from "next/cache";
import { createCheckpoint, deleteCheckpoint } from "@/lib/api/checkpoints";
import { CreateCheckpointExtra } from "@/types";
import { type CreateCheckpointInput } from "@/lib/schemas/checkpoint";

export async function deleteCheckpointAction(
  eventId: string,
  checkpointId: string,
  accessToken: string,
) {
  try {
    await deleteCheckpoint(checkpointId, accessToken);
    revalidatePath(`/events/${eventId}`);
  } catch (err) {
    console.error("createRaceAction error:", err);
    throw err;
  }
}

export async function createCheckpointAction(
  eventId: string,
  input: CreateCheckpointInput,
  extra: CreateCheckpointExtra,
  raceId: string,
  accessToken: string,
) {
  try {
    const newCheckpoint = await createCheckpoint(
      input,
      extra,
      raceId,
      accessToken,
    );
    revalidatePath(`/events/${eventId}?raceId=${raceId}`);
    return newCheckpoint;
  } catch (err) {
    console.error("createCheckpointAction error:", err);
    throw err;
  }
}
