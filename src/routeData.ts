import { defineRouteMiddleware } from "@astrojs/starlight/route-data";
import { topicOf } from "./lib/topics.ts";

/** Points each page's social preview at its generated image from src/pages/og/. */
export const onRequest = defineRouteMiddleware((context) => {
	const { id, head } = context.locals.starlightRoute;
	const path = topicOf(id) ? `og/${id}.png` : "og-docs.png";
	const image = new URL(`/docs/${path}`, context.site).href;
	head.push(
		{ tag: "meta", attrs: { property: "og:image", content: image } },
		{ tag: "meta", attrs: { name: "twitter:image", content: image } },
	);
});
