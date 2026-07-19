import {
	Alert,
	Badge,
	Box,
	Button,
	Card,
	Container,
	Field,
	Heading,
	NativeSelect,
	Spinner,
	Stack,
	Text,
} from "@chakra-ui/react";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

import { useSelectableUsersQuery } from "../api/users.queries";
import { useSessionStore } from "../store/session.store";
import type { User } from "../types";
import { getApiErrorMessage } from "../utils/get-api-error";

export default function UserSelectionPage() {
	const [selectedUserId, setSelectedUserId] = useState("");
	const queryClient = useQueryClient();
	const setCurrentUser = useSessionStore((state) => state.setCurrentUser);

	const usersQuery = useSelectableUsersQuery();

	const selectedUser =
		usersQuery.data?.find((user) => user.id === selectedUserId) ?? null;

	function handleContinue(): void {
		if (!selectedUser) {
			return;
		}

		queryClient.clear();
		setCurrentUser(selectedUser);
	}

	if (usersQuery.isPending) {
		return (
			<Box minH="100vh" display="grid" placeItems="center">
				<Spinner size="xl" />
			</Box>
		);
	}

	if (usersQuery.isError) {
		return (
			<Container maxW="lg" py="16">
				<Alert.Root status="error">
					<Alert.Indicator />

					<Alert.Content>
						<Alert.Title>Could not load users</Alert.Title>

						<Alert.Description>
							{getApiErrorMessage(usersQuery.error)}
						</Alert.Description>
					</Alert.Content>
				</Alert.Root>
			</Container>
		);
	}

	return (
		<Box minH="100vh" display="grid" placeItems="center" bg="bg.subtle" px="4">
			<Container maxW="md">
				<Card.Root>
					<Card.Header>
						<Stack gap="2">
							<Heading size="xl">Meeting Room Booking</Heading>

							<Text color="fg.muted">Select a user to continue.</Text>
						</Stack>
					</Card.Header>

					<Card.Body>
						<Stack gap="5">
							<Field.Root>
								<Field.Label>User</Field.Label>

								<NativeSelect.Root>
									<NativeSelect.Field
										value={selectedUserId}
										onChange={(event) => setSelectedUserId(event.target.value)}
									>
										<option value="">Select a user</option>

										{usersQuery.data.map((user) => (
											<option key={user.id} value={user.id}>
												{user.name} — {user.role}
											</option>
										))}
									</NativeSelect.Field>

									<NativeSelect.Indicator />
								</NativeSelect.Root>
							</Field.Root>

							{selectedUser && <SelectedUserPreview user={selectedUser} />}

							<Button onClick={handleContinue} disabled={!selectedUser}>
								Continue
							</Button>
						</Stack>
					</Card.Body>
				</Card.Root>
			</Container>
		</Box>
	);
}

type SelectedUserPreviewProps = {
	user: User;
};

function SelectedUserPreview({ user }: SelectedUserPreviewProps) {
	return (
		<Box borderWidth="1px" borderRadius="md" p="4">
			<Stack gap="2">
				<Text fontWeight="semibold">{user.name}</Text>

				<Box>
					<Badge>{user.role}</Badge>
				</Box>
			</Stack>
		</Box>
	);
}
