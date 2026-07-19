import { Prisma, Role, type User } from "../../prisma/generated/client.js";

import { prisma } from "../lib/prisma.js";

export type CreateUserData = {
	name: string;
	role: Role;
};

export class UserRepository {
	async findAll(): Promise<User[]> {
		return prisma.user.findMany({
			orderBy: {
				createdAt: "asc",
			},
		});
	}

	async findById(id: string): Promise<User | null> {
		return prisma.user.findUnique({
			where: { id },
		});
	}

	async create(data: CreateUserData): Promise<User> {
		return prisma.user.create({
			data,
		});
	}

	async updateRole(id: string, role: Role): Promise<User> {
		return prisma.user.update({
			where: { id },
			data: { role },
		});
	}

	async deleteById(id: string): Promise<User> {
		return prisma.user.delete({
			where: { id },
		});
	}

	async existsById(id: string): Promise<boolean> {
		const count = await prisma.user.count({
			where: { id },
		});

		return count > 0;
	}

	async findSelectableUsers(): Promise<User[]> {
		return prisma.user.findMany({
			orderBy: {
				name: "asc",
			},
		});
	}
}

export function isPrismaRecordNotFoundError(
	error: unknown,
): error is Prisma.PrismaClientKnownRequestError {
	return (
		error instanceof Prisma.PrismaClientKnownRequestError &&
		error.code === "P2025"
	);
}
