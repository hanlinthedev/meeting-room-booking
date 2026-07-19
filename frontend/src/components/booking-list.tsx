import {
	Alert,
	Badge,
	Box,
	Button,
	Card,
	EmptyState,
	Spinner,
	Stack,
	Text,
} from "@chakra-ui/react";

import {
	useBookingsQuery,
	useDeleteBookingMutation,
} from "../api/bookings.queries";
import { useSessionStore } from "../store/session.store";
import type { Booking } from "../types";
import { formatDateTime } from "../utils/date-time";
import { getApiErrorMessage } from "../utils/get-api-error";

export default function BookingList() {
	const currentUser = useSessionStore((state) => state.currentUser);

	const bookingsQuery = useBookingsQuery();
	const deleteBookingMutation = useDeleteBookingMutation();

	function canDeleteBooking(booking: Booking): boolean {
		if (!currentUser) {
			return false;
		}

		return (
			currentUser.role === "ADMIN" ||
			currentUser.role === "OWNER" ||
			booking.userId === currentUser.id
		);
	}

	function handleDelete(bookingId: string): void {
		const confirmed = window.confirm("Delete this booking?");

		if (!confirmed) {
			return;
		}

		deleteBookingMutation.mutate(bookingId);
	}

	if (bookingsQuery.isPending) {
		return (
			<Box py="10" textAlign="center">
				<Spinner size="lg" />
			</Box>
		);
	}

	if (bookingsQuery.isError) {
		return (
			<Alert.Root status="error">
				<Alert.Indicator />

				<Alert.Content>
					<Alert.Title>Could not load bookings</Alert.Title>

					<Alert.Description>
						{getApiErrorMessage(bookingsQuery.error)}
					</Alert.Description>
				</Alert.Content>
			</Alert.Root>
		);
	}

	if (bookingsQuery.data.length === 0) {
		return (
			<EmptyState.Root>
				<EmptyState.Content>
					<EmptyState.Title>No bookings yet</EmptyState.Title>

					<EmptyState.Description>
						Create the first meeting-room booking.
					</EmptyState.Description>
				</EmptyState.Content>
			</EmptyState.Root>
		);
	}

	return (
		<Stack gap="4">
			{deleteBookingMutation.isError && (
				<Alert.Root status="error">
					<Alert.Indicator />

					<Alert.Content>
						<Alert.Title>Could not delete booking</Alert.Title>

						<Alert.Description>
							{getApiErrorMessage(deleteBookingMutation.error)}
						</Alert.Description>
					</Alert.Content>
				</Alert.Root>
			)}

			{bookingsQuery.data.map((booking) => (
				<Card.Root key={booking.id}>
					<Card.Body>
						<Stack
							direction={{
								base: "column",
								md: "row",
							}}
							justify="space-between"
							align={{
								base: "stretch",
								md: "center",
							}}
							gap="4"
						>
							<Stack gap="2">
								<Stack direction="row" align="center" gap="2">
									<Text fontWeight="semibold">{booking.user.name}</Text>

									<Badge>{booking.user.role}</Badge>
								</Stack>

								<Text>
									{formatDateTime(booking.startTime)}
									{" — "}
									{formatDateTime(booking.endTime)}
								</Text>
							</Stack>

							{canDeleteBooking(booking) && (
								<Button
									variant="outline"
									colorPalette="red"
									loading={
										deleteBookingMutation.isPending &&
										deleteBookingMutation.variables === booking.id
									}
									onClick={() => handleDelete(booking.id)}
								>
									Delete
								</Button>
							)}
						</Stack>
					</Card.Body>
				</Card.Root>
			))}
		</Stack>
	);
}
