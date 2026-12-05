import { createClient } from "@/lib/supabase/server";
import { AuthRequiredError } from "./get-client-token";

export async function getServerToken(): Promise<string> {
  const supabase = await createClient();
  const {
    data: { session },
    error,
  } = await supabase.auth.getSession();

  if (error || !session?.access_token) {
    throw new AuthRequiredError();
  }

  return session.access_token;
}
