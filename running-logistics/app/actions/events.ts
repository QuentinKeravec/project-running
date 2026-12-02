"use server";

import { revalidatePath } from "next/cache";
import { createEvent, deleteEvent } from "@/lib/api/events";
import type { CreateEventInput } from "@/lib/schemas/event";

export async function createEventAction(
  data: CreateEventInput,
  accessToken: string,
) {
  const newEvent = await createEvent(data, accessToken);
  revalidatePath("/");
  return newEvent;
}

export async function deleteEventAction(eventId: string, accessToken: string) {
  await deleteEvent(eventId, accessToken);
  revalidatePath("/");
}
