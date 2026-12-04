// 사용 설명서 · 업데이트 내역 페이지 (2026.12.03 : GitHub 로 넘기지 않고 이 사이트 안에서 읽게 한다 · 사용자).
//   글은 Decko 저장소 main 의 마크다운을 그때그때 읽어 그린다. 사이트를 다시 내지 않아도 새 버전 · 고친 설명이 바로 보인다.
//   raw.githubusercontent.com 은 CORS 를 열어 두어 브라우저에서 바로 읽힌다. 실패하면 GitHub 의 원문으로 잇는다.
//   그리기는 marked(마크다운 → HTML) 후 DOMPurify 로 거른다. 저장소 글이라도 페이지에 넣기 전에 거른다.
//   2026.12.04 : 글이 오기 전 「불러오는 중이에요…」 줄을 걷었다(사용자). 메뉴를 누를 때마다 잠깐 번쩍였다. 실패하면 그때만 알린다.
//   2026.12.04 : 한 번 읽은 글은 이 브라우저(localStorage)에 두고 다음부터 그것부터 바로 그린다(사용자: 빈 화면이 깜빡이는 것처럼 보인다).
//     그 뒤 저장소에서 새로 읽어 글이 바뀌었을 때만 다시 그린다. 처음 화면(main.js)이 쉬는 틈에 두 글을 미리 받아 두어 처음 눌러도 바로 뜬다.
//     두어 둔 글이 없을 때는 글이 오면 살짝 나타나게(.doc-in) 한다.
(() => {
	const RAW = "https://raw.githubusercontent.com/deckoparty/decko/main/";
	const BLOB = "https://github.com/deckoparty/decko/blob/main/";
	const DOCS = {
		guide: { path: "docs/guide.md", base: "docs/" },
		changelog: { path: "CHANGELOG.md", base: "" },
	};
	// 이 사이트에 있는 문서는 사이트 안으로, 나머지는 GitHub 원문으로
	const LOCAL = { "docs/guide.md": "guide.html", "CHANGELOG.md": "changelog.html", "README.md": "./" };
	const ALERT = { NOTE: "참고", TIP: "도움말", IMPORTANT: "중요", WARNING: "주의", CAUTION: "조심" };

	const main = document.querySelector("[data-doc]");
	if (!main) return;
	const kind = main.dataset.doc;
	const doc = DOCS[kind];
	const body = main.querySelector(".doc-body");
	const toc = main.querySelector(".doc-toc");

	// 같은 저장소 안 상대 경로를 풀어 준다 (docs/guide.md 의 ../README.md → README.md)
	const resolve = (href) => {
		const parts = (doc.base + href).split("/");
		const out = [];
		for (const p of parts) { if (p === "..") out.pop(); else if (p !== ".") out.push(p); }
		return out.join("/");
	};
	const slug = (t) => t.trim().toLowerCase().replace(/[^\p{L}\p{N}\s-]/gu, "").replace(/\s+/g, "-");

	// 앞머리 정리: 맨 위 제목(페이지 머리가 대신한다), README 로 돌아가기 줄, 목차 줄(왼쪽 목차가 대신한다), 빈 <br>
	const tidy = (md) => {
		let s = md.replace(/\r\n/g, "\n");
		s = s.replace(/^# .*\n+/, "");
		s = s.replace(/^\[← README\].*\n+/m, "");
		s = s.replace(/^\*\*목차\*\*\n.*\n+/m, "");
		s = s.replace(/^<br>\s*$/gm, "");
		if (kind === "guide") s = s.replace(/^.*기능 전체 목록.*에 있어요\.\n+/m, "");
		return s;
	};

	let seen = null;
	const render = (md, first) => {
		const html = DOMPurify.sanitize(marked.parse(tidy(md), { gfm: true }), { ADD_ATTR: ["target"] });
		const box = document.createElement("div");
		box.innerHTML = html;

		// GitHub 알림(> [!TIP]) 을 상자로
		for (const q of box.querySelectorAll("blockquote")) {
			const first = q.querySelector("p");
			const m = first?.innerHTML.match(/^\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]\s*(<br>)?\s*/);
			if (!m) continue;
			first.innerHTML = first.innerHTML.slice(m[0].length);
			q.className = "callout callout-" + m[1].toLowerCase();
			const k = document.createElement("p");
			k.className = "callout-k";
			k.textContent = ALERT[m[1]];
			q.prepend(k);
		}

		// 링크: 문서 안 앵커는 그대로, 저장소 파일은 이 사이트 또는 GitHub 원문으로
		for (const a of box.querySelectorAll("a[href]")) {
			const href = a.getAttribute("href");
			if (/^(https?:|mailto:)/.test(href)) { a.target = "_blank"; a.rel = "noopener"; continue; }
			if (href.startsWith("#")) { a.setAttribute("href", "#" + slug(decodeURIComponent(href.slice(1)).replace(/-/g, " "))); continue; }
			const [file, hash] = href.split("#");
			const full = resolve(file);
			if (LOCAL[full]) a.setAttribute("href", LOCAL[full] + (hash ? "#" + slug(decodeURIComponent(hash).replace(/-/g, " ")) : ""));
			else { a.setAttribute("href", BLOB + full + (hash ? "#" + hash : "")); a.target = "_blank"; a.rel = "noopener"; }
		}
		for (const img of box.querySelectorAll("img[src]")) {
			const src = img.getAttribute("src");
			if (!/^https?:/.test(src)) img.src = RAW + resolve(src);
			img.loading = "lazy";
		}
		for (const t of box.querySelectorAll("table")) {
			const w = document.createElement("div");
			w.className = "table-wrap";
			t.replaceWith(w);
			w.append(t);
		}

		// 제목마다 id, 그리고 왼쪽 목차
		const heads = [...box.querySelectorAll("h2")];
		for (const h of heads) h.id = slug(h.textContent);

		// 업데이트 내역: 버전 하나를 카드 하나로, 맨 위는 「최신」
		if (kind === "changelog") {
			const cards = document.createElement("div");
			let card = null;
			for (const node of [...box.childNodes]) {
				if (node.nodeName === "H2") {
					card = document.createElement("section");
					card.className = "release";
					card.id = node.id;
					node.removeAttribute("id");
					cards.append(card);
				}
				(card || cards).append(node);
			}
			const top = cards.querySelector(".release h2");
			if (top) top.insertAdjacentHTML("beforeend", ' <span class="badge">최신</span>');
			box.replaceChildren(...cards.childNodes);
		}

		body.replaceChildren(...box.childNodes);
		toc.innerHTML = '<p class="toc-k">' + (kind === "changelog" ? "버전" : "목차") + "</p>" +
			heads.map((h) => `<a href="#${h.id}">${h.textContent.replace(/최신$/, "").trim()}</a>`).join("");

		// 지금 읽는 갈래를 목차에서 밝힌다
		const links = new Map([...toc.querySelectorAll("a")].map((a) => [a.getAttribute("href").slice(1), a]));
		const targets = kind === "changelog" ? body.querySelectorAll(".release") : heads;
		seen?.disconnect();
		seen = new IntersectionObserver((es) => {
			for (const e of es) if (e.isIntersecting) {
				for (const a of links.values()) a.classList.remove("on");
				links.get(e.target.id)?.classList.add("on");
			}
		}, { rootMargin: "-20% 0px -70% 0px" });
		targets.forEach((t) => seen.observe(t));

		if (first && location.hash) document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView();
	};

	const KEY = "decko-doc:" + doc.path;
	const kept = (() => { try { return localStorage.getItem(KEY); } catch { return null; } })();

	const fail = () => {
		if (kept) return; // 두어 둔 글을 이미 보이고 있다
		body.innerHTML = `<p class="doc-loading">글을 불러오지 못했어요. <a href="${BLOB + doc.path}">GitHub에서 보기</a></p>`;
	};

	const go = () => {
		if (kept) render(kept, true);
		fetch(RAW + doc.path, { cache: "no-cache" })
			.then((r) => (r.ok ? r.text() : Promise.reject(r.status)))
			.then((md) => {
				if (md === kept) return;
				try { localStorage.setItem(KEY, md); } catch {}
				if (!kept) body.classList.add("doc-in");
				render(md, !kept);
			})
			.catch(fail);
	};
	// marked · DOMPurify 도 defer 라 이 파일보다 먼저 돈다
	if (window.marked && window.DOMPurify) go(); else addEventListener("DOMContentLoaded", go);
})();
