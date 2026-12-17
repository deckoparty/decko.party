export const apps = [
  {
    id: "decko", mode: "만들기", name: "덱코 PPT", english: "Decko",
    headline: "한 줄로 시작하는 발표 자료",
    description: "주제를 적고 초안을 만든 뒤, 마음에 드는 순간까지 슬라이드를 고쳐요. PPTX로 내보내면 PowerPoint에서 이어갈 수 있어요.",
    link: "#decko", cta: "덱코 더 보기", platforms: ["macOS · Apple Silicon", "Windows · x64"],
    image: "/media/pptx.webp", width: 2356, height: 764,
    alt: "왼쪽의 덱코 차트 슬라이드를 PPTX로 내보내 오른쪽 PowerPoint에서 글상자와 도형을 편집하는 화면.",
    caption: "덱코에서 만든 슬라이드 → PowerPoint",
    hero: {
      image: "/media/app.webp", width: 2078, height: 1298,
      alt: "덱코 PPT. 슬라이드 목록, 편집하는 발표 자료, 에이전트 대화가 한 화면에 보여요.",
    },
  },
  {
    id: "toru", mode: "맡기기", name: "또르", english: "Toru",
    headline: "일을 맡기고, 일하는 모습을 봐요",
    description: "하나의 대화에서 여러 프로젝트에 일을 보냅니다. 옆 화면에서는 고친 파일과 웹 미리보기가 바뀌는 모습을 볼 수 있어요.",
    link: "https://toru.decko.party/", cta: "또르 둘러보기", platforms: ["데스크톱 앱 · 개발 중"],
    image: "/media/universe-toru.webp", width: 1440, height: 900,
    alt: "또르의 개발 화면. 오른쪽 대화에서는 수정 요청을 보내고 왼쪽 작업 패널에서는 완성 중인 웹 페이지를 봅니다.",
    caption: "개발 빌드 · 예시 프로젝트",
  },
  {
    id: "land", mode: "놀기", name: "덱코랜드", english: "Deckoland",
    headline: "내 손으로 돌보는 작은 섬",
    description: "텃밭을 만들고 물가를 거닐어요. 낚시하고 집을 꾸미거나, 잠깐 마을을 떠나 모험을 다녀올 수 있어요.",
    link: "https://land.decko.party/", cta: "덱코랜드 플레이", platforms: ["웹 · 바로 플레이"],
    image: "/media/universe-land.webp", width: 1440, height: 900,
    alt: "덱코랜드의 실제 플레이 화면. 덱코가 강과 과수원 사이에 서 있고 옆에 마을의 집이 있어요.",
    caption: "공개 웹 빌드",
  },
];
export const cloudPlans = [
  { quota: "10", month: "2,900" },
  { quota: "50", month: "5,900" },
  { quota: "100", month: "9,900" },
];
export const releases = "https://github.com/deckoparty/decko/releases/latest";
