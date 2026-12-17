// 12월 한 달만 화면에 눈이 은은하게 내린다 (2026.12.03 · 사용자). 앱 처음 화면의 눈(decko 저장소 src/components/Snow.tsx)과 같은 결이다.
//   홈은 첫 화면 뒤에만, 안내 페이지는 기존처럼 화면에 작은 눈송이를 그린다.
//   달은 보는 사람 PC 의 날짜로 정한다(1일 ~ 31일). 움직임 줄이기를 켠 PC 에서는 내리지 않는다. 탭을 숨기면 쉰다.
(() => {
	if (new Date().getMonth() !== 11) return;
	const motion = matchMedia("(prefers-reduced-motion: reduce)");
	if (motion.matches) return;
	const hero = document.querySelector(".decko-home .hero");

	const cv = document.createElement("canvas");
	cv.className = "snow";
	cv.setAttribute("aria-hidden", "true");
	const ctx = cv.getContext("2d");
	if (!ctx) return;

	const BANDS = [0.3, 0.4, 0.5, 0.58];
	let w = 0, h = 0, raf = 0, last = performance.now(), inView = true;
	const flakes = [];
	const make = (top) => ({
		x: Math.random() * w,
		y: top ? -10 : Math.random() * h,
		r: 0.8 + Math.random() * 1.8,
		vy: 12 + Math.random() * 22,
		sway: 6 + Math.random() * 14,
		phase: Math.random() * Math.PI * 2,
		a: BANDS[Math.floor(Math.random() * BANDS.length)],
	});
	const fit = () => {
		const dpr = Math.min(devicePixelRatio || 1, 2);
		w = hero?.clientWidth ?? innerWidth;
		h = hero?.clientHeight ?? innerHeight;
		cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
		ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
		// 넓이에 맞춰 수를 정한다. 큰 화면에서도 성기게
		const n = Math.min(90, Math.round((w * h) / 22000));
		while (flakes.length < n) flakes.push(make(false));
		flakes.length = n;
	};
	const tick = (now) => {
		raf = 0;
		if (document.hidden || !inView || motion.matches) return;
		const dt = (now - last) / 1000;
		// 천천히 내리는 눈은 초당 서른 장이면 충분하다
		if (dt < 0.032) { raf = requestAnimationFrame(tick); return; }
		last = now;
		const step = Math.min(0.05, dt);
		for (const f of flakes) {
			f.y += f.vy * step;
			f.phase += step * 0.8;
			if (f.y > h + 10) Object.assign(f, make(true));
		}
		ctx.clearRect(0, 0, w, h);
		ctx.fillStyle = "#fff";
		// 같은 밝기끼리 모아 한 번에 칠한다
		for (const a of BANDS) {
			ctx.globalAlpha = a;
			ctx.beginPath();
			for (const f of flakes) {
				if (f.a !== a) continue;
				const x = f.x + Math.sin(f.phase) * f.sway;
				ctx.moveTo(x + f.r, f.y);
				ctx.arc(x, f.y, f.r, 0, Math.PI * 2);
			}
			ctx.fill();
		}
		ctx.globalAlpha = 1;
		raf = requestAnimationFrame(tick);
	};
	const wake = () => {
		if (!document.hidden && inView && !motion.matches && !raf) {
			last = performance.now(); raf = requestAnimationFrame(tick);
		}
	};

	const start = () => {
		(hero ?? document.body).append(cv);
		fit();
		if (hero) {
			new ResizeObserver(fit).observe(hero);
			new IntersectionObserver(([entry]) => {
				inView = entry.isIntersecting;
				if (inView) wake();
			}).observe(hero);
		} else addEventListener("resize", fit, { passive: true });
		document.addEventListener("visibilitychange", wake);
		motion.addEventListener("change", () => {
			if (motion.matches) ctx.clearRect(0, 0, w, h);
			else wake();
		});
		wake();
	};
	if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
	else start();
})();
