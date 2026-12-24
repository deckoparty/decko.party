import assert from "node:assert/strict";
import { readFile, stat } from "node:fs/promises";
import test from "node:test";
import worker from "../worker.js";
import { apps, cloudPlans } from "../content/universe.mjs";

function fixture() {
	const seen = [];
	const env = {
		ASSETS: {
			fetch(req) {
				seen.push({ url: req.url, method: req.method });
				return new Response(req.method === "HEAD" ? null : new URL(req.url).pathname);
			},
		},
	};
	return { seen, get: (url, init) => worker.fetch(new Request(url, init), env, {}) };
}

test("Toru root serves its own static page and HEAD without changing public URLs", async () => {
	const { seen, get } = fixture();
	assert.equal(await (await get("https://toru.decko.party/")).text(), "/toru");
	const head = await get("https://toru.decko.party/", { method: "HEAD" });
	assert.equal(head.status, 200);
	assert.equal(await head.text(), "");
	assert.deepEqual(seen, [
		{ url: "https://toru.decko.party/toru", method: "GET" },
		{ url: "https://toru.decko.party/toru", method: "HEAD" },
	]);
});

test("Toru serves only its marketing data and does not acquire the release, checkout or feedback routes", async () => {
	const { seen, get } = fixture();
	for (const path of ["/api/feedback", "/release.json", "/checkout/", "/checkout/deckoland/", "/guide", "/deckoland", "/media/app.webp", "/toru/extra"]) {
		assert.equal((await get("https://toru.decko.party" + path)).status, 404, path);
	}
	assert.equal((await get("https://toru.decko.party/api/feedback", { method: "POST" })).status, 405);
	assert.equal(seen.length, 0);
	for (const path of ["/assets/universe.css", "/assets/favicon.svg", "/assets/toru-icon.png", "/assets/product-motion.js", "/media/toru-work.webp", "/media/toru-work-og.png", "/media/toru-tour.mp4", "/media/toru-tour.gif"]) {
		assert.equal((await get("https://toru.decko.party" + path)).status, 200, path);
	}
	assert.equal(seen.length, 8);
});

test("Toru compatibility links and www retain their canonical redirects", async () => {
	const { seen, get } = fixture();
	for (const variant of ["/toru", "/toru/", "/toru.html"]) {
		const response = await get("https://toru.decko.party" + variant + "?source=decko");
		assert.equal(response.status, 308);
		assert.equal(response.headers.get("Location"), "https://toru.decko.party/?source=decko");
	}
	const www = await get("https://www.decko.party/guide?source=decko");
	assert.equal(www.status, 301);
	assert.equal(www.headers.get("Location"), "https://decko.party/guide?source=decko");
	assert.equal(seen.length, 0);
});

test("Decko site keeps its ordinary routes and confines the existing feedback endpoint", async () => {
	const { seen, get } = fixture();
	const paths = ["/", "/decko", "/toru", "/deckoland", "/ray", "/checkout/", "/checkout/deckoland/", "/guide", "/changelog", "/feedback"];
	for (const path of paths) {
		assert.equal(await (await get("https://decko.party" + path)).text(), path);
	}
	assert.equal((await get("https://decko.party/api/feedback")).status, 405);
	const media = await get("https://decko.party/media/universe-toru.webp");
	assert.equal(media.headers.get("Cache-Control"), "public, max-age=86400");
	assert.equal(seen.length, paths.length + 1); // ordinary routes and one media request
});

test("registry renders the real product/platform status and exact monthly storage plans", async () => {
	const home = await readFile("public/decko.html", "utf8");
	const portal = await readFile("public/index.html", "utf8");
	const landing = await readFile("public/toru.html", "utf8");
	const ray = await readFile("public/ray.html", "utf8");
	assert.ok(portal.includes('href="/ray"'));
	assert.doesNotMatch(portal, /filedesk/i);
	assert.ok(ray.includes('class="download" href="https://github.com/deckoparty/ray/releases/latest/download/ray-x64-setup.exe"'));
	assert.ok(ray.includes('href="https://github.com/deckoparty/ray/releases/latest">GitHub 릴리스'));
	assert.doesNotMatch(ray, /deckoparty\/filedesk|@@\w+@@/);
	for (const view of ["home", "results", "files"]) assert.ok(ray.includes("/media/ray-" + view + ".webp"));
	const game = await readFile("public/deckoland.html", "utf8");
	assert.equal(new Set(apps.map(app => app.id)).size, apps.length);
	assert.deepEqual(cloudPlans.map(plan => [plan.quota, plan.month]), [["10", "2,900"], ["50", "5,900"], ["100", "9,900"]]);
	for (const app of apps) {
		assert.ok(portal.includes(`href="${app.link}"`), app.id);
	}
	assert.match(home, /data-download/);
	assert.doesNotMatch(home, /덱코 유니버스/);
	assert.doesNotMatch(portal, /\bdata-download\b/);
	assert.equal((home.match(/class="faq-item"/g) ?? []).length, 9);
	assert.equal((home.match(/data-download/g) ?? []).length, 1);
	assert.match(home, /gecko-hero/);
	assert.match(home, /assets\/snow\.js/);
	assert.match(game, /href="https:\/\/land\.decko\.party\/"/);
	assert.doesNotMatch(home + landing + game, /발표, 작업,|AI로 초안을|마지막 결정은 내가|개발 빌드 · 예시 프로젝트|class="edition"/);
	assert.match(landing, /출시 준비 중/);
	assert.match(landing, /preload="none"/);
	assert.match(landing, /toru-tour\.gif/);
	assert.ok((await stat("public/media/toru-tour.gif")).size < 700 * 1024);
	assert.ok((await stat("public/media/toru-tour.mp4")).size < 400 * 1024);
	assert.doesNotMatch(landing, /\bdata-download\b/);
});
