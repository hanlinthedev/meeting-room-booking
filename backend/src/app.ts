import cors from "cors";
import express from "express";

import { errorMiddleware } from "./middleware/error.middleware.js";
import { bookingRouter } from "./routes/booking.routes.js";
import { userRouter } from "./routes/user.routes.js";

export const app = express();

app.use(
	cors({
		origin: process.env.FRONTEND_URL ?? "http://localhost:5173",
	}),
);

app.use(express.json());

app.get("/api/health", (_req, res) => {
	res.status(200).json({
		status: "ok",
	});
});

app.use("/api/users", userRouter);
app.use("/api/bookings", bookingRouter);

app.use(errorMiddleware);
