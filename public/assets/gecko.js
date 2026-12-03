// 덱코: Decko 앱 아이콘의 산호빛 도마뱀.
//   앱 제목 줄의 마스코트(decko 저장소 src/components/Mascot.tsx)와 같은 그림 조각을 쓴다.
//   눈 · 꼬리 · 몸을 따로 움직이려고 png 가 아니라 SVG 조각으로 둔다.
//
// 하는 일
//   눈은 마우스(손가락)를 따라가고 몸이 그쪽으로 살짝 기운다. 2.5~6초마다 깜빡인다.
//   올리면 한 번 뛰고 꼬리를 흔든다. 누르면 움찔하며 눈웃음과 하트. 다섯 번 넘게 빨리 누르면 어지러워 돈다.
//   그 위에서 마우스를 이리저리 문지르면 쓰다듬는 것으로 알고 볼이 붉어진다.
//   내려받기 단추에 올리면 들떠서 그쪽을 보고, 누르면 펄쩍 뛴다.
//   한동안 아무것도 안 하면 잠들고(Zzz), 다시 움직이면 화들짝 깬다. 가끔 혀를 날름 내민다.
//   동작 줄이기 설정이면 뛰기 · 하트 · 돌기 같은 큰 움직임은 하지 않는다.
(() => {
	const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
	const EYE = "#391b10";
	const SLEEP_AFTER = 18000; // 2026.12.03 : 처음 온 사람이 글을 읽는 동안 잠들지 않게 넉넉히 둔다

	// 12월에는 머리(두 눈 언덕) 위에 눈이 조금 쌓인다 (2026.12.03 · 사용자). snow.js 의 눈과 같은 달, 보는 사람 PC 의 날짜로
	const SNOW = new Date().getMonth() === 11;
	const svg = `
<svg class="g-svg" viewBox="2 14 96 74" aria-hidden="true">
	<g class="g-lean"><g class="g-squash">
		<g class="g-tail"><path d="M83 74C89 75 93 71 95 66.5" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/></g>
		<g class="g-body" fill="currentColor">
			<ellipse cx="19" cy="76.5" rx="8" ry="4.5"/><circle cx="11.5" cy="78" r="4.3"/><circle cx="18.5" cy="82" r="4"/><circle cx="25.5" cy="80" r="3.9"/>
			<ellipse cx="76" cy="77" rx="8" ry="4.5"/><circle cx="68.5" cy="80" r="3.9"/><circle cx="75.5" cy="82" r="4"/><circle cx="82.5" cy="78.5" r="4.2"/>
			<path d="M50 26C55 26 58 25 60 23C66 17 79 17 83 27L85 33C90 40 93 47 93 55C93 64 89 71 85 74C78 79 62 80 50 80C38 80 22 79 15 74C11 71 7 64 7 55C7 47 10 40 15 33L17 27C21 17 34 17 40 23C42 25 45 26 50 26Z"/>
		</g>
		${SNOW ? `<g class="g-snow" fill="#fff"><path d="M59.4 23.2C65 15.2 79.6 14.6 84.2 27.2C82.6 25.6 80.9 26.4 79.6 24.8C77.8 26.6 75.4 24.4 73.6 25.6C71.6 24.2 69.4 26 67.4 24.4C65.4 25.6 63.4 23.6 61.6 24.6C60.8 23.8 60 24 59.4 23.2Z"/><path d="M40.6 23.2C35 15.2 20.4 14.6 15.8 27.2C17.4 25.6 19.1 26.4 20.4 24.8C22.2 26.6 24.6 24.4 26.4 25.6C28.4 24.2 30.6 26 32.6 24.4C34.6 25.6 36.6 23.6 38.4 24.6C39.2 23.8 40 24 40.6 23.2Z"/></g>` : ""}
		<g class="g-blush" fill="#ffb4a3"><ellipse cx="21" cy="61" rx="6" ry="3.2"/><ellipse cx="79" cy="61" rx="6" ry="3.2"/></g>
		<g class="g-look">
			<g class="g-eyes" fill="${EYE}">
				<g class="g-eye"><rect x="27.5" y="40" width="8.4" height="16" rx="4.2"/><circle class="g-shine" cx="33.4" cy="43.6" r="1.5" fill="#fff"/></g>
				<g class="g-eye"><rect x="62.5" y="40" width="8.4" height="16" rx="4.2"/><circle class="g-shine" cx="68.4" cy="43.6" r="1.5" fill="#fff"/></g>
			</g>
			<g class="g-happy" fill="none" stroke="${EYE}" stroke-width="4" stroke-linecap="round"><path d="M27 51Q31.7 42 36.4 51"/><path d="M62 51Q66.7 42 71.4 51"/></g>
			<g class="g-sleep" fill="none" stroke="${EYE}" stroke-width="3.6" stroke-linecap="round"><path d="M27 48Q31.7 53.5 36.4 48"/><path d="M62 48Q66.7 53.5 71.4 48"/></g>
			<g class="g-dizzy" fill="none" stroke="${EYE}" stroke-width="3.4" stroke-linecap="round"><path d="M28 44L35.4 52M35.4 44L28 52"/><path d="M63 44L70.4 52M70.4 44L63 52"/></g>
			<path class="g-tongue" d="M46.2 60.5C46.2 67.5 53.8 67.5 53.8 60.5Z" fill="#ff7d8e"/>
		</g>
	</g></g>
</svg>`;

	const heart = `<svg viewBox="0 0 24 22" aria-hidden="true"><path d="M12 21.4 10.3 19.8C4.2 14.3 0 10.6 0 6.1 0 2.6 2.7 0 6.1 0 8.1 0 10 1 12 3.3 14 1 15.9 0 17.9 0 21.3 0 24 2.6 24 6.1c0 4.5-4.2 8.2-10.3 13.7Z" fill="currentColor"/></svg>`;

	const pointer = { x: 0, y: 0, away: true };
	let lastMove = performance.now();
	let asleep = false;
	const all = [];

	class Gecko {
		constructor(el) {
			this.el = el;
			this.kind = el.dataset.gecko;
			el.insertAdjacentHTML("afterbegin", svg);
			this.svg = el.querySelector(".g-svg");
			this.lean = el.querySelector(".g-lean");
			this.squash = el.querySelector(".g-squash");
			this.look = el.querySelector(".g-look");
			this.visible = true;
			this.moods = {};
			this.clicks = [];
			this.rub = [];
			if (this.kind === "hero") {
				el.insertAdjacentHTML("beforeend", `<span class="g-bubble" aria-hidden="true"></span><span class="g-zzz" aria-hidden="true"><i>z</i><i>z</i><i>Z</i></span>`);
				this.bubbleEl = el.querySelector(".g-bubble");
			}
			new IntersectionObserver(([e]) => { this.visible = e.isIntersecting; }).observe(el);

			el.addEventListener("pointerenter", () => this.set("hover", true));
			el.addEventListener("pointerleave", () => { this.set("hover", false); this.rub = []; });
			el.addEventListener("pointermove", (e) => this.rubbed(e));
			el.addEventListener("click", (e) => { if (this.kind !== "mini") e.preventDefault(); this.poke(); });
			this.blinkLoop();
			this.blepLoop();
		}

		// 기분(hover · happy · blink · sleep …)은 뿌리 요소의 클래스 하나로 둔다. 그림은 CSS 가 바꾼다
		set(mood, on) { this.moods[mood] = on; this.el.classList.toggle("is-" + mood, on); }
		flash(mood, ms) {
			this.set(mood, true);
			clearTimeout(this.moods[mood + "T"]);
			this.moods[mood + "T"] = setTimeout(() => this.set(mood, false), ms);
		}

		draw() {
			if (!this.visible) return;
			let ex = 0, ey = 0, tilt = 0;
			if (!pointer.away && !asleep) {
				const r = this.svg.getBoundingClientRect();
				const dx = pointer.x - (r.left + r.width / 2), dy = pointer.y - (r.top + r.height * 0.45);
				const d = Math.hypot(dx, dy) || 1;
				// 코앞에 있으면 덜 굴린다. 멀리 있는 것을 볼 때만 눈이 끝까지 간다
				const k = Math.min(1, d / (r.width * 0.9));
				ex = (dx / d) * 6 * k;
				ey = (dy / d) * 5 * k;
				tilt = Math.max(-1, Math.min(1, dx / 600)) * (this.kind === "hero" ? 9 : 6);
			}
			this.look.style.transform = `translate(${ex.toFixed(2)}px, ${ey.toFixed(2)}px)`;
			this.lean.style.transform = `rotate(${tilt.toFixed(2)}deg)`;
		}

		blinkLoop() {
			const next = () => setTimeout(() => {
				if (!asleep) {
					this.flash("blink", 120);
					// 가끔은 두 번 깜빡인다
					if (Math.random() < 0.25) setTimeout(() => this.flash("blink", 110), 260);
				}
				next();
			}, 2500 + Math.random() * 3500);
			next();
		}

		blepLoop() {
			if (still) return;
			const next = () => setTimeout(() => {
				if (!asleep && !this.moods.happy && this.visible) this.flash("blep", 650);
				next();
			}, 9000 + Math.random() * 12000);
			next();
		}

		bounce(frames, ms) {
			if (still) return;
			this.squash.animate(frames, { duration: ms, easing: "cubic-bezier(.3,1.5,.5,1)" });
		}
		hop(height = 14, ms = 520) {
			if (still) return;
			this.svg.animate(
				[{ transform: "translateY(0)" }, { transform: `translateY(-${height}%)`, offset: 0.4 }, { transform: "translateY(1.5%)", offset: 0.75 }, { transform: "translateY(0)" }],
				{ duration: ms, easing: "ease-out" },
			);
		}

		say(text, ms = 2600) {
			if (!this.bubbleEl) return;
			this.bubbleEl.textContent = text;
			this.el.classList.add("is-talking");
			clearTimeout(this.sayT);
			this.sayT = setTimeout(() => this.el.classList.remove("is-talking"), ms);
		}

		hearts(n = 3) {
			if (still || this.kind === "mini") return;
			const r = this.el.getBoundingClientRect();
			for (let i = 0; i < n; i++) {
				const h = document.createElement("span");
				h.className = "g-heart";
				h.innerHTML = heart;
				const size = r.width * (0.1 + Math.random() * 0.07);
				h.style.cssText = `left:${r.width * (0.3 + Math.random() * 0.4)}px;top:${r.height * 0.15}px;width:${size}px`;
				this.el.append(h);
				const drift = (Math.random() - 0.5) * r.width * 0.6;
				h.animate(
					[
						{ transform: "translate(-50%, 0) scale(.3)", opacity: 0 },
						{ transform: `translate(calc(-50% + ${drift * 0.4}px), -${r.height * 0.35}px) scale(1)`, opacity: 1, offset: 0.25 },
						{ transform: `translate(calc(-50% + ${drift}px), -${r.height * 0.9}px) scale(.8)`, opacity: 0 },
					],
					{ duration: 1100 + Math.random() * 500, delay: i * 90, easing: "cubic-bezier(.2,.7,.4,1)", fill: "backwards" },
				).onfinish = () => h.remove();
			}
		}

		poke() {
			if (asleep) { wake(); return; }
			const now = performance.now();
			this.clicks = this.clicks.filter((t) => now - t < 1600).concat(now);
			if (this.clicks.length >= 5 && !still) {
				this.clicks = [];
				this.flash("dizzy", 1700);
				this.svg.animate([{ transform: "rotate(0)" }, { transform: "rotate(360deg)" }], { duration: 650, easing: "cubic-bezier(.5,0,.3,1)" });
				this.say("어지러워요");
				return;
			}
			this.flash("happy", 750);
			this.bounce([{ transform: "scale(1, 1)" }, { transform: "scale(1.14, .84)" }, { transform: "scale(.94, 1.1)" }, { transform: "scale(1, 1)" }], 420);
			this.hearts(this.kind === "peek" ? 2 : 3);
		}

		// 쓰다듬기: 1.2초 안에 그 위에서 마우스가 그림 너비의 세 배 넘게 오가면
		rubbed(e) {
			if (e.pointerType !== "mouse" || asleep) return;
			const now = performance.now();
			this.rub = this.rub.filter((p) => now - p.t < 1200);
			const prev = this.rub[this.rub.length - 1];
			this.rub.push({ t: now, x: e.clientX, y: e.clientY, d: prev ? Math.hypot(e.clientX - prev.x, e.clientY - prev.y) : 0 });
			const sum = this.rub.reduce((s, p) => s + p.d, 0);
			if (sum > this.el.getBoundingClientRect().width * 3 && !this.moods.blush) {
				this.rub = [];
				this.flash("blush", 1800);
				this.flash("happy", 1800);
				this.hearts(2);
				this.say("간지러워요");
			}
		}
	}

	function sleep() {
		asleep = true;
		for (const g of all) { g.set("sleep", true); g.set("hover", false); g.draw(); }
	}
	function wake() {
		asleep = false;
		for (const g of all) {
			g.set("sleep", false);
			if (g.visible) g.hop(10, 420);
		}
		all.find((g) => g.kind === "hero")?.say("앗, 깜빡 졸았어요", 2000);
	}

	let raf = 0;
	const drawAll = () => { raf = 0; for (const g of all) g.draw(); };
	const queue = () => { if (!raf) raf = requestAnimationFrame(drawAll); };

	function track(e) {
		pointer.x = e.clientX; pointer.y = e.clientY; pointer.away = false;
		lastMove = performance.now();
		if (asleep) wake();
		queue();
	}

	function start() {
		document.querySelectorAll("[data-gecko]").forEach((el) => all.push(new Gecko(el)));
		addEventListener("pointermove", track, { passive: true });
		addEventListener("pointerdown", track, { passive: true });
		addEventListener("scroll", () => { lastMove = performance.now(); queue(); }, { passive: true });
		addEventListener("keydown", () => { lastMove = performance.now(); if (asleep) wake(); });
		document.addEventListener("mouseout", (e) => { if (!e.relatedTarget) { pointer.away = true; queue(); } });

		setInterval(() => {
			if (!asleep && !document.hidden && performance.now() - lastMove > SLEEP_AFTER) sleep();
		}, 1000);

		// 내려받기 단추에 들뜨고, 누르면 펄쩍
		const hero = all.find((g) => g.kind === "hero");
		document.querySelectorAll("[data-download]").forEach((a) => {
			a.addEventListener("pointerenter", () => {
				for (const g of all) g.set("excited", true);
				if (hero && !asleep) hero.say("저를 데려가세요!", 1800);
			});
			a.addEventListener("pointerleave", () => { for (const g of all) g.set("excited", false); });
			a.addEventListener("click", () => {
				for (const g of all) { g.flash("happy", 1400); g.hop(24, 640); g.hearts(4); }
				hero?.say("설치하면 바로 만나요", 3200);
			});
		});

		// 시작하기 카드가 화면에 들어오면 카드 윗변 너머로 고개를 내민다
		document.querySelectorAll(".peek").forEach((p) => {
			new IntersectionObserver(([e]) => p.classList.toggle("is-up", e.isIntersecting), { rootMargin: "0px 0px -25% 0px" }).observe(p.parentElement);
		});

		// 처음 온 사람에게 한 번 인사한다
		if (hero) setTimeout(() => { if (hero.visible && !asleep) { hero.say("안녕하세요, 덱코예요", 2800); hero.hop(10, 460); } }, 900);
		queue();
	}

	if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
	else start();
})();
