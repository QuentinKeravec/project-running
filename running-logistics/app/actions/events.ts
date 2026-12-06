"use server";

import { revalidatePath } from "next/cache";
import { createEvent, deleteEvent } from "@/lib/api/events";
import type { CreateEventInput } from "@/lib/schemas/event";
import { getServerToken } from "@/lib/supabase/get-server-token";

export async function createEventAction(data: CreateEventInput) {
  try {
    const newEvent = await createEvent(data, await getServerToken());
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
