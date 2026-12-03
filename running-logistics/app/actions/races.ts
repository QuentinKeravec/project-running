"use server";

import { revalidatePath } from "next/cache";
import { updateRaceRouteGeometry, createRace } from "@/lib/api/races";
import {
  type Race,
  CreateRaceInput,
  CreateRacePayload,
} from "@/lib/schemas/race";
import { deleteRace } from "@/lib/api/races";

export async function updateRaceRouteGeometryAction(
  data: Race["route_geometry"],
  raceId: string,
  accessToken: string,
) {
  try {
    const updatedRace = await updateRaceRouteGeometry(
      data,
      raceId,
      accessToken,
    );
    revalidatePath(`/events/${updatedRace.event_id}`);
    return updatedRace;
  } catch (err) {
    console.error("updateRaceRouteGeometryAction error:", err);
    throw err;
  }
}

export async function createRaceAction(
  eventId: string,
  data: CreateRaceInput,
  accessToken: string,
) {
  try {
    const newRace = await createRace(eventId, data, accessToken);
    revalidatePath(`/events/${newRace.event_id}`);
    return newRace;
  } catch (err) {
    console.error("createRaceAction error:", err);
    throw err;
  }
}

export async function deleteRaceAction(
  eventId: string,
  raceId: string,
  accessToken: string,
) {
  try {
    await deleteRace(raceId, accessToken);
    revalidatePath(`/events/${eventId}`);
  } catch (err) {
    console.error("deleteRaceAction error:", err);
    throw err;
  }
}
