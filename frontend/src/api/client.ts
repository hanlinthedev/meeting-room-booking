import axios from "axios";

import { useSessionStore } from "../store/session.store";

export const apiClient = axios.create({
	baseURL: import.meta.env.VITE_API_URL ?? "http://localhost:4000/api",
	headers: {
		"Content-Type": "application/json",
	},
});

apiClient.interceptors.request.use((config) => {
	const currentUser = useSessionStore.getState().currentUser;

	if (currentUser) {
		config.headers["X-User-Id"] = currentUser.id;
	}

	return config;
});
