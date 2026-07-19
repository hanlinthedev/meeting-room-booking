import { Alert, Button, Field, Input, Stack } from "@chakra-ui/react";
import { useState } from "react";

import { useCreateBookingMutation } from "../api/bookings.queries";
import { toIsoString } from "../utils/date-time";
import { getApiErrorMessage } from "../utils/get-api-error";

export default function BookingForm() {
	const [startTime, setStartTime] = useState("");
	const [endTime, setEndTime] = useState("");

	const createBookingMutation = useCreateBookingMutation();

	function handleSubmit(event: React.FormEvent<HTMLFormElement>): void {
		event.preventDefault();

		if (!startTime || !endTime) {
			return;
		}

		createBookingMutation.mutate(
			{
				startTime: toIsoString(startTime),
				endTime: toIsoString(endTime),
			},
			{
				onSuccess: () => {
					setStartTime("");
					setEndTime("");
				},
			},
		);
	}

	return (
		<form onSubmit={handleSubmit}>
			<Stack gap="4">
				<Field.Root required>
					<Field.Label>Start time</Field.Label>

					<Input
						type="datetime-local"
						value={startTime}
						onChange={(event) => setStartTime(event.target.value)}
					/>
				</Field.Root>

				<Field.Root required>
					<Field.Label>End time</Field.Label>

					<Input
						type="datetime-local"
						value={endTime}
						onChange={(event) => setEndTime(event.target.value)}
					/>
				</Field.Root>

				{createBookingMutation.isError && (
					<Alert.Root status="error">
						<Alert.Indicator />

						<Alert.Content>
							<Alert.Title>Could not create booking</Alert.Title>

							<Alert.Description>
								{getApiErrorMessage(createBookingMutation.error)}
							</Alert.Description>
						</Alert.Content>
					</Alert.Root>
				)}

				<Button
					type="submit"
					loading={createBookingMutation.isPending}
					disabled={!startTime || !endTime}
				>
					Create booking
				</Button>
			</Stack>
		</form>
	);
}
