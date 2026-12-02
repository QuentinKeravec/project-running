import {
  createEventSchema,
  eventSchema,
  eventsListSchema,
  type CreateEventInput,
  type Event,
} from "@/lib/schemas/event";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000";

export async function fetchEvents(accessToken: string): Promise<Event[]> {
  const res = await fetch(`${API_URL}/events/`, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`イベントを読み込めません (${res.status})`);
  }

  const json = await res.json();
  return eventsListSchema.parse(json);
}

export async function getEvent(
  eventId: string,
  accessToken: string,
): Promise<Event> {
  const res = await fetch(`${API_URL}/events/${eventId}`, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
    cache: "no-store",
  });

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`イベントをロードできません (${res.status}): ${body}`);
  }

  const json = await res.json();
  return eventSchema.parse(json);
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
