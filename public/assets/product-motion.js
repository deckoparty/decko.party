(() => {
	const video = document.querySelector("video[data-motion]");
	if (!video) return;

	const preference = matchMedia("(prefers-reduced-motion: reduce)");
	const surface = video.closest(".motion-view");
	const button = surface.querySelector("button");
	let automatic = false;
	surface.classList.add("motion-waiting");
	button.hidden = false;
	video.addEventListener("loadeddata", () => {
		surface.classList.remove("motion-waiting");
		button.hidden = true;
	}, { once: true });
	button.addEventListener("click", () => {
		video.play().then(() => video.focus()).catch(() => {});
	});

	// In motion-reduced mode the poster stays still unless the viewer presses play.
	if (preference.matches) return;

	const observer = new IntersectionObserver(([entry]) => {
		if (entry.isIntersecting && !automatic) {
			automatic = true;
			video.play().catch(() => {});
		} else if (!entry.isIntersecting && !video.paused) {
			video.pause();
		}
	}, { threshold: 0.6 });
	observer.observe(surface);
	preference.addEventListener("change", () => {
		if (preference.matches) video.pause();
	});
})();
