import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import type { Role } from "../types";
import { queryKeys } from "./query-keys";
import {
	createUser,
	deleteUser,
	getSelectableUsers,
	getUsers,
	updateUserRole,
	type CreateUserInput,
} from "./users.api";

export function useUsersQuery() {
	return useQuery({
		queryKey: queryKeys.users,
		queryFn: getUsers,
	});
}

export function useCreateUserMutation() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (input: CreateUserInput) => createUser(input),

		onSuccess: async () => {
			await queryClient.invalidateQueries({
				queryKey: queryKeys.users,
			});
			await queryClient.invalidateQueries({
				queryKey: queryKeys.selectableUsers,
			});
		},
	});
}

export function useUpdateUserRoleMutation() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({ userId, role }: { userId: string; role: Role }) =>
			updateUserRole(userId, role),

		onSuccess: async () => {
			await Promise.all([
				queryClient.invalidateQueries({
					queryKey: queryKeys.users,
				}),
				queryClient.invalidateQueries({
					queryKey: queryKeys.usageSummary,
				}),
				queryClient.invalidateQueries({
					queryKey: queryKeys.groupedBookings,
				}),
				queryClient.invalidateQueries({
					queryKey: queryKeys.selectableUsers,
				}),
			]);
		},
	});
}

export function useDeleteUserMutation() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (userId: string) => deleteUser(userId),

		onSuccess: async () => {
			await Promise.all([
				queryClient.invalidateQueries({
					queryKey: queryKeys.users,
				}),
				queryClient.invalidateQueries({
					queryKey: queryKeys.bookings,
				}),
				queryClient.invalidateQueries({
					queryKey: queryKeys.usageSummary,
				}),
				queryClient.invalidateQueries({
					queryKey: queryKeys.groupedBookings,
				}),
				queryClient.invalidateQueries({
					queryKey: queryKeys.selectableUsers,
				}),
			]);
		},
	});
}

export function useSelectableUsersQuery() {
	return useQuery({
		queryKey: queryKeys.selectableUsers,
		queryFn: getSelectableUsers,
	});
}
