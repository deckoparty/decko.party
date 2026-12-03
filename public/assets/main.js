// 내려받기 단추를 최신 설치 파일로 바로 잇는다.
//   설치 파일 이름에 판 번호가 들어 있어(Decko_1.0.9_x64-setup.exe) 고정 주소를 쓸 수 없다.
//   GitHub API 로 최신 릴리즈를 읽고, 실패하면 단추는 릴리즈 페이지(releases/latest)로 그대로 간다.
//   API 는 주소(IP)마다 시간당 60번까지라 한 시간 동안 브라우저에 담아 둔다.
(() => {
	const API = "https://api.github.com/repos/deckoparty/decko/releases/latest";
	const KEY = "decko-release";
	const HOUR = 3600 * 1000;

	if (!/Windows/i.test(navigator.userAgent)) document.querySelectorAll("[data-not-windows]").forEach((el) => { el.hidden = false; });

	const apply = (rel) => {
		if (!rel?.url) return;
		document.querySelectorAll("[data-download]").forEach((a) => { a.href = rel.url; });
		const mb = Math.round(rel.size / 1048576);
		document.querySelectorAll("[data-release]").forEach((el) => {
			el.textContent = `${rel.tag} · ${mb}MB · 무료 · 오픈 소스`;
		});
	};

	let cached = null;
	try { cached = JSON.parse(localStorage.getItem(KEY) || "null"); } catch {}
	if (cached && Date.now() - cached.at < HOUR) { apply(cached); return; }

	fetch(API, { headers: { Accept: "application/vnd.github+json" } })
		.then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
		.then((data) => {
			const exe = data.assets.find((a) => /setup\.exe$/i.test(a.name));
			if (!exe) return;
			const rel = { tag: data.tag_name, url: exe.browser_download_url, size: exe.size, at: Date.now() };
			try { localStorage.setItem(KEY, JSON.stringify(rel)); } catch {}
			apply(rel);
		})
		.catch(() => apply(cached));
})();
