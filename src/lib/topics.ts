// Per-topic labels and accent colors, matching the bomb.sh project cards
export const TOPICS = {
	clack: { label: "Clack", accent: { dark: "184 100% 48%", light: "184 100% 30%" } },
	args: { label: "Args", accent: { dark: "52 100% 56%", light: "45 100% 33%" } },
	tab: { label: "Tab", accent: { dark: "142 100% 47%", light: "142 100% 28%" } },
	tty: { label: "TTY", accent: { dark: "300 100% 55%", light: "300 100% 38%" } },
	router: { label: "Router", accent: { dark: "357 100% 62%", light: "357 100% 46%" } },
};

export type TopicId = keyof typeof TOPICS;

/** Returns the topic a route id like `clack/guides/examples` belongs to. */
export function topicOf(routeId: string) {
	const id = routeId.split("/")[0];
	return id in TOPICS ? { id: id as TopicId, ...TOPICS[id as TopicId] } : undefined;
}
