import { Router } from "express";

import {
	createUser,
	deleteUser,
	getSelectableUsers,
	getUsers,
	updateUserRole,
} from "../controllers/user.controller.js";
import { authenticateUser } from "../middleware/auth.middleware.js";

export const userRouter = Router();

userRouter.get("/selectable", getSelectableUsers);

userRouter.use(authenticateUser);

userRouter.get("/", getUsers);
userRouter.post("/", createUser);
userRouter.patch("/:id/role", updateUserRole);
userRouter.delete("/:id", deleteUser);
