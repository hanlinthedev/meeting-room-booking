import type { NextFunction, Request, Response } from "express";

import { BookingRepository } from "../repositories/booking.repository.js";
import { BookingService } from "../services/booking.service.js";
import { AppError } from "../utils/app-error.js";
import { createBookingSchema } from "../utils/booking.schemas.js";

const bookingRepository = new BookingRepository();
const bookingService = new BookingService(bookingRepository);

function getCurrentUser(req: Request) {
	if (!req.currentUser) {
		throw new AppError(401, "Authentication is required.", "UNAUTHENTICATED");
	}

	return req.currentUser;
}

export async function getBookings(
	_req: Request,
	res: Response,
	next: NextFunction,
): Promise<void> {
	try {
		const bookings = await bookingService.getAllBookings();

		res.status(200).json({
			data: bookings,
		});
	} catch (error: unknown) {
		next(error);
	}
}

export async function createBooking(
	req: Request,
	res: Response,
	next: NextFunction,
): Promise<void> {
	try {
		const input = createBookingSchema.parse(req.body);

		const booking = await bookingService.createBooking(
			getCurrentUser(req),
			input,
		);

		res.status(201).json({
			data: booking,
		});
	} catch (error: unknown) {
		next(error);
	}
}

export async function deleteBooking(
	req: Request,
	res: Response,
	next: NextFunction,
): Promise<void> {
	try {
		await bookingService.deleteBooking(
			getCurrentUser(req),
			req.params.id as string,
		);

		res.status(204).send();
	} catch (error: unknown) {
		next(error);
	}
}

export async function getUsageSummary(
	req: Request,
	res: Response,
	next: NextFunction,
): Promise<void> {
	try {
		const summary = await bookingService.getUsageSummary(getCurrentUser(req));

		res.status(200).json({
			data: summary,
		});
	} catch (error: unknown) {
		next(error);
	}
}

export async function getBookingsGroupedByUser(
	req: Request,
	res: Response,
	next: NextFunction,
): Promise<void> {
	try {
		const groupedBookings = await bookingService.getBookingsGroupedByUser(
			getCurrentUser(req),
		);

		res.status(200).json({
			data: groupedBookings,
		});
	} catch (error: unknown) {
		next(error);
	}
}
