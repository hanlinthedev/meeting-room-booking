import type { ApiResponse, Role, User } from "../types";
import { apiClient } from "./client";

export type CreateUserInput = {
	name: string;
	role: Role;
};

export async function getUsers(): Promise<User[]> {
	const response = await apiClient.get<ApiResponse<User[]>>("/users");

	return response.data.data;
}

export async function createUser(input: CreateUserInput): Promise<User> {
	const response = await apiClient.post<ApiResponse<User>>("/users", input);

	return response.data.data;
}

export async function updateUserRole(
	userId: string,
	role: Role,
): Promise<User> {
	const response = await apiClient.patch<ApiResponse<User>>(
		`/users/${userId}/role`,
		{ role },
	);

	return response.data.data;
}

export async function deleteUser(userId: string): Promise<void> {
	await apiClient.delete(`/users/${userId}`);
}

export async function getSelectableUsers(): Promise<User[]> {
	const response =
		await apiClient.get<ApiResponse<User[]>>("/users/selectable");

	return response.data.data;
}
