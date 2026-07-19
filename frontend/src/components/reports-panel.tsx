import {
	Alert,
	Badge,
	Card,
	Heading,
	Spinner,
	Stack,
	Table,
	Text,
} from "@chakra-ui/react";

import {
	useGroupedBookingsQuery,
	useUsageSummaryQuery,
} from "../api/bookings.queries";
import { formatDateTime } from "../utils/date-time";
import { getApiErrorMessage } from "../utils/get-api-error";

export default function ReportsPanel() {
	const usageQuery = useUsageSummaryQuery();
	const groupedQuery = useGroupedBookingsQuery();

	if (usageQuery.isPending || groupedQuery.isPending) {
		return (
			<Stack align="center" py="10">
				<Spinner size="lg" />
			</Stack>
		);
	}

	if (usageQuery.isError || groupedQuery.isError) {
		const error = usageQuery.error ?? groupedQuery.error;

		return (
			<Alert.Root status="error">
				<Alert.Indicator />

				<Alert.Content>
					<Alert.Title>Could not load reports</Alert.Title>

					<Alert.Description>{getApiErrorMessage(error)}</Alert.Description>
				</Alert.Content>
			</Alert.Root>
		);
	}

	return (
		<Stack gap="8">
			<Card.Root>
				<Card.Header>
					<Heading size="md">Usage summary</Heading>
				</Card.Header>

				<Card.Body>
					<Table.Root>
						<Table.Header>
							<Table.Row>
								<Table.ColumnHeader>User</Table.ColumnHeader>

								<Table.ColumnHeader>Role</Table.ColumnHeader>

								<Table.ColumnHeader textAlign="end">
									Bookings
								</Table.ColumnHeader>
							</Table.Row>
						</Table.Header>

						<Table.Body>
							{usageQuery.data.map((item) => (
								<Table.Row key={item.userId}>
									<Table.Cell>{item.userName}</Table.Cell>

									<Table.Cell>
										<Badge>{item.role}</Badge>
									</Table.Cell>

									<Table.Cell textAlign="end">{item.totalBookings}</Table.Cell>
								</Table.Row>
							))}
						</Table.Body>
					</Table.Root>
				</Card.Body>
			</Card.Root>

			<Stack gap="4">
				<Heading size="md">Bookings grouped by user</Heading>

				{groupedQuery.data.map((group) => (
					<Card.Root key={group.userId}>
						<Card.Header>
							<Stack direction="row" align="center" gap="2">
								<Heading size="sm">{group.userName}</Heading>

								<Badge>{group.role}</Badge>
							</Stack>
						</Card.Header>

						<Card.Body>
							{group.bookings.length === 0 ? (
								<Text color="fg.muted">No bookings</Text>
							) : (
								<Stack gap="3">
									{group.bookings.map((booking) => (
										<Stack
											key={booking.id}
											direction={{
												base: "column",
												md: "row",
											}}
											justify="space-between"
											borderWidth="1px"
											borderRadius="md"
											p="3"
										>
											<Text>{formatDateTime(booking.startTime)}</Text>

											<Text color="fg.muted">
												to {formatDateTime(booking.endTime)}
											</Text>
										</Stack>
									))}
								</Stack>
							)}
						</Card.Body>
					</Card.Root>
				))}
			</Stack>
		</Stack>
	);
}
