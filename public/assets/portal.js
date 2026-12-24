// 첫 화면의 큰 배너: 아래 탭으로 서비스를 고르고, 가만히 두면 10초마다 넘어간다.
//   스크립트가 없으면 배너가 차례로 모두 보인다. 올려 두거나 글쇠로 들어와 있으면 멈추고,
//   움직임 줄이기를 켠 PC 에서는 저절로 넘기지 않는다.
(() => {
	const show = document.querySelector(".showcase");
	if (!show) return;
	const slides = [...show.querySelectorAll("[data-slide]")];
	const tabs = [...show.querySelectorAll("[data-tab]")];
	const still = matchMedia("(prefers-reduced-motion: reduce)");
	let at = 0, timer = 0, hover = false;

	const pick = (i) => {
		at = (i + slides.length) % slides.length;
		slides.forEach((s, n) => { s.classList.toggle("is-on", n === at); s.inert = n !== at; });
		tabs.forEach((t, n) => t.setAttribute("aria-pressed", String(n === at)));
		// 영상은 보이는 배너만 돌린다. 움직임 줄이기를 켠 PC 에서는 첫 그림에 멈춰 둔다
		slides.forEach((s, n) => {
			const v = s.querySelector("video");
			if (!v) return;
			if (n === at && !still.matches) v.play().catch(() => {});
			else v.pause();
		});
		plan();
	};
	const plan = () => {
		clearTimeout(timer);
		const run = !hover && !still.matches && !document.hidden && !show.contains(document.activeElement);
		show.classList.toggle("is-running", run);
		if (run) timer = setTimeout(() => pick(at + 1), 10000);
	};

	show.classList.add("is-ready");
	show.querySelector(".tabs").hidden = false;
	tabs.forEach((t, i) => t.addEventListener("click", () => pick(i)));
	show.addEventListener("pointerenter", () => { hover = true; plan(); });
	show.addEventListener("pointerleave", () => { hover = false; plan(); });
	show.addEventListener("focusin", plan);
	show.addEventListener("focusout", () => setTimeout(plan));
	document.addEventListener("visibilitychange", plan);
	still.addEventListener("change", plan);
	pick(0);
	requestAnimationFrame(() => requestAnimationFrame(() => show.classList.add("is-live")));
})();
