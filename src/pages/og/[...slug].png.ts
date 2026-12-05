import type { APIRoute, GetStaticPaths, InferGetStaticPropsType } from "astro";
import { getCollection } from "astro:content";
import { renderOgImage } from "../../lib/og.ts";
import { topicOf } from "../../lib/topics.ts";

// One image per topic page. The landing page and 404 keep public/og-docs.png.
export const getStaticPaths = (async () => {
	const docs = await getCollection("docs", (entry) => topicOf(entry.id) !== undefined);
	return docs.map((entry) => ({
		params: { slug: entry.id },
		props: { id: entry.id, title: entry.data.title, description: entry.data.description },
	}));
}) satisfies GetStaticPaths;

export const GET: APIRoute<InferGetStaticPropsType<typeof getStaticPaths>> = ({ props }) =>
	new Response(renderOgImage(props), { headers: { "Content-Type": "image/png" } });
