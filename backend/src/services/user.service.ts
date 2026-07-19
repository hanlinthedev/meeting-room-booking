import { Role, type User } from "../../prisma/generated/client.js";

import {
	type CreateUserData,
	UserRepository,
	isPrismaRecordNotFoundError,
} from "../repositories/user.repository.js";
import { AppError } from "../utils/app-error.js";

export class UserService {
	constructor(private readonly userRepository: UserRepository) {}

	async getAllUsers(currentUser: User): Promise<User[]> {
		this.ensureAdmin(currentUser);

		return this.userRepository.findAll();
	}

	async createUser(currentUser: User, input: CreateUserData): Promise<User> {
		this.ensureAdmin(currentUser);

		const name = input.name.trim();

		if (!name) {
			throw new AppError(400, "User name is required.", "VALIDATION_ERROR");
		}

		return this.userRepository.create({
			name,
			role: input.role,
		});
	}

	async changeUserRole(
		currentUser: User,
		targetUserId: string,
		role: Role,
	): Promise<User> {
		this.ensureAdmin(currentUser);

		if (currentUser.id === targetUserId) {
			throw new AppError(
				400,
				"You cannot change your own role.",
				"INVALID_OPERATION",
			);
		}

		try {
			return await this.userRepository.updateRole(targetUserId, role);
		} catch (error: unknown) {
			if (isPrismaRecordNotFoundError(error)) {
				throw new AppError(404, "User not found.", "USER_NOT_FOUND");
			}

			throw error;
		}
	}

	async deleteUser(currentUser: User, targetUserId: string): Promise<void> {
		this.ensureAdmin(currentUser);

		if (currentUser.id === targetUserId) {
			throw new AppError(
				400,
				"You cannot delete your own account.",
				"INVALID_OPERATION",
			);
		}

		try {
			await this.userRepository.deleteById(targetUserId);
		} catch (error: unknown) {
			if (isPrismaRecordNotFoundError(error)) {
				throw new AppError(404, "User not found.", "USER_NOT_FOUND");
			}

			throw error;
		}
	}

	async getSelectableUsers(): Promise<User[]> {
		return this.userRepository.findSelectableUsers();
	}

	private ensureAdmin(currentUser: User): void {
		if (currentUser.role !== Role.ADMIN) {
			throw new AppError(403, "Only admins can manage users.", "FORBIDDEN");
		}
	}
}
