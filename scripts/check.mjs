// PR 검사(check): 페이지가 깨진 채로 자동 병합되지 않게 막는다.
//   1. 스크립트 문법  2. index.html 이 부르는 파일이 public/ 에 있는지  3. 화면 글에 긴 대시(—)가 없는지
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const pub = "public";
const fail = [];

for (const f of readdirSync(join(pub, "assets")).filter((f) => f.endsWith(".js"))) {
	try { execFileSync(process.execPath, ["--check", join(pub, "assets", f)], { stdio: "pipe" }); }
	catch (e) { fail.push(`${f} 문법 오류\n${e.stderr}`); }
}

// 2026.12.03 : 사용 설명서 · 업데이트 내역 페이지가 생겨 html 마다 본다
for (const page of readdirSync(pub).filter((f) => f.endsWith(".html"))) {
	const html = readFileSync(join(pub, page), "utf8");
	for (const [, ref] of html.matchAll(/(?:src|href)="([^"#:]+?)(?:[?#][^"]*)?"/g)) {
		if (ref.startsWith("//") || ref === "/" || ref === "./") continue;
		// 2026.12.04 : 페이지 링크는 .html 없는 주소로 쓴다(guide.html 은 /guide 로 한 번 더 넘겨져 느렸다)
		if (!existsSync(join(pub, ref)) && !existsSync(join(pub, ref + ".html"))) fail.push(`${page} 이 부르는 ${ref} 가 없다`);
	}
	// 2026.12.03 : 긴 대시는 AI 가 쓴 글 티가 난다고 해서 화면 글에 쓰지 않는다(Decko 저장소 글쓰기 규칙과 같다)
	if (html.includes("—")) fail.push(`${page} 에 긴 대시(—)가 있다`);
}

if (fail.length) { console.error(fail.join("\n")); process.exit(1); }
console.log("check 통과");
