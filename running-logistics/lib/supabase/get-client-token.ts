import { createClient } from "@/lib/supabase/client";

export class AuthRequiredError extends Error {
  constructor(
    message = "セッションの有効期限が切れました。再度ログインしてください。",
  ) {
    super(message);
    this.name = "AuthRequiredError";
  }
}

export async function getClientToken(): Promise<string> {
  const supabase = createClient();
  const {
    data: { session },
    error,
  } = await supabase.auth.getSession();

  if (error || !session?.access_token) {
    throw new AuthRequiredError();
  }

  return session.access_token;
}
