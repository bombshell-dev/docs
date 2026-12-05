import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { Resvg } from "@resvg/resvg-js";
import { topicOf } from "./topics.ts";

const W = 1200;
const H = 630;
const PAD = 72;

// Paths are relative to the project root, where `astro build` runs.
const asset = (path: string) => resolve("src/assets", path);

// Bundled so the images look the same on every machine and in CI.
const FONTS = ["Inter-Regular.ttf", "Inter-Bold.ttf", "DMMono-Regular.ttf"].map(
	(file) => asset(`fonts/${file}`),
);

const esc = (text: string) =>
	text
		.replaceAll("&", "&amp;")
		.replaceAll("<", "&lt;")
		.replaceAll(">", "&gt;")
		.replaceAll('"', "&quot;");

function svgImage(path: string, x: number, y: number, size: number) {
	// resvg can't parse display-p3 colors, which would hide the hex fallback.
	const source = readFileSync(asset(path), "utf8").replace(/stop-color:color\([^)]*\);?/g, "");
	const data = Buffer.from(source).toString("base64");
	return `<image href="data:image/svg+xml;base64,${data}" x="${x}" y="${y}" width="${size}" height="${size}"/>`;
}

/** Splits text into at most `maxLines` lines of about `maxChars` characters. */
function wrap(text: string, maxChars: number, maxLines: number) {
	const lines: string[] = [];
	for (const word of text.split(/\s+/)) {
		const last = lines.at(-1);
		if (last !== undefined && `${last} ${word}`.length <= maxChars) {
			lines[lines.length - 1] = `${last} ${word}`;
		} else {
			lines.push(word);
		}
	}
	if (lines.length > maxLines) {
		lines.length = maxLines;
		lines[maxLines - 1] += "…";
	}
	return lines;
}

/** Renders the social preview image of a docs page as a PNG. */
export function renderOgImage(page: { id: string; title: string; description?: string }) {
	const topic = topicOf(page.id);
	if (!topic) throw new Error(`No topic for docs page "${page.id}"`);

	// Starlight's accent values use the space-separated CSS syntax.
	const accent = `hsl(${topic.accent.dark.replaceAll(" ", ", ")})`;
	const section = page.id.split("/")[1];

	// Laid out from the bottom up, so short pages don't leave a gap above the bar.
	const title = wrap(page.title, 22, 2);
	const description = wrap(page.description ?? "", 58, 2);
	const descY = H - 84 - (description.length - 1) * 42;
	const titleY = (description.length ? descY - 70 : H - 84) - (title.length - 1) * 84;
	const topicY = titleY - 106;

	const svg = `<svg xmlns="http://www.w3.org/2000/svg" xml:space="preserve" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
	<defs>
		<pattern id="dots" width="32" height="32" patternUnits="userSpaceOnUse">
			<circle cx="16" cy="16" r="1.5" fill="#1d1e24"/>
		</pattern>
		<radialGradient id="glow" cx="1" cy="0" r="0.9">
			<stop offset="0" stop-color="${accent}" stop-opacity="0.22"/>
			<stop offset="1" stop-color="${accent}" stop-opacity="0"/>
		</radialGradient>
	</defs>
	<rect width="${W}" height="${H}" fill="#000"/>
	<rect width="${W}" height="${H}" fill="url(#dots)"/>
	<rect width="${W}" height="${H}" fill="url(#glow)"/>
	${svgImage("dark.svg", PAD - 12, 44, 64)}
	<text x="${PAD + 58}" y="87" font-family="Inter" font-weight="700" font-size="30" fill="#fff">bombshell <tspan fill="${accent}">docs</tspan></text>
	<text x="${W - PAD}" y="86" font-family="DM Mono" font-size="24" fill="#8a8c96" text-anchor="end">bomb.sh/docs</text>
	${svgImage(`topics/${topic.id}.svg`, PAD - 4, topicY - 40, 52)}
	<text x="${PAD + 64}" y="${topicY}" font-family="DM Mono" font-size="30" fill="${accent}">${esc(topic.label.toLowerCase())}${section ? `<tspan fill="#8a8c96"> / ${esc(section)}</tspan>` : ""}</text>
	${title.map((line, i) => `<text x="${PAD}" y="${titleY + i * 84}" font-family="Inter" font-weight="700" font-size="76" fill="#fff">${esc(line)}</text>`).join("\n\t")}
	${description.map((line, i) => `<text x="${PAD}" y="${descY + i * 42}" font-family="Inter" font-size="32" fill="#a3a5ae">${esc(line)}</text>`).join("\n\t")}
	<rect y="${H - 10}" width="${W}" height="10" fill="${accent}"/>
</svg>`;

	return new Resvg(svg, {
		fitTo: { mode: "width", value: W },
		font: { fontFiles: FONTS, loadSystemFonts: false, defaultFontFamily: "Inter" },
	})
		.render()
		.asPng();
}
