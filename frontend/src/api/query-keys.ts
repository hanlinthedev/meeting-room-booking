export const queryKeys = {
	selectableUsers: ["users", "selectable"] as const,
	users: ["users", "management"] as const,

	bookings: ["bookings"] as const,

	usageSummary: ["bookings", "reports", "usage-summary"] as const,

	groupedBookings: ["bookings", "reports", "grouped-by-user"] as const,
};
