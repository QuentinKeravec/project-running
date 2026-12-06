import {
  raceSchema,
  raceListSchema,
  createRacePayloadSchema,
  type CreateRaceInput,
  type Race,
  RaceRouteGeometrySchema,
  RaceRouteGeometry,
} from "@/lib/schemas/race";
import { ApiError, apiFetchWithToken } from "./client";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000";

export async function fetchRaces(
  eventId: string,
  accessToken: string,
): Promise<Race[]> {
  try {
    return await apiFetchWithToken<Race[]>(
      `/events/${eventId}/races/`,
      accessToken,
      { cache: "no-store" },
      raceListSchema,
    );
  } catch (err) {
    if (err instanceof ApiError) {
      throw new ApiError(err.status, `コースを読み込めません (${err.status})`);
    }
    throw err;
  }
}

export async function updateRaceRouteGeometry(
  routeGeometry: Race["route_geometry"],
  raceId: string,
  accessToken: string,
): Promise<Race> {
  const res = await fetch(`${API_URL}/races/${raceId}/route-geometry`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify({ route_geometry: routeGeometry }),
    cache: "no-store",
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => "");
    throw new Error(errorData.detail || "ルートを更新できません");
  }

  const json = await res.json();
  return raceSchema.parse(json);
}

export async function createRace(
  eventId: string,
  input: CreateRaceInput,
  accessToken: string,
): Promise<Race> {
  const payload = {
    ...input,
    event_id: eventId,
    start_time: new Date(input.start_time).toISOString(),
    max_participants: input.max_participants || null,
  };

  const validPayload = createRacePayloadSchema.parse(payload);

  const res = await fetch(`${API_URL}/races/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify(validPayload),
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => "");
    throw new Error(errorData.detail || "レース作成エラー");
  }

  const json = await res.json();
  return raceSchema.parse(json);
}

export async function deleteRace(
  raceId: string,
  accessToken: string,
): Promise<void> {
  const res = await fetch(`${API_URL}/races/${raceId}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => "");
    throw new Error(errorData.detail || "レース削除エラー");
  }
}

export async function getRouteGeometry(
  raceId: string,
  accessToken: string,
): Promise<RaceRouteGeometry> {
  const res = await fetch(`${API_URL}/races/${raceId}/route-geometry`, {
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
  return RaceRouteGeometrySchema.parse(json);
}
