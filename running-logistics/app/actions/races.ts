"use server";

import { revalidatePath } from "next/cache";
import { updateRaceRouteGeometry, createRace } from "@/lib/api/races";
import {
  type Race,
  CreateRaceInput,
  CreateRacePayload,
} from "@/lib/schemas/race";

export async function updateRaceRouteGeometryAction(
  data: Race["route_geometry"],
  raceId: string,
  accessToken: string,
) {
  const updatedRace = await updateRaceRouteGeometry(data, raceId, accessToken);
  revalidatePath(`/events/${updatedRace.event_id}`);
  return updatedRace;
}

export async function createRaceAction(
  eventId: string,
  data: CreateRaceInput,
  accessToken: string,
) {
  const payload: CreateRacePayload = {
    ...data,
    event_id: eventId,
    start_time: new Date(data.start_time).toISOString(),
    max_participants: data.max_participants || null,
  };

  try {
    const newRace = await createRace(eventId, payload, accessToken);
    revalidatePath(`/events/${newRace.event_id}`);
    return newRace;
  } catch (err) {
    console.error("createRaceAction error:", err);
    throw err;
  }
}
