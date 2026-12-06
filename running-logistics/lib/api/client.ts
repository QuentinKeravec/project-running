import { createClient } from "@/lib/supabase/client";
import type { ZodType } from "zod";

export class AuthRequiredError extends Error {
  constructor(
    message = "セッションの有効期限が切れました。再度ログインしてください。",
  ) {
    super(message);
    this.name = "AuthRequiredError";
  }
}

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export async function getAccessToken(): Promise<string> {
  const supabase = createClient();

  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError || !userData.user) {
    throw new AuthRequiredError();
  }

  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session?.access_token) {
    throw new AuthRequiredError();
  }

  return session.access_token;
}

export async function apiFetchWithToken<T>(
  path: string,
  token: string,
  init: RequestInit = {},
  schema?: ZodType<T>,
): Promise<T> {
  const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}${path}`, {
    ...init,
    cache: init.cache ?? "no-store",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...init.headers,
    },
  });

  if (!response.ok) {
    const errorBody = await response.text().catch(() => "");
    throw new ApiError(
      response.status,
      errorBody || `API error (${response.status})`,
    );
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const json: unknown = await response.json();
  return schema ? schema.parse(json) : (json as T);
}

export async function apiFetch<T>(
  path: string,
  init: RequestInit = {},
  schema?: ZodType<T>,
): Promise<T> {
  const token = await getAccessToken();
  return apiFetchWithToken<T>(path, token, init, schema);
}
