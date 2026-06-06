import { z } from "zod";

const emailField = z
  .string()
  .email()
  .transform((e) => e.trim().toLowerCase());

export const registerSchema = z.object({
  name: z.string().min(1).max(100),
  email: emailField,
  password: z.string().min(8).max(128),
});

export const loginSchema = z.object({
  email: emailField,
  password: z.string().min(1),
});

export const workspaceSchema = z.object({
  name: z.string().min(1).max(100),
});
