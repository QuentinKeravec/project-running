"use server";

import { getServerToken } from "@/lib/supabase/get-server-token";
import { CreateItemInput } from "@/lib/schemas/item";
import { createItem } from "@/lib/api/items";

export async function createItemAction(payload: CreateItemInput) {
  try {
    const newItem = await createItem(payload, await getServerToken());
    return newItem;
  } catch (err) {
    console.error("createItemAction error", err);
    throw err;
  }
}
