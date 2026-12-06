import {
  createEventSchema,
  eventSchema,
  eventsListSchema,
  type CreateEventInput,
  type Event,
} from "@/lib/schemas/event";
import { ApiError, apiFetchWithToken } from "@/lib/api/client";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000";

export async function fetchEvents(accessToken: string): Promise<Event[]> {
  try {
    return await apiFetchWithToken<Event[]>(
      "/events/",
      accessToken,
      { cache: "no-store" },
      eventsListSchema,
    );
  } catch (err) {
    if (err instanceof ApiError) {
      throw new ApiError(
        err.status,
        `イベントを読み込めません (${err.status})`,
      );
    }
    throw err;
  }
}

export async function getEvent(
  eventId: string,
  accessToken: string,
): Promise<Event> {
  try {
    return await apiFetchWithToken<Event>(
      `/events/${eventId}`,
      accessToken,
      { cache: "no-store" },
      eventSchema,
    );
  } catch (err) {
    if (err instanceof ApiError) {
      throw new ApiError(
        err.status,
        `イベントをロードできません (${err.status})`,
      );
    }
    throw err;
  }
}

export async function createEvent(
  input: CreateEventInput,
  accessToken: string,
): Promise<Event> {
  const validInput = createEventSchema.parse(input);

  const res = await fetch(`${API_URL}/events/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify(validInput),
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => "");
    throw new Error(errorData.detail || "イベント作成エラー");
  }

  const json = await res.json();
  return eventSchema.parse(json);
}

export async function deleteEvent(
  eventId: string,
  accessToken: string,
): Promise<void> {
  const res = await fetch(`${API_URL}/events/${eventId}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => "");
    throw new Error(errorData.detail || `イベント削除エラー`);
  }
}
