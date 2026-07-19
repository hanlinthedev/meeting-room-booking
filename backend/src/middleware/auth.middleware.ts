import type { NextFunction, Request, Response } from "express";

import { UserRepository } from "../repositories/user.repository.js";
import { AppError } from "../utils/app-error.js";

const userRepository = new UserRepository();

export async function authenticateUser(
	req: Request,
	_res: Response,
	next: NextFunction,
): Promise<void> {
	try {
		const userId = req.header("X-User-Id");

		if (!userId) {
			throw new AppError(
				401,
				"X-User-Id header is required.",
				"UNAUTHENTICATED",
			);
		}

		const user = await userRepository.findById(userId);

		if (!user) {
			throw new AppError(
				401,
				"Selected user does not exist.",
				"UNAUTHENTICATED",
			);
		}

		req.currentUser = user;

		next();
	} catch (error: unknown) {
		next(error);
	}
}
