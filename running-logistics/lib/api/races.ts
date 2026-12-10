import {
  raceSchema,
  raceListSchema,
  createRacePayloadSchema,
  type CreateRaceInput,
  type Race,
  RaceRouteGeometrySchema,
  RaceRouteGeometry,
} from "@/lib/schemas/race";
import { ApiError, apiFetch, apiFetchWithToken } from "@/lib/api/client";
import {
  checkpointWithItemListSchema,
  type CheckpointWithItem,
} from "@/lib/schemas/checkpoint";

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
  try {
    return await apiFetchWithToken<Race>(
      `/races/${raceId}/route-geometry`,
      accessToken,
      {
        method: "PATCH",
        body: JSON.stringify({ route_geometry: routeGeometry }),
      },
      raceSchema,
    );
  } catch (err) {
    if (err instanceof ApiError) {
      throw new ApiError(err.status, `ルートを更新できません (${err.status})`);
    }
    throw err;
  }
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

  try {
    return await apiFetchWithToken<Race>(
      "/races/",
      accessToken,
      {
        method: "POST",
        body: JSON.stringify(validPayload),
      },
      raceSchema,
    );
  } catch (err) {
    if (err instanceof ApiError) {
      throw new ApiError(err.status, `レース作成エラー (${err.status})`);
    }
    throw err;
  }
}

export async function deleteRace(
  raceId: string,
  accessToken: string,
): Promise<void> {
  try {
    return await apiFetchWithToken<void>(`/races/${raceId}`, accessToken, {
      method: "DELETE",
    });
  } catch (err) {
    if (err instanceof ApiError) {
      throw new ApiError(err.status, `レース削除エラー (${err.status})`);
    }
    throw err;
  }
}

export async function getRouteGeometry(
  raceId: string,
  accessToken: string,
): Promise<RaceRouteGeometry> {
  try {
    return await apiFetchWithToken<RaceRouteGeometry>(
      `/races/${raceId}/route-geometry`,
      accessToken,
      { cache: "no-store" },
      RaceRouteGeometrySchema,
    );
  } catch (err) {
    if (err instanceof ApiError) {
      throw new ApiError(
        err.status,
        `ルートをロードできません (${err.status})`,
      );
    }
    throw err;
  }
}

export async function getCheckpoints(
  raceId: string,
): Promise<CheckpointWithItem[]> {
  try {
    return await apiFetch<CheckpointWithItem[]>(
      `/races/${raceId}/checkpoints`,
      { cache: "no-store" },
      checkpointWithItemListSchema,
    );
  } catch (err) {
    if (err instanceof ApiError) {
      throw new ApiError(
        err.status,
        `エイドをロードできません (${err.status})`,
      );
    }
    throw err;
  }
}
