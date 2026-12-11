"use server";

import { revalidatePath } from "next/cache";
import {
  createCheckpoint,
  deleteCheckpoint,
  deleteCheckpointItems,
  createCheckpointItemsBulk,
} from "@/lib/api/checkpoints";
import { CreateCheckpointExtra } from "@/types";
import {
  type CreateCheckpointInput,
  CreateCheckpointItemsBulkInput,
} from "@/lib/schemas/checkpoint";
import { getServerToken } from "@/lib/supabase/get-server-token";

export async function deleteCheckpointAction(
  eventId: string,
  checkpointId: string,
) {
  try {
    await deleteCheckpoint(checkpointId, await getServerToken());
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

export async function deleteCheckpointItemsAction(checkpointId: string) {
  try {
    await deleteCheckpointItems(checkpointId, await getServerToken());
  } catch (err) {
    console.error("createRaceAction error:", err);
    throw err;
  }
}

export async function createCheckpointItemsBulkAction(
  payload: CreateCheckpointItemsBulkInput,
) {
  try {
    await createCheckpointItemsBulk(payload, await getServerToken());
  } catch (err) {
    console.error("createCheckpointItemsBulkAction error", err);
    throw err;
  }
}
