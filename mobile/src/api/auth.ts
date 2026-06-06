import { apiRequest } from "./client";
import type { AuthUser } from "@/stores/auth.store";

interface AuthResponse {
  token: string;
  user: AuthUser;
}

export function login(email: string, password: string) {
  return apiRequest<AuthResponse>("/api/mobile/auth/login", {
    method: "POST",
    body: { email, password },
    auth: false,
  });
}

export function register(name: string, email: string, password: string) {
  return apiRequest<AuthResponse>("/api/mobile/auth/register", {
    method: "POST",
    body: { name, email, password },
    auth: false,
  });
}

export function fetchMe() {
  return apiRequest<{ user: AuthUser }>("/api/mobile/auth/me", {
    method: "GET",
  });
}
