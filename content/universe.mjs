// Landing links and platform availability reflect published products, not development targets.
export const apps = [
  {
    id: "decko", name: "Decko", description: "발표 자료를 만드는 앱",
    link: "#main", platforms: ["Mac (Apple Silicon)", "Windows x64"],
    image: "/media/pptx.webp", width: 2356, height: 764,
    alt: "덱코 차트 슬라이드와 PowerPoint에서 연 화면.",
  },
  {
    id: "toru", name: "또르", description: "에이전트 작업실",
    link: "https://toru.decko.party/", platforms: ["데스크톱 앱 · 출시 준비 중"],
    image: "/media/toru-work.webp", width: 1440, height: 900,
    alt: "또르에서 두 방울을 열고, 대화와 작업 화면을 함께 보는 모습.",
  },
  {
    id: "land", name: "덱코랜드", description: "농사와 낚시를 즐기는 섬 생활 게임",
    link: "/deckoland", play: "https://land.decko.party/", platforms: ["웹"],
    image: "/media/universe-land.webp", width: 1440, height: 900,
    alt: "작은 덱코가 강가와 과수원 사이에 서 있는 덱코랜드 플레이 화면.",
  },
];

export const cloudPlans = [
  { quota: "10", month: "2,900" },
  { quota: "50", month: "5,900" },
  { quota: "100", month: "9,900" },
];
