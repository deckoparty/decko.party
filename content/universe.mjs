// Landing links and platform availability reflect published products, not development targets.
export const apps = [
  {
    id: "decko", genre: "발표 자료", headline: "슬라이드에서 고칠 곳을 짚어 주세요",
    summary: "그림에 동그라미를 치고 “나무를 숲으로 바꿔 줘”라고 적어 보세요. 완성한 자료는 PowerPoint에서도 편집할 수 있어요.",
    logo: "/assets/logo-decko.png",
    cta: "Decko 살펴보기", shot: "/media/universe-pin-still.webp", video: "/media/show-decko.mp4",
    name: "Decko", description: "발표 자료를 만드는 앱",
    link: "/decko", platforms: ["Mac (Apple Silicon)", "Windows x64"],
    image: "/media/pptx.webp", width: 2356, height: 764,
    alt: "덱코 차트 슬라이드와 PowerPoint에서 연 화면.",
  },
  {
    id: "toru", genre: "에이전트 작업실", headline: "프로젝트별 에이전트 작업실",
    summary: "에이전트가 어떤 명령을 실행했는지, 결과는 어땠는지 대화 옆에서 바로 확인하세요.",
    logo: "/assets/logo-toru.png",
    cta: "Toru 살펴보기", shot: "/media/toru-work.webp", video: "/media/toru-tour.mp4",
    name: "Toru", description: "에이전트 작업실",
    link: "https://toru.decko.party/", platforms: ["데스크톱 앱 · 출시 준비 중"],
    image: "/media/toru-work.webp", width: 1440, height: 900,
    alt: "Toru에서 두 방울을 열고, 대화와 작업 화면을 함께 보는 모습.",
  },
  {
    id: "land", genre: "섬 생활 게임", headline: "친구와 한 마을에 사는 생활 게임",
    summary: "집 앞 과수원에서 사과를 따고 강가에서 낚시를 해요. 초대 링크를 보내면 친구도 이웃이 돼요.",
    logo: "/assets/logo-land.png",
    cta: "덱코랜드 알아보기", shot: "/media/show-land.webp", video: "/media/show-land.mp4",
    name: "덱코랜드", description: "농사와 낚시를 즐기는 섬 생활 게임",
    link: "/deckoland", play: "https://land.decko.party/", platforms: ["웹"],
    image: "/media/universe-land.webp", width: 1440, height: 900,
    alt: "작은 덱코가 강가와 과수원 사이에 서 있는 덱코랜드 플레이 화면.",
  },
  {
    id: "ray", genre: "파일 탐색기", headline: "기억나는 말로 찾는 파일 탐색기",
    summary: "“최근 7일 수정한 문서”처럼 기억나는 단서로 검색해 보세요. 검색 결과에서 파일이나 폴더를 바로 열 수 있어요.",
    logo: "/assets/logo-ray.png",
    cta: "ray 둘러보기", shot: "/media/ray-results.webp", video: "/media/show-ray.mp4",
    name: "ray", description: "레이는 대화로 파일을 찾는 Windows 파일 탐색기입니다. 날짜와 종류로 결과를 좁히고 파일이 있는 폴더를 바로 여세요.",
    link: "/ray", platforms: ["Windows x64"],
    releases: "https://github.com/deckoparty/ray/releases/latest",
    image: "/media/ray-home.webp", width: 1535, height: 947,
    alt: "파란 가오리 레이와 ‘어떤 파일을 찾으세요?’ 입력창이 있는 AI 찾기 화면.",
  },
];

export const cloudPlans = [
  { quota: "10", month: "2,900" },
  { quota: "50", month: "5,900" },
  { quota: "100", month: "9,900" },
];
