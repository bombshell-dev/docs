const STEPS = 12;

/**
 * Animates an element's `--accent` (a registered <color>) from one color to
 * another along an OKLCH path. WAAPI interpolates colors in OKLab, so the
 * keyframes are pre-mixed in OKLCH at even steps. Without a fill, the
 * element's own `--accent` takes over when the animation ends.
 */
export function animateAccent(
	el: Element,
	from: string,
	to: string,
	options: KeyframeAnimationOptions = {},
) {
	if (from === to) return;
	const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
	const keyframes = Array.from({ length: STEPS + 1 }, (_, i) => ({
		"--accent": `color-mix(in oklch, ${from}, ${to} ${(i / STEPS) * 100}%)`,
	}));
	return el.animate(keyframes, {
		duration: reduce ? 0 : 450,
		easing: "cubic-bezier(0.23, 1, 0.32, 1)",
		...options,
	});
}
