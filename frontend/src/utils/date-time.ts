export function formatDateTime(value: string): string {
	return new Intl.DateTimeFormat(undefined, {
		dateStyle: "medium",
		timeStyle: "short",
	}).format(new Date(value));
}

export function toIsoString(localDateTime: string): string {
	return new Date(localDateTime).toISOString();
}
