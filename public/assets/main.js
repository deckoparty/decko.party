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
	const apply = (rel) => {
		if (!rel?.assets) return;
		const asset = rel.assets[os];
		for (const link of links) {
			if (asset) {
				link.href = asset.url;
				link.textContent = link.dataset.download === "short" ? label.replace("용 내려받기", "") : label;
			} else {
				link.href = link.dataset.releasePage;
				link.textContent = "내려받기";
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
