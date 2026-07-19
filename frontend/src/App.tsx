import DashboardPage from "./pages/dashboard.page";
import UserSelectionPage from "./pages/user-selection.page";
import { useSessionStore } from "./store/session.store";

export default function App() {
	const currentUser = useSessionStore((state) => state.currentUser);

	if (!currentUser) {
		return <UserSelectionPage />;
	}

	return <DashboardPage />;
}
