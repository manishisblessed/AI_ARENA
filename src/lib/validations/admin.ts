import { z } from "zod";

export const adminUsersQuerySchema = z.object({
  q: z.string().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export const patchAdminUserSchema = z.object({
  status: z.enum(["ACTIVE", "SUSPENDED"]).optional(),
  platformRole: z.enum(["USER", "ADMIN"]).optional(),
  plan: z.enum(["FREE", "PRO", "AGENCY"]).optional(),
});

export const apiLogsQuerySchema = z.object({
  path: z.string().optional(),
  userId: z.string().cuid().optional(),
  statusCode: z.coerce.number().int().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(50),
});

export const featureFlagSchema = z.object({
  key: z
    .string()
    .min(2)
    .max(64)
    .regex(/^[a-z][a-z0-9_]*$/),
  enabled: z.boolean(),
  description: z.string().max(500).optional(),
});

export const patchFeatureFlagSchema = z.object({
  enabled: z.boolean().optional(),
  description: z.string().max(500).optional(),
});

export const announcementSchema = z.object({
  title: z.string().min(1).max(120),
  message: z.string().min(1).max(5000),
  active: z.boolean().optional(),
});

export const patchAnnouncementSchema = z.object({
  title: z.string().min(1).max(120).optional(),
  message: z.string().min(1).max(5000).optional(),
  active: z.boolean().optional(),
});
