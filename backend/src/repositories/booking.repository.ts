import type { Booking, Prisma } from "../../prisma/generated/client.js";

import { prisma } from "../lib/prisma.js";

export type CreateBookingData = {
	userId: string;
	startTime: Date;
	endTime: Date;
};

export type BookingCountByUser = {
	userId: string;
	totalBookings: number;
};

export type BookingWithUser = Prisma.BookingGetPayload<{
	include: {
		user: {
			select: {
				id: true;
				name: true;
				role: true;
			};
		};
	};
}>;

export type BookingUsageSummaryItem = {
	userId: string;
	userName: string;
	role: string;
	totalBookings: number;
};

export type BookingsGroupedByUserItem = {
	userId: string;
	userName: string;
	role: string;
	bookings: BookingWithUser[];
};

export class BookingRepository {
	async findAll(): Promise<BookingWithUser[]> {
		return prisma.booking.findMany({
			include: {
				user: {
					select: {
						id: true,
						name: true,
						role: true,
					},
				},
			},
			orderBy: {
				startTime: "asc",
			},
		});
	}

	async findById(id: string): Promise<Booking | null> {
		return prisma.booking.findUnique({
			where: { id },
		});
	}

	async create(data: CreateBookingData): Promise<BookingWithUser> {
		return prisma.booking.create({
			data,
			include: {
				user: {
					select: {
						id: true,
						name: true,
						role: true,
					},
				},
			},
		});
	}

	async deleteById(id: string): Promise<Booking> {
		return prisma.booking.delete({
			where: { id },
		});
	}

	async findOverlappingBooking(
		startTime: Date,
		endTime: Date,
	): Promise<Booking | null> {
		return prisma.booking.findFirst({
			where: {
				startTime: {
					lt: endTime,
				},
				endTime: {
					gt: startTime,
				},
			},
		});
	}

	async getUsageSummary(): Promise<BookingUsageSummaryItem[]> {
		const users = await prisma.user.findMany({
			select: {
				id: true,
				name: true,
				role: true,
				_count: {
					select: {
						bookings: true,
					},
				},
			},
			orderBy: {
				name: "asc",
			},
		});

		return users.map((user) => ({
			userId: user.id,
			userName: user.name,
			role: user.role,
			totalBookings: user._count.bookings,
		}));
	}

	async findGroupedByUser(): Promise<BookingsGroupedByUserItem[]> {
		const users = await prisma.user.findMany({
			select: {
				id: true,
				name: true,
				role: true,
				bookings: {
					include: {
						user: {
							select: {
								id: true,
								name: true,
								role: true,
							},
						},
					},
					orderBy: {
						startTime: "asc",
					},
				},
			},
			orderBy: {
				name: "asc",
			},
		});

		return users.map((user) => ({
			userId: user.id,
			userName: user.name,
			role: user.role,
			bookings: user.bookings,
		}));
	}
}
