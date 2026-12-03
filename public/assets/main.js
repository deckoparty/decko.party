// 내려받기 단추를 최신 설치 파일로 바로 잇고, 「v1.0.18 · 12MB · 무료 · 오픈 소스」 줄을 채운다.
//   설치 파일 이름에 판 번호가 들어 있어(Decko_1.0.9_x64-setup.exe) 고정 주소를 쓸 수 없다.
//   2026.12.03 : 최신 릴리즈는 이 사이트의 /release.json(worker.js 가 GitHub 에서 읽어 5분 묵힌 것)에서 읽는다.
//     전에는 브라우저마다 GitHub API 를 불러 한 시간씩 담아 두어, 새 버전이 나와도 한 시간까지 옛 판이 보였다.
//     /release.json 이 안 되면(로컬 미리 보기 등) GitHub API 를 직접 부른다. 둘 다 실패하면 단추는 릴리즈 페이지(releases/latest)로 그대로 간다.
//   새로 고치는 사이에 깜빡이지 않게 마지막 값을 브라우저에 두고 먼저 그린 뒤, 언제나 새 값을 다시 읽는다.
(() => {
	const SITE = "/release.json";
	const API = "https://api.github.com/repos/deckoparty/decko/releases/latest";
	const KEY = "decko-release";

	if (!/Windows/i.test(navigator.userAgent)) document.querySelectorAll("[data-not-windows]").forEach((el) => { el.hidden = false; });

	const apply = (rel) => {
		if (!rel?.url) return;
		document.querySelectorAll("[data-download]").forEach((a) => { a.href = rel.url; });
		const mb = Math.round(rel.size / 1048576);
		document.querySelectorAll("[data-release]").forEach((el) => {
			el.textContent = `${rel.tag} · ${mb}MB · 무료 · 오픈 소스`;
		});
	};

	try { apply(JSON.parse(localStorage.getItem(KEY) || "null")); } catch {}

	const fromSite = () => fetch(SITE, { cache: "no-cache" }).then((r) => (r.ok ? r.json() : Promise.reject(r.status)));
	const fromGitHub = () => fetch(API, { headers: { Accept: "application/vnd.github+json" } })
		.then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
		.then((data) => {
			const exe = data.assets.find((a) => /setup\.exe$/i.test(a.name));
			return exe ? { tag: data.tag_name, url: exe.browser_download_url, size: exe.size } : Promise.reject("no-exe");
		});

	fromSite().catch(fromGitHub)
		.then((rel) => {
			try { localStorage.setItem(KEY, JSON.stringify(rel)); } catch {}
			apply(rel);
		})
		.catch(() => {});
})();
