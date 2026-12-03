# decko.party

[Decko (덱코)](https://github.com/deckoparty/decko) 소개 · 내려받기 페이지예요. https://decko.party

빌드 없는 정적 페이지예요. Cloudflare Workers 가 `public/` 을 그대로 내보내요.

| 파일 | 하는 일 |
| - | - |
| `public/index.html` | 페이지 |
| `public/assets/style.css` | 모양 |
| `public/assets/gecko.js` | 덱코(도마뱀 마스코트)의 그림과 움직임. 앱의 `src/components/Mascot.tsx` 와 같은 그림이에요 |
| `public/assets/main.js` | 내려받기 단추를 최신 릴리즈 설치 파일로 이어요 |
| `public/media/*.webp` | 기능 영상. Decko 저장소 `docs/assets/` 에서 가져와요 |
| `worker.js` | www 를 맨 주소로 넘기고 영상에 캐시 머리말을 달아요 |
| `wrangler.jsonc` | Cloudflare 배포 설정 · 도메인 |
| `brand/org-avatar.png` | GitHub 조직 아이콘 원본(1024px). 배포하지 않아요 |

## 고치고 내기

Decko 저장소와 같은 규칙이에요. 갈래에서 고치고 PR 을 내면, 검사(`check`)가 통과할 때 자동으로 병합되고 Cloudflare 에 배포돼요.

```
npm install
npm run dev      # http://localhost:8787 에서 보기
npm run check    # PR 검사와 같은 검사
```

배포 키는 저장소 시크릿 `CLOUDFLARE_API_TOKEN` · `CLOUDFLARE_ACCOUNT_ID` 에 있어요. 토큰은 Workers 와 decko.party 영역만 고칠 수 있어요.
