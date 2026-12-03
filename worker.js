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
//   새 버전이 나오면 늦어도 5분 뒤에는 페이지에 보인다. GitHub 이 실패하면 502 를 주고, 페이지는 릴리즈 페이지 링크로 그대로 둔다.
const API = "https://api.github.com/repos/deckoparty/decko/releases/latest";
const FRESH = 300;
async function release(ctx) {
	const cache = caches.default;
	const key = new Request("https://decko.party/release.json");
	const hit = await cache.match(key);
	if (hit) return hit;
	const gh = await fetch(API, { headers: { Accept: "application/vnd.github+json", "User-Agent": "decko.party" } });
	if (!gh.ok) return new Response(JSON.stringify({ error: gh.status }), { status: 502, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });
	const data = await gh.json();
	const exe = (data.assets || []).find((a) => /setup\.exe$/i.test(a.name));
	if (!exe) return new Response(JSON.stringify({ error: "no-exe" }), { status: 502, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });
	const body = JSON.stringify({ tag: data.tag_name, url: exe.browser_download_url, size: exe.size, published: data.published_at });
	const res = new Response(body, { headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": `public, max-age=${FRESH}` } });
	ctx.waitUntil(cache.put(key, res.clone()));
	return res;
}
