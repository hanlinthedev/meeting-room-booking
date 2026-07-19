import type { User } from "../../prisma/generated/client";

declare global {
	namespace Express {
		interface Request {
			currentUser?: User;
		}
	}
}

export {};
