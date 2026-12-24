// Landing links and platform availability reflect published products, not development targets.
export const apps = [
  {
    id: "decko", genre: "PPT", headline: "말로 짓고, 짚어서 고치는 발표 자료",
    summary: "주제를 적으면 에이전트가 덱을 만들고, PowerPoint에서 바로 고칠 수 있는 PPTX로 내보내요.",
    logo: "/assets/logo-decko.png", motion: "/media/pin.webp", still: "/media/universe-pin-still.webp",
    cta: "덱코 내려받기", shot: "/media/app.webp",
    name: "Decko", description: "발표 자료를 만드는 앱",
    link: "/decko", platforms: ["Mac (Apple Silicon)", "Windows x64"],
    image: "/media/pptx.webp", width: 2356, height: 764,
    alt: "덱코 차트 슬라이드와 PowerPoint에서 연 화면.",
  },
  {
    id: "toru", genre: "에이전트", headline: "대화에서 맡기고, 작업 화면에서 지켜봐요",
    summary: "여러 프로젝트를 에이전트에게 맡기는 데스크톱 앱이에요.",
    logo: "/assets/logo-toru.png", video: "/media/toru-tour.mp4",
    cta: "Toru 살펴보기", shot: "/media/toru-work.webp",
    name: "Toru", description: "에이전트 작업실",
    link: "https://toru.decko.party/", platforms: ["데스크톱 앱 · 출시 준비 중"],
    image: "/media/toru-work.webp", width: 1440, height: 900,
    alt: "Toru에서 두 방울을 열고, 대화와 작업 화면을 함께 보는 모습.",
  },
  {
    id: "land", genre: "게임", headline: "친구와 한 마을에 사는 생활 게임",
    summary: "낮엔 섬을 돌보고, 해가 기울면 모험을 떠나요.",
    logo: "/assets/logo-land.png", motion: "/media/land-together.webp", still: "/media/land-together-still.webp",
    cta: "덱코랜드 알아보기", shot: "/media/universe-land.webp",
    name: "덱코랜드", description: "농사와 낚시를 즐기는 섬 생활 게임",
    link: "/deckoland", play: "https://land.decko.party/", platforms: ["웹"],
    image: "/media/universe-land.webp", width: 1440, height: 900,
    alt: "작은 덱코가 강가와 과수원 사이에 서 있는 덱코랜드 플레이 화면.",
  },
  {
    id: "ray", genre: "도구", headline: "기억나는 말로 찾는 파일 탐색기",
    summary: "레이에게 “최근 7일 수정한 문서”라고 물어보세요. 찾은 파일을 바로 열거나 그 폴더로 갈 수 있어요.",
    logo: "/assets/logo-ray.png",
    cta: "ray 둘러보기", shot: "/media/ray-home.webp",
    name: "ray", description: "레이는 대화로 파일을 찾는 Windows 파일 탐색기입니다. 날짜와 종류로 결과를 좁히고 파일이 있는 폴더를 바로 여세요.",
    link: "/ray", platforms: ["Windows x64"],
    download: "https://github.com/deckoparty/filedesk/releases/latest",
    image: "/media/ray-home.webp", width: 1535, height: 947,
    alt: "파란 가오리 레이와 ‘어떤 파일을 찾으세요?’ 입력창이 있는 AI 찾기 화면.",
  },
];

export const cloudPlans = [
  { quota: "10", month: "2,900" },
  { quota: "50", month: "5,900" },
  { quota: "100", month: "9,900" },
];
