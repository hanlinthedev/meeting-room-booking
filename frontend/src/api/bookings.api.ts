import type {
	ApiResponse,
	Booking,
	BookingsGroupedByUser,
	UsageSummary,
} from "../types";
import { apiClient } from "./client";

export type CreateBookingInput = {
	startTime: string;
	endTime: string;
};

export async function getBookings(): Promise<Booking[]> {
	const response = await apiClient.get<ApiResponse<Booking[]>>("/bookings");

	return response.data.data;
}

export async function createBooking(
	input: CreateBookingInput,
): Promise<Booking> {
	const response = await apiClient.post<ApiResponse<Booking>>(
		"/bookings",
		input,
	);

	return response.data.data;
}

export async function deleteBooking(bookingId: string): Promise<void> {
	await apiClient.delete(`/bookings/${bookingId}`);
}

export async function getUsageSummary(): Promise<UsageSummary[]> {
	const response = await apiClient.get<ApiResponse<UsageSummary[]>>(
		"/bookings/reports/usage-summary",
	);

	return response.data.data;
}

export async function getBookingsGroupedByUser(): Promise<
	BookingsGroupedByUser[]
> {
	const response = await apiClient.get<ApiResponse<BookingsGroupedByUser[]>>(
		"/bookings/reports/grouped-by-user",
	);

	return response.data.data;
}
