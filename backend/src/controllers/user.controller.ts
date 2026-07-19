import type { NextFunction, Request, Response } from "express";

import { UserRepository } from "../repositories/user.repository.js";
import { UserService } from "../services/user.service.js";
import { AppError } from "../utils/app-error.js";
import {
	createUserSchema,
	updateUserRoleSchema,
} from "../utils/user.schemas.js";

const userRepository = new UserRepository();
const userService = new UserService(userRepository);

function getCurrentUser(req: Request) {
	if (!req.currentUser) {
		throw new AppError(401, "Authentication is required.", "UNAUTHENTICATED");
	}

	return req.currentUser;
}

export async function getUsers(
	req: Request,
	res: Response,
	next: NextFunction,
): Promise<void> {
	try {
		const users = await userService.getAllUsers(getCurrentUser(req));

		res.status(200).json({
			data: users,
		});
	} catch (error: unknown) {
		next(error);
	}
}

export async function createUser(
	req: Request,
	res: Response,
	next: NextFunction,
): Promise<void> {
	try {
		const input = createUserSchema.parse(req.body);

		const user = await userService.createUser(getCurrentUser(req), input);

		res.status(201).json({
			data: user,
		});
	} catch (error: unknown) {
		next(error);
	}
}

export async function updateUserRole(
	req: Request,
	res: Response,
	next: NextFunction,
): Promise<void> {
	try {
		const input = updateUserRoleSchema.parse(req.body);

		const user = await userService.changeUserRole(
			getCurrentUser(req),
			req.params.id as string,
			input.role,
		);

		res.status(200).json({
			data: user,
		});
	} catch (error: unknown) {
		next(error);
	}
}

export async function deleteUser(
	req: Request,
	res: Response,
	next: NextFunction,
): Promise<void> {
	try {
		await userService.deleteUser(getCurrentUser(req), req.params.id as string);

		res.status(204).send();
	} catch (error: unknown) {
		next(error);
	}
}

export async function getSelectableUsers(
	_req: Request,
	res: Response,
	next: NextFunction,
): Promise<void> {
	try {
		const users = await userService.getSelectableUsers();

		res.status(200).json({
			data: users,
		});
	} catch (error: unknown) {
		next(error);
	}
}
