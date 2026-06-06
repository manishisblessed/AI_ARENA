import { API_URL } from "@/config/env";
import { authStore } from "@/stores/auth.store";

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public code?: string,
    public upgradeRequired?: boolean
  ) {
    super(message);
    this.name = "ApiError";
  }
}

interface RequestOptions extends Omit<RequestInit, "body"> {
  body?: unknown;
  auth?: boolean;
}

export async function apiRequest<T>(
  path: string,
  options: RequestOptions = {}
): Promise<T> {
  const { body, auth = true, headers, ...rest } = options;

  const finalHeaders: Record<string, string> = {
    Accept: "application/json",
    ...(headers as Record<string, string> | undefined),
  };

  if (body !== undefined) {
    finalHeaders["Content-Type"] = "application/json";
  }

  if (auth) {
    const token = authStore.getState().token;
    if (token) {
      finalHeaders["Authorization"] = `Bearer ${token}`;
    }
  }

  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, {
      ...rest,
      headers: finalHeaders,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch (err) {
    throw new ApiError(
      `Network error reaching ${API_URL}. Check that EXPO_PUBLIC_API_URL points to a server reachable from your device.`,
      0,
      "NETWORK_ERROR"
    );
  }

  if (res.status === 401 && auth) {
    // Token expired or revoked — sign the user out so they hit the login screen.
    await authStore.getState().signOut();
  }

  const text = await res.text();
  const json = text
    ? (() => {
        try {
          return JSON.parse(text) as Record<string, unknown>;
        } catch {
          return null;
        }
      })()
    : null;

  if (!res.ok) {
    const error =
      (json?.error as string | undefined) ?? `Request failed (${res.status})`;
    throw new ApiError(
      error,
      res.status,
      json?.code as string | undefined,
      Boolean(json?.upgradeRequired)
    );
  }

  return (json ?? {}) as T;
}
