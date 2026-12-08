import { checkpointListSchema, type Category } from "@/lib/schemas/category";
import { ApiError, apiFetch } from "@/lib/api/client";

export async function fetchCategories(raceId: string): Promise<Category[]> {
  try {
    return await apiFetch<Category[]>(
      `/races/${raceId}/checkpoints`,
      { cache: "no-store" },
      checkpointListSchema,
    );
  } catch (err) {
    if (err instanceof ApiError) {
      throw new ApiError(
        err.status,
        `エイドステーションを読み込めません (${err.status})`,
      );
    }
    throw err;
  }
}
