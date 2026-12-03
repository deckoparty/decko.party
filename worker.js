// www.decko.party 로 온 것은 decko.party 로 넘기고, 나머지는 public/ 의 파일을 준다.
//   주소가 둘로 갈리면 검색 결과 · 공유 미리보기가 나뉜다(index.html 의 canonical 도 맨 주소다).
// 캐시 머리말도 여기서 단다. 파일보다 이 스크립트가 먼저 돌아(run_worker_first) public/_headers 는 듣지 않는다.
export default {
	async fetch(request, env) {
		const url = new URL(request.url);
		if (url.hostname.startsWith("www.")) {
			url.hostname = url.hostname.slice(4);
			return Response.redirect(url.toString(), 301);
		}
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
