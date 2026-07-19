import {
	Alert,
	Badge,
	Button,
	Card,
	Field,
	Heading,
	Input,
	NativeSelect,
	Spinner,
	Stack,
	Table,
} from "@chakra-ui/react";
import { useState } from "react";

import {
	useCreateUserMutation,
	useDeleteUserMutation,
	useUpdateUserRoleMutation,
	useUsersQuery,
} from "../api/users.queries";
import { useSessionStore } from "../store/session.store";
import type { Role } from "../types";
import { getApiErrorMessage } from "../utils/get-api-error";

export default function UserManagementPanel() {
	const currentUser = useSessionStore((state) => state.currentUser);

	const [name, setName] = useState("");
	const [role, setRole] = useState<Role>("USER");

	const usersQuery = useUsersQuery();
	const createMutation = useCreateUserMutation();
	const updateRoleMutation = useUpdateUserRoleMutation();
	const deleteMutation = useDeleteUserMutation();

	function handleCreateUser(event: React.FormEvent<HTMLFormElement>): void {
		event.preventDefault();

		createMutation.mutate(
			{
				name,
				role,
			},
			{
				onSuccess: () => {
					setName("");
					setRole("USER");
				},
			},
		);
	}

	function handleRoleChange(userId: string, nextRole: Role): void {
		updateRoleMutation.mutate({
			userId,
			role: nextRole,
		});
	}

	function handleDelete(userId: string): void {
		const confirmed = window.confirm(
			"Delete this user and all their bookings?",
		);

		if (!confirmed) {
			return;
		}

		deleteMutation.mutate(userId);
	}

	if (usersQuery.isPending) {
		return (
			<Stack align="center" py="10">
				<Spinner size="lg" />
			</Stack>
		);
	}

	if (usersQuery.isError) {
		return (
			<Alert.Root status="error">
				<Alert.Indicator />

				<Alert.Content>
					<Alert.Title>Could not load users</Alert.Title>

					<Alert.Description>
						{getApiErrorMessage(usersQuery.error)}
					</Alert.Description>
				</Alert.Content>
			</Alert.Root>
		);
	}

	const mutationError =
		createMutation.error ?? updateRoleMutation.error ?? deleteMutation.error;

	return (
		<Stack gap="8">
			<Card.Root>
				<Card.Header>
					<Heading size="md">Create user</Heading>
				</Card.Header>

				<Card.Body>
					<form onSubmit={handleCreateUser}>
						<Stack
							direction={{
								base: "column",
								md: "row",
							}}
							gap="4"
							align="end"
						>
							<Field.Root required flex="1">
								<Field.Label>Name</Field.Label>

								<Input
									value={name}
									onChange={(event) => setName(event.target.value)}
								/>
							</Field.Root>

							<Field.Root required flex="1">
								<Field.Label>Role</Field.Label>

								<NativeSelect.Root>
									<NativeSelect.Field
										value={role}
										onChange={(event) => setRole(event.target.value as Role)}
									>
										<option value="USER">User</option>

										<option value="OWNER">Owner</option>

										<option value="ADMIN">Admin</option>
									</NativeSelect.Field>

									<NativeSelect.Indicator />
								</NativeSelect.Root>
							</Field.Root>

							<Button
								type="submit"
								loading={createMutation.isPending}
								disabled={!name.trim()}
							>
								Create user
							</Button>
						</Stack>
					</form>
				</Card.Body>
			</Card.Root>

			{mutationError && (
				<Alert.Root status="error">
					<Alert.Indicator />

					<Alert.Content>
						<Alert.Title>User operation failed</Alert.Title>

						<Alert.Description>
							{getApiErrorMessage(mutationError)}
						</Alert.Description>
					</Alert.Content>
				</Alert.Root>
			)}

			<Card.Root>
				<Card.Header>
					<Heading size="md">Users</Heading>
				</Card.Header>

				<Card.Body>
					<Table.Root>
						<Table.Header>
							<Table.Row>
								<Table.ColumnHeader>Name</Table.ColumnHeader>

								<Table.ColumnHeader>Current role</Table.ColumnHeader>

								<Table.ColumnHeader>Change role</Table.ColumnHeader>

								<Table.ColumnHeader textAlign="end">Actions</Table.ColumnHeader>
							</Table.Row>
						</Table.Header>

						<Table.Body>
							{usersQuery.data.map((user) => {
								const isCurrentUser = user.id === currentUser?.id;

								return (
									<Table.Row key={user.id}>
										<Table.Cell>{user.name}</Table.Cell>

										<Table.Cell>
											<Badge>{user.role}</Badge>
										</Table.Cell>

										<Table.Cell>
											<NativeSelect.Root
												size="sm"
												disabled={isCurrentUser || updateRoleMutation.isPending}
											>
												<NativeSelect.Field
													value={user.role}
													onChange={(event) =>
														handleRoleChange(
															user.id,
															event.target.value as Role,
														)
													}
												>
													<option value="USER">User</option>
													<option value="OWNER">Owner</option>
													<option value="ADMIN">Admin</option>
												</NativeSelect.Field>

												<NativeSelect.Indicator />
											</NativeSelect.Root>
										</Table.Cell>

										<Table.Cell textAlign="end">
											<Button
												size="sm"
												variant="outline"
												colorPalette="red"
												disabled={isCurrentUser || deleteMutation.isPending}
												onClick={() => handleDelete(user.id)}
											>
												Delete
											</Button>
										</Table.Cell>
									</Table.Row>
								);
							})}
						</Table.Body>
					</Table.Root>
				</Card.Body>
			</Card.Root>
		</Stack>
	);
}
