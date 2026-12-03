import { API, REPO, installers, releaseFromApi } from "./public/assets/releases.js";

// www.decko.party 로 온 것은 decko.party 로 넘기고, 나머지는 public/ 의 파일을 준다.
//   주소가 둘로 갈리면 검색 결과 · 공유 미리보기가 나뉜다(index.html 의 canonical 도 맨 주소다).
// 캐시 머리말도 여기서 단다. 파일보다 이 스크립트가 먼저 돌아(run_worker_first) public/_headers 는 듣지 않는다.
export default {
	async fetch(request, env, ctx) {
		const url = new URL(request.url);
		if (url.hostname.startsWith("www.")) {
			url.hostname = url.hostname.slice(4);
			return Response.redirect(url.toString(), 301);
		}
		if (url.pathname === "/release.json") return release(ctx);
		const res = await env.ASSETS.fetch(request);
		// 기능 영상(수 MB)은 잘 바뀌지 않아 하루 묵혀 둔다. 페이지 · 스크립트는 고치면 바로 보이게 Cloudflare 기본값을 둔다
		if (res.ok && url.pathname.startsWith("/media/")) {
			const out = new Response(res.body, res);
			out.headers.set("Cache-Control", "public, max-age=86400");
			return out;
		}
		return res;
	},
};

// 최신 릴리즈 (2026.12.03 : 내려받기 단추 · 「v1.0.18 · 12MB」 줄이 새 버전을 저절로 따르게).
//   브라우저마다 GitHub API 를 부르면 주소(IP)마다 시간당 60번에 걸린다. 여기서 한 번 읽어 Cloudflare 가장자리에 5분 묵혀 두고 모두에게 나눠 준다.
//   새 버전이 나오면 늦어도 5분 뒤에는 페이지에 보인다. 모두 실패하면 502 를 주고, 페이지는 브라우저에서 GitHub API 를 직접 부른다(main.js).
//   2026.12.03 : 배포해 보니 Cloudflare 에서 부른 GitHub API 는 403 이었다(여러 사이트가 같은 나가는 주소를 써 한도가 이미 찬다).
//     그래서 API 가 안 되면 API 없이 읽는다: releases/latest 가 넘겨 주는 태그 주소에서 판을 얻고,
//     각 설치 파일에 HEAD 를 보내 존재 여부와 크기를 확인한다.
const UA = { "User-Agent": "decko.party" };
const FRESH = 300;

async function fromApi() {
	const gh = await fetch(API, { headers: { Accept: "application/vnd.github+json", ...UA } });
	if (!gh.ok) throw new Error("api " + gh.status);
	const rel = releaseFromApi(await gh.json());
	if (!Object.keys(rel.assets).length) throw new Error("no-installers");
	return rel;
}

async function fromPages() {
	const latest = await fetch(`${REPO}/releases/latest`, { headers: UA, redirect: "manual" });
	const tag = (latest.headers.get("Location") || "").match(/\/releases\/tag\/(v[\w.-]+)$/)?.[1];
	if (!tag) throw new Error("no-tag " + latest.status);
	const checks = await Promise.allSettled(Object.entries(installers).map(async ([platform, filename]) => {
		const url = `${REPO}/releases/download/${tag}/${filename(tag.slice(1))}`;
		const head = await fetch(url, { method: "HEAD", headers: UA });
		if (!head.ok) throw new Error(`no-${platform} ${head.status}`);
		return [platform, { url, size: Number(head.headers.get("Content-Length")) }];
	}));
	const assets = Object.fromEntries(checks.filter((check) => check.status === "fulfilled").map((check) => check.value));
	if (!Object.keys(assets).length) throw new Error("no-installers");
	return { tag, assets };
}

async function release(ctx) {
	const cache = caches.default;
	const key = new Request("https://decko.party/release.json?assets=2");
	const hit = await cache.match(key);
	if (hit) return hit;
	let rel;
	try { rel = await fromApi(); }
	catch { try { rel = await fromPages(); } catch (e) { rel = null; } }
	if (!rel) return new Response(JSON.stringify({ error: "unavailable" }), { status: 502, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });
	const res = new Response(JSON.stringify(rel), { headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": `public, max-age=${FRESH}` } });
	ctx.waitUntil(cache.put(key, res.clone()));
	return res;
}
