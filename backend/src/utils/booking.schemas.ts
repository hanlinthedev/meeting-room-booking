import { z } from "zod";

export const createBookingSchema = z.object({
	startTime: z.string().datetime({
		offset: true,
		message: "startTime must be a valid ISO 8601 datetime.",
	}),

	endTime: z.string().datetime({
		offset: true,
		message: "endTime must be a valid ISO 8601 datetime.",
	}),
});
