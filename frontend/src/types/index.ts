export type Role = "ADMIN" | "OWNER" | "USER";

export type User = {
	id: string;
	name: string;
	role: Role;
	createdAt: string;
	updatedAt: string;
};

export type BookingUser = Pick<User, "id" | "name" | "role">;

export type Booking = {
	id: string;
	userId: string;
	startTime: string;
	endTime: string;
	createdAt: string;
	updatedAt: string;
	user: BookingUser;
};

export type UsageSummary = {
	userId: string;
	userName: string;
	role: Role;
	totalBookings: number;
};

export type BookingsGroupedByUser = {
	userId: string;
	userName: string;
	role: Role;
	bookings: Booking[];
};

export type ApiResponse<T> = {
	data: T;
};

export type ApiErrorResponse = {
	error: {
		code: string;
		message: string;
		details?: Array<{
			field: string;
			message: string;
		}>;
	};
};
