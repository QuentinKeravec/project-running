import {
  itemListSchema,
  type Item,
  CreateItemInput,
  createItemSchema,
  itemSchema,
} from "@/lib/schemas/item";
import {
  CheckpointItem,
  checkpointItemListSchema,
} from "@/lib/schemas/checkpoint";
import { ApiError, apiFetch, apiFetchWithToken } from "@/lib/api/client";
import { getClientToken } from "@/lib/supabase/get-client-token";

export async function fetchItems(): Promise<Item[]> {
  try {
    return await apiFetchWithToken<Item[]>(
      `/items/`,
      await getClientToken(),
      { cache: "no-store" },
      itemListSchema,
    );
  } catch (err) {
    if (err instanceof ApiError) {
      throw new ApiError(
        err.status,
        `アイテムを読み込めません (${err.status})`,
      );
    }
    throw err;
  }
}

export async function fetchCheckpointItems(
  checkpointId: string,
): Promise<CheckpointItem[]> {
  try {
    return await apiFetch<CheckpointItem[]>(
      `/checkpoints/${checkpointId}/items`,
      { cache: "no-store" },
      checkpointItemListSchema,
    );
  } catch (err) {
    if (err instanceof ApiError) {
      throw new ApiError(
        err.status,
        `アイテムを読み込めません (${err.status})`,
      );
    }
    throw err;
  }
}

export async function createItem(
  input: CreateItemInput,
  accessToken: string,
): Promise<Item> {
  const validInput = createItemSchema.parse(input);

  try {
    return await apiFetchWithToken<Item>(
      "/items/",
      accessToken,
      {
        method: "POST",
        body: JSON.stringify(validInput),
      },
      itemSchema,
    );
  } catch (err) {
    if (err instanceof ApiError) {
      throw new ApiError(err.status, `アイテム作成エラー (${err.status})`);
    }
    throw err;
  }
}
