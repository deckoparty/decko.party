(() => {
	const video = document.querySelector("video[data-motion]");
	if (!video) return;

	const preference = matchMedia("(prefers-reduced-motion: reduce)");
	const surface = video.closest(".motion-view");
	const button = surface.querySelector("button");
	let automatic = false;
	surface.classList.add("motion-waiting");
	button.hidden = false;
	video.addEventListener("playing", () => {
		surface.classList.remove("motion-waiting");
		button.hidden = true;
	});
	// 마지막 동영상 프레임 대신 원본 해상도의 작업 화면으로 돌아간다.
	video.addEventListener("ended", () => {
		surface.classList.add("motion-waiting");
		button.hidden = false;
		if (document.activeElement === video) button.focus({ preventScroll: true });
	});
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
