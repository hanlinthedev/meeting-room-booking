import { z } from "zod";

const roleSchema = z.enum(["ADMIN", "OWNER", "USER"]);

export const createUserSchema = z.object({
	name: z
		.string()
		.trim()
		.min(1, "User name is required.")
		.max(100, "User name must not exceed 100 characters."),
	role: roleSchema,
});

export const updateUserRoleSchema = z.object({
	role: roleSchema,
});
