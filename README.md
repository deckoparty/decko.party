# decko.party

[decko.party](https://decko.party/) 첫 화면은 서비스를 한곳에 모은 곳입니다. 덱코 PPT [소개 · 내려받기](https://decko.party/decko), 에이전트 작업실 [Toru](https://toru.decko.party/), 섬 생활 게임 [덱코랜드](https://decko.party/deckoland), 파일 탐색기 [레이(ray)](https://decko.party/ray)로 이어집니다.

`/ray`의 검색 체험은 `public/assets/ray.js`에 있는 예시 파일만 검색합니다. 검색어를 저장하거나 서버로 보내지 않습니다. 설치 버튼은 `deckoparty/ray` 최신 릴리스의 고정 자산 `ray-x64-setup.exe`로 직접 연결하고, 릴리스 안내는 하단에 따로 둡니다. `content/ray.html`을 고친 뒤 `npm run render`로 공개 페이지를 갱신합니다.

| 파일 | 역할 |
|---|---|
| `content/universe.mjs` | 첫 화면에 나오는 서비스의 이름, 설명, 로고, 미리 보기와 덱코 PPT 월 요금표 |
| `scripts/render-universe.mjs` | `content/portal.html`(첫 화면), `content/decko-home.html`(`/decko`)과 앱 목록에서 정적 HTML 다섯 페이지를 만듭니다. 브라우저 JS가 없어도 소개와 요금표를 읽을 수 있습니다. |
| `public/assets/universe.css` | 덱코 페이지와 제품 소개의 모바일·데스크톱 레이아웃 |
| `public/assets/portal.css`, `portal.js` | 가로 전시. 제품 선택, 좌우 키·스와이프, 재생·정지. 움직임 줄이기에서는 정지 화면으로 시작하고 JS가 없으면 네 제품을 차례대로 표시합니다. |
| `public/media/show-*.mp4` | 소리 없는 첫 화면 영상. 덱코는 `pin.webp` 편집본, 덱코랜드는 영어판 플레이 녹화, 레이는 `ray-home.webp` → `ray-results.webp` → `ray-files.webp` 편집본입니다. Toru는 `toru-tour.mp4`를 재사용합니다. |
| `public/media/` | `chart-decko.webp`와 `chart-powerpoint.webp`는 `pptx.webp`의 두 슬라이드를 분리한 것으로, 좁은 화면에서는 위아래로 표시합니다. 또르 영상은 재생이 끝나면 원본 작업 화면으로 돌아갑니다. 덱코랜드의 `land/friends.webp`는 `land-together.webp`에서 캡처한 미리 보기입니다. |
| `public/assets/main.js` | 덱코 PPT 내려받기 링크를 최신 지원 플랫폼 설치 파일에 연결 |
| `worker.js`, `wrangler.jsonc` | 기존 Worker·캐시·릴리즈 처리와 두 랜딩 도메인 |
| `brand/org-avatar.png` | GitHub 조직 아이콘 원본. 웹 배포에는 포함되지 않습니다. |

## 수정

```sh
npm ci
npm run render   # 앱 목록·텍스트 수정 후 public/의 다섯 페이지 갱신
npm run dev      # http://localhost:8787, Toru /toru, 덱코랜드 /deckoland, 레이 /ray
npm run check    # 생성 파일 일치, 문법·링크·라우팅 검사, Cloudflare dry-run
```

새 앱은 `content/universe.mjs`에 추가합니다. 배포되지 않은 앱, 플랫폼, 요금제에는 설치 또는 결제 링크를 새로 붙이지 않습니다. 가격과 지원 범위는 공식 제품 배포를 확인한 뒤 바꿉니다.

## 검사 러너

같은 저장소의 `check`는 Mac mini의 일회용 Linux ARM64 러너(`mini-site-check`), 포크 PR은 GitHub 호스팅 환경에서 실행합니다. 운영 배포는 별도 GitHub 호스팅 작업입니다. `site.yml`과 이 문서만 바뀐 직접 push는 게시하지 않습니다. 자동 병합기의 별도 배포 호출은 그대로 유지됩니다.

## 게시

갈래에서 PR을 올립니다. 검사를 통과해 `main`에 들어가면 기존 `site` 워크플로가 세 커스텀 도메인에 배포합니다. `toru.decko.party/`가 또르의 정식 주소이며, `decko.party/toru`에도 같은 페이지가 있습니다. `toru.decko.party`에는 또르 소개와 전용 정적 파일만 열립니다. 덱코 PPT의 내려받기·지원·결제 주소는 기존대로 둡니다.

배포 직후 덱코 홈·또르·덱코랜드 소개가 HTTP 200인지와 기존 가이드·업데이트·결제 페이지를 확인합니다. 호스트 라우팅 문제가 생기면 이전 소스/도메인 설정으로 되돌리는 PR을 내고 같은 검사를 거칩니다.
