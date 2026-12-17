import { API, REPO, installers, releaseFromApi } from "./public/assets/releases.js";

const TORU_ASSETS = new Set([
	"/assets/favicon.svg",
	"/assets/toru-icon.png",
	"/assets/universe.css",
	"/assets/product-motion.js",
	"/media/universe-toru.webp",
	"/media/universe-toru-og.png",
	"/media/toru-tour.mp4",
	"/media/toru-tour.gif",
	"/media/toru-work.webp",
	"/media/toru-work-og.png",
]);

// A separate marketing site on the same Worker, not an alias for Decko accounts,
// billing, feedback or releases. Only the Toru page and its public art serve here.
function toru(request, url, assets) {
	if (!["GET", "HEAD"].includes(request.method)) {
		return new Response(null, { status: 405, headers: { Allow: "GET, HEAD" } });
	}
	if (url.pathname === "/toru" || url.pathname === "/toru/" || url.pathname === "/toru.html") {
		url.pathname = "/";
		return Response.redirect(url, 308);
	}
	if (url.pathname === "/") {
		url.pathname = "/toru";
		// Fetch through the static binding; the public URL stays at Toru's root.
		return assets.fetch(new Request(url, request));
	}
	if (TORU_ASSETS.has(url.pathname)) return assets.fetch(request);
	return new Response(null, { status: 404 });
}

// www.decko.party 로 온 것은 decko.party 로 넘기고, 나머지는 public/ 의 파일을 준다.
//   주소가 둘로 갈리면 검색 결과 · 공유 미리보기가 나뉜다(index.html 의 canonical 도 맨 주소다).
// 캐시 머리말도 여기서 단다. 파일보다 이 스크립트가 먼저 돌아(run_worker_first) public/_headers 는 듣지 않는다.
export default {
	async fetch(request, env, ctx) {
		const url = new URL(request.url);
		if (url.hostname === "toru.decko.party") return toru(request, url, env.ASSETS);
		if (url.hostname.startsWith("www.")) {
			url.hostname = url.hostname.slice(4);
			return Response.redirect(url.toString(), 301);
		}
		if (url.pathname === "/release.json") return release(ctx);
		if (url.pathname === "/api/feedback") return feedback(request, env, ctx);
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

// 버그 · 제안 받기 (2026.12.04 · 사용자: 쓰는 사람이 GitHub 이슈에 직접 올리기는 어렵다).
//   사이트의 「버그 · 제안 보내기」 창(feedback.html)이 보낸 글로 deckoparty/decko 에 이슈를 만든다. 보낸 사람은 GitHub 계정이 없어도 된다.
//   토큰은 Worker 비밀 FEEDBACK_GITHUB_TOKEN (deckoparty/decko 의 Issues 쓰기만 되는 fine-grained 토큰). 배포 워크플로가 저장소 시크릿에서 넣는다.
//   막는 것: 이 사이트에서 온 요청만(Origin 이 요청 주소와 같을 때. wrangler dev 는 둘 다 route 주소로 바꿔 준다), 사람 눈에 안 보이는 칸이 채워진 글, 길이 제한, 같은 주소에서 1분에 한 번.
const ISSUES = "https://api.github.com/repos/deckoparty/decko/issues";
const KINDS = { bug: { label: "bug", name: "고장" }, idea: { label: "enhancement", name: "제안" }, question: { label: "question", name: "질문" } };
const json = (status, data) => new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" } });

async function feedback(request, env, ctx) {
	if (request.method !== "POST") return json(405, { message: "POST 로 보내 주세요." });
	if ((request.headers.get("Origin") || "") !== new URL(request.url).origin) return json(403, { message: "이 사이트에서만 보낼 수 있어요." });
	if (!env.FEEDBACK_GITHUB_TOKEN) return json(503, { message: "지금은 받을 수 없어요. GitHub 이슈로 알려 주세요." });

	let d;
	try { d = await request.json(); } catch { return json(400, { message: "보낸 글을 읽지 못했어요." }); }
	const kind = KINDS[d.kind] ? d.kind : "bug";
	const title = String(d.title || "").replace(/\s+/g, " ").trim().slice(0, 80);
	const text = String(d.body || "").trim().slice(0, 4000);
	const version = String(d.version || "").trim().slice(0, 20);
	if (d.website) return json(200, { url: "https://github.com/deckoparty/decko/issues" }); // 자동 글: 받은 척만 한다
	if (!title || text.length < 10) return json(400, { message: "제목과 내용을 적어 주세요." });

	// 같은 주소에서 1분에 한 번 (Cloudflare 가장자리 캐시에 표시를 1분 둔다)
	const ip = request.headers.get("CF-Connecting-IP") || "local";
	const mark = new Request("https://decko.party/__feedback/" + encodeURIComponent(ip));
	if (await caches.default.match(mark)) return json(429, { message: "조금 전에 보냈어요. 1분 뒤에 다시 보내 주세요." });

	const body = [
		text,
		"",
		"---",
		`- 종류: ${KINDS[kind].name}`,
		`- 앱 버전: ${version || "적지 않음"}`,
		"- 보낸 곳: decko.party 「버그 · 제안 보내기」 (GitHub 계정 없이 보낸 글이라 이 이슈의 답글은 보낸 사람에게 알림이 가지 않아요)",
	].join("\n");
	const gh = await fetch(ISSUES, {
		method: "POST",
		headers: { Authorization: `Bearer ${env.FEEDBACK_GITHUB_TOKEN}`, Accept: "application/vnd.github+json", "User-Agent": "decko.party", "Content-Type": "application/json" },
		body: JSON.stringify({ title: `[사이트] ${title}`, body, labels: [KINDS[kind].label] }),
	});
	if (!gh.ok) return json(502, { message: "보내지 못했어요. 잠시 뒤 다시 해 주세요." });
	const issue = await gh.json();
	ctx.waitUntil(caches.default.put(mark, new Response("1", { headers: { "Cache-Control": "max-age=60" } })));
	return json(201, { url: issue.html_url, number: issue.number });
}
