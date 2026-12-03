"use server";

import { revalidatePath } from "next/cache";
import { createEvent, deleteEvent } from "@/lib/api/events";
import type { CreateEventInput } from "@/lib/schemas/event";

export async function createEventAction(
  data: CreateEventInput,
  accessToken: string,
) {
  try {
    const newEvent = await createEvent(data, accessToken);
    revalidatePath("/");
    return newEvent;
  } catch (err) {
    console.error("createEventAction error:", err);
    throw err;
  }
}

export async function deleteEventAction(eventId: string, accessToken: string) {
  try {
    await deleteEvent(eventId, accessToken);
    revalidatePath("/");
  } catch (err) {
    console.error("deleteEventAction error:", err);
    throw err;
  }
}
