import { Role, type User } from "../../prisma/generated/client.js";

import {
	BookingRepository,
	BookingsGroupedByUserItem,
	type BookingUsageSummaryItem,
	type BookingWithUser,
} from "../repositories/booking.repository.js";
import { AppError } from "../utils/app-error.js";

export type CreateBookingInput = {
	startTime: string;
	endTime: string;
};

export class BookingService {
	constructor(private readonly bookingRepository: BookingRepository) {}

	async getAllBookings(): Promise<BookingWithUser[]> {
		return this.bookingRepository.findAll();
	}

	async createBooking(
		currentUser: User,
		input: CreateBookingInput,
	): Promise<BookingWithUser> {
		const startTime = new Date(input.startTime);
		const endTime = new Date(input.endTime);

		if (startTime >= endTime) {
			throw new AppError(
				400,
				"startTime must be before endTime.",
				"INVALID_TIME_RANGE",
			);
		}

		const overlappingBooking =
			await this.bookingRepository.findOverlappingBooking(startTime, endTime);

		if (overlappingBooking) {
			throw new AppError(
				409,
				"The selected time overlaps with an existing booking.",
				"BOOKING_CONFLICT",
			);
		}

		return this.bookingRepository.create({
			userId: currentUser.id,
			startTime,
			endTime,
		});
	}

	async deleteBooking(currentUser: User, bookingId: string): Promise<void> {
		const booking = await this.bookingRepository.findById(bookingId);

		if (!booking) {
			throw new AppError(404, "Booking not found.", "BOOKING_NOT_FOUND");
		}

		const canDeleteAnyBooking =
			currentUser.role === Role.ADMIN || currentUser.role === Role.OWNER;

		const ownsBooking = booking.userId === currentUser.id;

		if (!canDeleteAnyBooking && !ownsBooking) {
			throw new AppError(
				403,
				"You can only delete your own bookings.",
				"FORBIDDEN",
			);
		}

		await this.bookingRepository.deleteById(bookingId);
	}

	async getUsageSummary(currentUser: User): Promise<BookingUsageSummaryItem[]> {
		this.ensureOwnerOrAdmin(currentUser);

		return this.bookingRepository.getUsageSummary();
	}

	async getBookingsGroupedByUser(
		currentUser: User,
	): Promise<BookingsGroupedByUserItem[]> {
		this.ensureOwnerOrAdmin(currentUser);

		return this.bookingRepository.findGroupedByUser();
	}

	private ensureOwnerOrAdmin(currentUser: User): void {
		if (currentUser.role !== Role.OWNER && currentUser.role !== Role.ADMIN) {
			throw new AppError(
				403,
				"Only owners and admins can view booking summaries.",
				"FORBIDDEN",
			);
		}
	}
}
