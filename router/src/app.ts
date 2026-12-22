import { Hono } from "hono/tiny";
import { projectRedirects } from "./redirects.ts";
import { markdownNegotiation } from "./markdown.ts";
import { docsProxy } from "./proxy.ts";
import { defaultUpstream, type Upstream } from "./upstream.ts";

export interface AppOptions {
	/** Fetches from the docs assets Worker. */
	upstream?: Upstream;
}

export function createApp(options: AppOptions = {}) {
	const upstream = options.upstream ?? defaultUpstream;

	const app = new Hono();
	for (const path of ["/docs", "/docs/*"]) {
		app.use(path, projectRedirects());
		app.use(path, markdownNegotiation(upstream));
		app.all(path, docsProxy(upstream));
	}
	// The Worker's only route is bomb.sh/docs*, so anything else is a path
	// like /docsfoo. Serve the docs 404 rather than fetching it from the zone,
	// which under global_fetch_strictly_public would route back here.
	app.all("*", docsProxy(upstream));
	return app;
}
