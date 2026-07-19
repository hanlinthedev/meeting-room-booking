import { create } from "zustand";
import { persist } from "zustand/middleware";

import type { User } from "../types";

type SessionState = {
	currentUser: User | null;
	setCurrentUser: (user: User) => void;
	clearCurrentUser: () => void;
};

export const useSessionStore = create<SessionState>()(
	persist(
		(set) => ({
			currentUser: null,

			setCurrentUser: (user) => {
				set({
					currentUser: user,
				});
			},

			clearCurrentUser: () => {
				set({
					currentUser: null,
				});
			},
		}),
		{
			name: "meeting-room-session",
		},
	),
);
