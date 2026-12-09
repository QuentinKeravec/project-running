import { categoryListSchema, type Category } from "@/lib/schemas/category";
import { ApiError, apiFetchWithToken } from "@/lib/api/client";
import { getClientToken } from "@/lib/supabase/get-client-token";

export async function fetchCategories(): Promise<Category[]> {
  try {
    return await apiFetchWithToken<Category[]>(
      `/categories/`,
      await getClientToken(),
      { cache: "no-store" },
      categoryListSchema,
    );
  } catch (err) {
    if (err instanceof ApiError) {
      throw new ApiError(
        err.status,
        `カテゴリーを読み込めません (${err.status})`,
      );
    }
    throw err;
  }
}
