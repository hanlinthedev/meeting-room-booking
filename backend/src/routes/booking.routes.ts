import { Router } from "express";
import {
	createBooking,
	deleteBooking,
	getBookings,
	getBookingsGroupedByUser,
	getUsageSummary,
} from "../controllers/booking.controller.js";
import { authenticateUser } from "../middleware/auth.middleware.js";

export const bookingRouter = Router();

bookingRouter.use(authenticateUser);

bookingRouter.get("/", getBookings);
bookingRouter.post("/", createBooking);

bookingRouter.get("/reports/usage-summary", getUsageSummary);
bookingRouter.get("/reports/grouped-by-user", getBookingsGroupedByUser);

bookingRouter.delete("/:id", deleteBooking);
