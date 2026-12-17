import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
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
	for (const path of ["/api/feedback", "/release.json", "/checkout/", "/checkout/deckoland/", "/guide", "/media/app.webp", "/toru/extra"]) {
		assert.equal((await get("https://toru.decko.party" + path)).status, 404, path);
	}
	assert.equal((await get("https://toru.decko.party/api/feedback", { method: "POST" })).status, 405);
	assert.equal(seen.length, 0);
	for (const path of ["/assets/universe.css", "/assets/favicon.svg", "/assets/toru-icon.png", "/media/universe-toru.webp", "/media/universe-toru-og.png"]) {
		assert.equal((await get("https://toru.decko.party" + path)).status, 200, path);
	}
	assert.equal(seen.length, 5);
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
	for (const path of ["/", "/toru", "/checkout/", "/checkout/deckoland/", "/guide", "/changelog", "/feedback"]) {
		assert.equal(await (await get("https://decko.party" + path)).text(), path);
	}
	assert.equal((await get("https://decko.party/api/feedback")).status, 405);
	const media = await get("https://decko.party/media/universe-toru.webp");
	assert.equal(media.headers.get("Cache-Control"), "public, max-age=86400");
	assert.equal(seen.length, 8);
});

test("registry renders the real product/platform status and exact monthly storage plans", async () => {
	const home = await readFile("public/index.html", "utf8");
	const landing = await readFile("public/toru.html", "utf8");
	assert.equal(new Set(apps.map(app => app.id)).size, apps.length);
	assert.deepEqual(cloudPlans.map(plan => [plan.quota, plan.month]), [["10", "2,900"], ["50", "5,900"], ["100", "9,900"]]);
	for (const app of apps) {
		assert.ok(home.includes(app.name));
	}
	assert.match(home, /data-download/);
	assert.match(home, /개발 빌드 · 예시 프로젝트/);
	assert.match(home, /웹 · 바로 플레이/);
	assert.match(home, /href="https:\/\/toru\.decko\.party\/"/);
	assert.match(landing, /데스크톱 앱 · 개발 중/);
	assert.doesNotMatch(landing, /\bdata-download\b/);
});
