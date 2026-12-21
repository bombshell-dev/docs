import type { Handler } from "hono";
import { toMarkdownPath } from "./negotiate.ts";
import { docsOrigin } from "./origin.ts";
import { SITE } from "./config.ts";
import type { Upstream } from "./upstream.ts";

const SECURITY_HEADERS = {
	"Cross-Origin-Embedder-Policy": "require-corp",
	"Cross-Origin-Opener-Policy": "same-origin",
	"Cross-Origin-Resource-Policy": "cross-origin",
	"Referrer-Policy": "strict-origin-when-cross-origin",
} as const;

export function docsProxy(upstream: Upstream): Handler {
	return async (c) => {
		const url = new URL(c.req.url);
		const origin = docsOrigin(url.host);
		let response = await upstream(new URL(url.pathname, origin));

		// Starlight serves its 404 page at a fixed path with status 200;
		// re-serve it under the requested URL with the right status.
		const status = response.status;
		if (status === 404) {
			response = await upstream(new URL("/docs/404.html", origin));
		}

		const headers = new Headers(response.headers);
		for (const [name, value] of Object.entries(SECURITY_HEADERS)) {
			headers.set(name, value);
		}

		// Advertise the markdown twin to agents crawling the HTML variant.
		const markdownPath = toMarkdownPath(url.pathname);
		if (markdownPath && status === 200) {
			headers.set(
				"Link",
				`<${SITE}${markdownPath}>; rel="alternate"; type="text/markdown"`,
			);
		}

		// The docs assets Worker sends no validators, so a browser revalidating
		// a page after its short max-age (public/_headers) would download it in
		// full every time. Tag HTML with a hash of its body and answer a
		// matching revalidation with 304 Not Modified.
		if (status === 200 && headers.get("Content-Type")?.startsWith("text/html")) {
			const body = await response.arrayBuffer();
			const etag = await weakEtag(body);
			headers.set("ETag", etag);
			if (ifNoneMatch(c.req.header("If-None-Match"), etag)) {
				return new Response(null, { status: 304, headers });
			}
			return new Response(body, { status, statusText: response.statusText, headers });
		}

		return new Response(response.body, {
			status,
			statusText: status === 404 ? "Not Found" : response.statusText,
			headers,
		});
	};
}

async function weakEtag(body: ArrayBuffer): Promise<string> {
	const digest = new Uint8Array(await crypto.subtle.digest("SHA-1", body));
	const hex = Array.from(digest.subarray(0, 12), (b) => b.toString(16).padStart(2, "0"));
	return `W/"${hex.join("")}"`;
}

/** Weak comparison, per RFC 9110: the W/ prefix is ignored. */
function ifNoneMatch(header: string | undefined, etag: string): boolean {
	if (!header) return false;
	const opaque = (tag: string) => tag.trim().replace(/^W\//, "");
	return header.split(",").some((tag) => tag.trim() === "*" || opaque(tag) === opaque(etag));
}
