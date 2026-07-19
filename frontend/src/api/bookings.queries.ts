import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
	createBooking,
	deleteBooking,
	getBookings,
	getBookingsGroupedByUser,
	getUsageSummary,
	type CreateBookingInput,
} from "./bookings.api";
import { queryKeys } from "./query-keys";

export function useBookingsQuery() {
	return useQuery({
		queryKey: queryKeys.bookings,
		queryFn: getBookings,
	});
}

export function useUsageSummaryQuery(enabled = true) {
	return useQuery({
		queryKey: queryKeys.usageSummary,
		queryFn: getUsageSummary,
		enabled,
	});
}

export function useGroupedBookingsQuery(enabled = true) {
	return useQuery({
		queryKey: queryKeys.groupedBookings,
		queryFn: getBookingsGroupedByUser,
		enabled,
	});
}

export function useCreateBookingMutation() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (input: CreateBookingInput) => createBooking(input),

		onSuccess: async () => {
			await Promise.all([
				queryClient.invalidateQueries({
					queryKey: queryKeys.bookings,
				}),
				queryClient.invalidateQueries({
					queryKey: queryKeys.usageSummary,
				}),
				queryClient.invalidateQueries({
					queryKey: queryKeys.groupedBookings,
				}),
			]);
		},
	});
}

export function useDeleteBookingMutation() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (bookingId: string) => deleteBooking(bookingId),

		onSuccess: async () => {
			await Promise.all([
				queryClient.invalidateQueries({
					queryKey: queryKeys.bookings,
				}),
				queryClient.invalidateQueries({
					queryKey: queryKeys.usageSummary,
				}),
				queryClient.invalidateQueries({
					queryKey: queryKeys.groupedBookings,
				}),
			]);
		},
	});
}
