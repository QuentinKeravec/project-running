import { itemListSchema, type Item } from "@/lib/schemas/item";
import { ApiError, apiFetchWithToken } from "@/lib/api/client";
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
