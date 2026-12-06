import {
  createEventSchema,
  eventSchema,
  eventsListSchema,
  type CreateEventInput,
  type Event,
} from "@/lib/schemas/event";
import { ApiError, apiFetchWithToken } from "@/lib/api/client";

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

  try {
    return await apiFetchWithToken<Event>(
      "/events/",
      accessToken,
      {
        method: "POST",
        body: JSON.stringify(validInput),
      },
      eventSchema,
    );
  } catch (err) {
    if (err instanceof ApiError) {
      throw new ApiError(err.status, `イベント作成エラー (${err.status})`);
    }
    throw err;
  }
}

export async function deleteEvent(
  eventId: string,
  accessToken: string,
): Promise<void> {
  try {
    return await apiFetchWithToken<void>(`/events/${eventId}`, accessToken, {
      method: "DELETE",
    });
  } catch (err) {
    if (err instanceof ApiError) {
      throw new ApiError(err.status, `イベント削除エラー (${err.status})`);
    }
    throw err;
  }
}
