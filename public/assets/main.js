import { API, releaseFromApi } from "./releases.js";

const { userAgent, maxTouchPoints, userAgentData } = navigator;
const platform = userAgentData?.platform || userAgent;
const os = /Windows/i.test(platform) ? "windows"
	: /Mac/i.test(platform) && !/iPhone|iPad|iPod/i.test(userAgent) && maxTouchPoints < 2 ? "macos"
	: null;

if (os) {
	const key = "decko-release-assets";
	const links = document.querySelectorAll("[data-download]");
	const meta = document.querySelector("[data-release]");
	const label = os === "macos" ? "macOS (Apple Silicon)용 내려받기" : "Windows용 내려받기";
	// 단추 앞의 OS 그림 (2026.12.04 · 사용자: 「Windows용 내려받기」의 Windows 모양이 없어졌다). 글만 바꾸면 그림이 지워져 매번 다시 붙인다
	const ICONS = {
		windows: '<svg class="os" viewBox="0 0 16 16" aria-hidden="true"><path d="M0 2.2 6.5 1.3v6.3H0zM7.3 1.2 16 0v7.6H7.3zM0 8.4h6.5v6.3L0 13.8zM7.3 8.4H16V16l-8.7-1.2z"/></svg>',
		macos: '<svg class="os" viewBox="0 0 16 16" aria-hidden="true"><path d="M11.2 8.5c0-1.6 1.3-2.4 1.4-2.4-.8-1.1-2-1.3-2.4-1.3-1-.1-2 .6-2.5.6s-1.3-.6-2.2-.6C4.4 4.8 3.3 5.5 2.7 6.6c-1.2 2.1-.3 5.2.9 6.9.6.8 1.2 1.7 2.1 1.7.8 0 1.2-.5 2.2-.5s1.3.5 2.2.5c.9 0 1.5-.8 2-1.7.6-.9.9-1.8.9-1.9 0 0-1.8-.7-1.8-3.1ZM9.6 3.6c.5-.6.8-1.4.7-2.2-.7 0-1.5.5-2 1.1-.4.5-.8 1.3-.7 2.1.8.1 1.5-.4 2-1Z"/></svg>',
	};
	const put = (link, text) => {
		link.textContent = text;
		link.insertAdjacentHTML("afterbegin", ICONS[os]);
	};
	const apply = (rel) => {
		if (!rel?.assets) return;
		const asset = rel.assets[os];
		for (const link of links) {
			if (asset) {
				link.href = asset.url;
				const variant = link.dataset.download;
				put(link, variant === "short" ? label.replace("용 내려받기", "") : variant === "home" && os === "macos" ? "Mac용 내려받기" : label);
				if (variant === "home" && os === "macos") link.title = label;
			} else {
				link.href = link.dataset.releasePage;
				link.textContent = "내려받기";
				link.removeAttribute("title");
			}
		}
		if (meta) {
			const mb = Math.round(asset?.size / 1048576);
			meta.textContent = asset ? [rel.tag, mb > 0 ? `${mb}MB` : "", "무료 · 오픈 소스"].filter(Boolean).join(" · ") : "무료 · 오픈 소스";
		}
	};

	for (const link of links) link.dataset.releasePage = link.href;
	try { apply(JSON.parse(localStorage.getItem(key) || "null")); } catch {}

	fetch("/release.json", { cache: "no-cache" })
		.then(async (res) => {
			if (!res.ok) throw new Error(`release ${res.status}`);
			const rel = await res.json();
			if (!rel.assets) throw new Error("no assets");
			return rel;
		})
		.catch(async () => {
			const res = await fetch(API, { headers: { Accept: "application/vnd.github+json" } });
			if (!res.ok) throw new Error(`api ${res.status}`);
			return releaseFromApi(await res.json());
		})
		.then((rel) => {
			try { localStorage.setItem(key, JSON.stringify(rel)); } catch {}
			apply(rel);
		})
		.catch(() => {});
}

// 사용 설명서 · 업데이트 내역 글을 쉬는 틈에 미리 받아 둔다 (2026.12.04 · 사용자). doc.js 가 같은 자리(localStorage)에서 꺼내 바로 그린다.
//   그 페이지에서는 doc.js 가 직접 받으므로 건너뛴다. 받기에 실패해도 그 페이지에서 다시 받으니 그냥 둔다.
if (!document.querySelector("[data-doc]")) {
	const warm = () => {
		for (const path of ["docs/guide.md", "CHANGELOG.md"]) {
			fetch("https://raw.githubusercontent.com/deckoparty/decko/main/" + path, { cache: "no-cache" })
				.then((r) => (r.ok ? r.text() : Promise.reject(r.status)))
				.then((md) => { try { localStorage.setItem("decko-doc:" + path, md); } catch {} })
				.catch(() => {});
		}
	};
	if ("requestIdleCallback" in window) requestIdleCallback(warm, { timeout: 4000 });
	else setTimeout(warm, 2000);
}
