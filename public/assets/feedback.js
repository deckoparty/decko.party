// 버그 · 제안 보내기 (2026.12.04 · 사용자: 쓰는 사람이 GitHub 이슈에 직접 올리기는 어렵다).
//   글은 이 사이트의 /api/feedback(worker.js)로 보내고, Worker 가 deckoparty/decko 에 이슈를 대신 만든다. 끝나면 그 이슈 주소를 보여 준다.
(() => {
	const form = document.getElementById("fb");
	if (!form) return;
	const done = document.querySelector(".fb-done");
	const msg = form.querySelector(".fb-msg");
	const send = form.querySelector('button[type="submit"]');
	const body = form.elements.body;

	// 종류마다 내용 칸 안내를 바꾼다
	form.addEventListener("change", (e) => {
		if (e.target.name === "kind") body.placeholder = body.dataset[e.target.value] || body.placeholder;
	});

	const say = (text, bad) => { msg.textContent = text; msg.classList.toggle("bad", !!bad); };

	form.addEventListener("submit", async (e) => {
		e.preventDefault();
		const data = Object.fromEntries(new FormData(form));
		data.title = (data.title || "").trim();
		data.body = (data.body || "").trim();
		if (!data.title) { say("제목을 적어 주세요.", true); form.elements.title.focus(); return; }
		if (data.body.length < 10) { say("내용을 조금 더 적어 주세요.", true); body.focus(); return; }
		send.disabled = true;
		say("보내는 중이에요…");
		try {
			const r = await fetch("/api/feedback", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
			const out = await r.json().catch(() => ({}));
			if (!r.ok) throw new Error(out.message || "보내지 못했어요. 잠시 뒤 다시 해 주세요.");
			form.hidden = true;
			done.hidden = false;
			if (out.url) done.querySelector(".fb-link").href = out.url;
			done.scrollIntoView({ block: "center" });
		} catch (err) {
			say(err.message || "보내지 못했어요. 잠시 뒤 다시 해 주세요.", true);
		} finally {
			send.disabled = false;
		}
	});

	done.querySelector(".fb-again").addEventListener("click", () => {
		form.reset();
		say("");
		done.hidden = true;
		form.hidden = false;
		form.elements.title.focus();
	});
})();
