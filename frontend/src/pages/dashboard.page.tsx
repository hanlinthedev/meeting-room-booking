import {
	Badge,
	Box,
	Button,
	Card,
	Container,
	Grid,
	Heading,
	Stack,
	Text,
} from "@chakra-ui/react";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

import BookingForm from "../components/booking-form";
import BookingList from "../components/booking-list";
import ReportsPanel from "../components/reports-panel";
import UserManagementPanel from "../components/user-management-panel";
import { useSessionStore } from "../store/session.store";
import type { DashboardSection } from "../types/dashboard";

export default function DashboardPage() {
	const currentUser = useSessionStore((state) => state.currentUser);

	const clearCurrentUser = useSessionStore((state) => state.clearCurrentUser);

	const queryClient = useQueryClient();

	const [section, setSection] = useState<DashboardSection>("bookings");

	if (!currentUser) {
		return null;
	}

	const canViewReports =
		currentUser.role === "OWNER" || currentUser.role === "ADMIN";

	const canManageUsers = currentUser.role === "ADMIN";

	function handleSwitchUser(): void {
		queryClient.clear();
		clearCurrentUser();
	}

	return (
		<Box minH="100vh" bg="bg.subtle">
			<Box bg="bg" borderBottomWidth="1px">
				<Container maxW="7xl" py="5">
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
						<Stack gap="1">
							<Heading size="xl">Meeting Room Booking</Heading>

							<Stack direction="row" align="center" gap="2">
								<Text color="fg.muted">Signed in as {currentUser.name}</Text>

								<Badge>{currentUser.role}</Badge>
							</Stack>
						</Stack>

						<Button variant="outline" onClick={handleSwitchUser}>
							Switch user
						</Button>
					</Stack>
				</Container>
			</Box>

			<Container maxW="7xl" py="8">
				<Stack
					direction={{
						base: "column",
						md: "row",
					}}
					gap="3"
					mb="8"
				>
					<Button
						variant={section === "bookings" ? "solid" : "outline"}
						onClick={() => setSection("bookings")}
					>
						Bookings
					</Button>

					{canViewReports && (
						<Button
							variant={section === "reports" ? "solid" : "outline"}
							onClick={() => setSection("reports")}
						>
							Reports
						</Button>
					)}

					{canManageUsers && (
						<Button
							variant={section === "users" ? "solid" : "outline"}
							onClick={() => setSection("users")}
						>
							Users
						</Button>
					)}
				</Stack>

				{section === "bookings" && (
					<Grid
						templateColumns={{
							base: "1fr",
							lg: "360px 1fr",
						}}
						gap="8"
						alignItems="start"
					>
						<Card.Root>
							<Card.Header>
								<Heading size="md">Create booking</Heading>
							</Card.Header>

							<Card.Body>
								<BookingForm />
							</Card.Body>
						</Card.Root>

						<Stack gap="4">
							<Heading size="md">All bookings</Heading>

							<BookingList />
						</Stack>
					</Grid>
				)}

				{section === "reports" && canViewReports && <ReportsPanel />}

				{section === "users" && canManageUsers && <UserManagementPanel />}
			</Container>
		</Box>
	);
}
