// Expressive Code themes: black & white, with hierarchy carried by luminance
// instead of font weight. Names are brightest, keywords sit a step back,
// punctuation and comments recede. Brand hues are layered in at low chroma so
// they tint rather than shout. Values are derived from OKLCH (noted inline) so
// each role keeps the same lightness step across hues. Terminal ANSI colors
// keep the full brand palette so rendered terminal output still pops.
import { ExpressiveCodeTheme } from "@astrojs/starlight/expressive-code";

const palette = {
	dark: {
		bg: "#000000",
		bright: "#f8f8f8", // oklch(0.98 0 0)
		fg: "#dddee1", // oklch(0.90 0.005 270)
		keyword: "#a8abb1", // oklch(0.74 0.01 270)
		doc: "#ae77a2", // oklch(0.64 0.09 335), pink
		docTag: "#e490d2", // oklch(0.76 0.13 335), pink
		string: "#9bdda8", // oklch(0.84 0.10 150), green
		type: "#89dae3", // oklch(0.84 0.08 205), cyan
		constant: "#eacf83", // oklch(0.86 0.10 90), yellow
		punctuation: "#7e8086", // oklch(0.60 0.01 270)
		comment: "#787a80", // oklch(0.58 0.01 270)
		selection: "#97979b33",
	},
	light: {
		bg: "#ffffff",
		bright: "#0b0b0b", // oklch(0.15 0 0)
		fg: "#27292e", // oklch(0.28 0.01 270)
		keyword: "#616369", // oklch(0.50 0.01 270)
		doc: "#a14d92", // oklch(0.55 0.14 335), pink
		docTag: "#a21f8f", // oklch(0.50 0.20 335), pink
		string: "#137738", // oklch(0.50 0.13 150), green
		type: "#007187", // oklch(0.50 0.10 215), cyan
		constant: "#9d6300", // oklch(0.55 0.12 70), yellow
		punctuation: "#7e8086", // oklch(0.60 0.01 270)
		comment: "#787a80", // oklch(0.58 0.01 270)
		selection: "#97979b33",
	},
};

function makeTheme(name, type, c) {
	return new ExpressiveCodeTheme({
		name,
		type,
		colors: {
			"editor.background": c.bg,
			"editor.foreground": c.fg,
			"editor.selectionBackground": c.selection,
			"editorLineNumber.foreground": c.comment,
			"terminal.ansiBlack": "#0a0a0d",
			"terminal.ansiRed": "#ff3e47",
			"terminal.ansiGreen": "#07f53f",
			"terminal.ansiYellow": "#e8cf27",
			"terminal.ansiBlue": "#054bff",
			"terminal.ansiMagenta": "#ff00d2",
			"terminal.ansiCyan": "#00e5ff",
			"terminal.ansiWhite": "#ffffff",
		},
		tokenColors: [
			{
				scope: ["comment", "punctuation.definition.comment"],
				settings: { foreground: c.comment, fontStyle: "italic" },
			},
			{
				scope: [
					"comment.block.documentation",
					"comment.block.documentation variable",
					"comment.block.documentation entity.name.type",
					"comment.block.documentation punctuation",
					"comment.block.documentation punctuation.definition.comment",
				],
				settings: { foreground: c.doc, fontStyle: "italic" },
			},
			{
				scope: [
					"storage.type.class.jsdoc",
					"punctuation.definition.block.tag.jsdoc",
				],
				settings: { foreground: c.docTag, fontStyle: "italic" },
			},
			{
				scope: [
					"punctuation",
					"meta.brace",
					"punctuation.definition.tag",
					"keyword.operator",
				],
				settings: { foreground: c.punctuation },
			},
			{
				scope: [
					"keyword",
					"storage.type",
					"storage.modifier",
					"keyword.control",
					"punctuation.definition.keyword",
				],
				settings: { foreground: c.keyword },
			},
			{
				scope: [
					"string",
					"string.template",
					"punctuation.definition.string",
					"markup.inline.raw",
				],
				settings: { foreground: c.string },
			},
			{
				scope: [
					"entity.name.type",
					"entity.name.class",
					"support.type",
					"support.class",
					"entity.other.inherited-class",
					"entity.name.tag",
				],
				settings: { foreground: c.type },
			},
			{
				scope: [
					"constant.numeric",
					"constant.language",
					"constant.character",
					"constant.other",
				],
				settings: { foreground: c.constant },
			},
			{
				scope: [
					"entity.name.function",
					"support.function",
					"meta.function-call entity.name.function",
					"variable.function",
					"variable.other.constant",
					"entity.other.attribute-name",
					"support.type.property-name.json",
				],
				settings: { foreground: c.bright },
			},
			{
				scope: ["variable", "variable.parameter", "meta.object-literal.key"],
				settings: { foreground: c.fg },
			},
			{
				scope: [
					"string.regexp",
					"constant.character.escape",
					"punctuation.definition.template-expression",
				],
				settings: { foreground: c.fg },
			},
			{
				scope: ["invalid", "markup.deleted"],
				settings: { foreground: c.punctuation },
			},
			{ scope: ["markup.inserted"], settings: { foreground: c.string } },
			{ scope: ["markup.changed"], settings: { foreground: c.constant } },
			{
				scope: ["markup.heading", "entity.name.section"],
				settings: { foreground: c.bright },
			},
			{ scope: ["markup.bold"], settings: { fontStyle: "bold" } },
			{ scope: ["markup.italic"], settings: { fontStyle: "italic" } },
			{
				scope: ["markup.underline.link", "string.other.link"],
				settings: { foreground: c.fg, fontStyle: "underline" },
			},
		],
	});
}

export const ecThemes = [
	makeTheme("bombshell-dark", "dark", palette.dark),
	makeTheme("bombshell-light", "light", palette.light),
];
