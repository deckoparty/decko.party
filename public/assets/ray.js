const demo = document.querySelector('.demo');
const input = demo.querySelector('input');
const matches = demo.querySelector('.matches');
const heading = matches.querySelector('h3');
const action = matches.querySelector('.action');
const list = matches.querySelector('ul');
let currentResults = [];
const files = [
  { name: '봄 전시 견적서.xlsx', folder: '전시 준비', days: 0 },
  { name: '기획 회의록.pdf', folder: '회의 자료', days: 1 },
  { name: '계약서 초안.pdf', folder: '전시 준비', days: 3 },
  { name: '사업계획서.hwpx', folder: '문서', days: 5 },
  { name: '인쇄 견적서.pdf', folder: '전시 준비', days: 12 },
  { name: '디자인 회의록.pdf', folder: '회의 자료', days: 18 },
  { name: '발표 대본.docx', folder: '문서', days: 20 },
];

// Only the examples above are searched. No file access or remote requests.
function search(query) {
  const days = query.match(/(\d+)\s*일/);
  const period = days ? Number(days[1]) : query.includes('일주일') ? 7 : null;
  const terms = query.toLowerCase().replace(/최근|지난|일주일|\d+\s*일|동안|수정한|수정된|문서|파일|찾아\s*줘|보여\s*줘|그중|만(?=\s|$)/g, '').trim().split(/\s+/);
  const source = query.startsWith('그중') && !matches.hidden ? currentResults : files;
  const found = source.filter(file => (period === null || file.days < period) &&
    terms.every(term => file.name.toLowerCase().includes(term)));
  show(found);
}

function show(found, selected = null) {
  currentResults = found;
  matches.hidden = false;
  demo.classList.add('active');
  heading.textContent = selected ? `이 PC › ${selected.folder}` : found.length ? `${found.length}개 찾았어요` : '다른 이름으로 찾아보세요';
  const pdfs = found.filter(file => file.name.endsWith('.pdf'));
  action.hidden = !selected && (!pdfs.length || pdfs.length === found.length);
  action.textContent = selected ? '← 결과로' : '그중 PDF만';
  action.onclick = () => show(selected ? found : pdfs);
  const visible = selected ? files.filter(file => file.folder === selected.folder) : found;
  list.replaceChildren(...visible.map((file, index) => {
    const row = document.createElement('li');
    row.style.animationDelay = `${index * 45}ms`;
    const type = document.createElement('b');
    type.textContent = file.name.split('.').pop().toUpperCase();
    const name = document.createElement('span');
    name.textContent = file.name;
    const detail = document.createElement(selected ? 'small' : 'button');
    if (selected) {
      row.classList.toggle('selected', file === selected);
      detail.textContent = file.days ? `${file.days}일 전` : '오늘';
    } else {
      detail.textContent = '폴더 열기 ↗';
      detail.setAttribute('aria-label', `${file.name} 폴더 열기`);
      detail.onclick = () => show(found, file);
    }
    row.append(type, name, detail);
    return row;
  }));
  heading.focus({ preventScroll: true });
  if (matches.getBoundingClientRect().bottom > innerHeight) {
    demo.scrollIntoView({ block: 'nearest', behavior: document.body.classList.contains('moving') ? 'smooth' : 'instant' });
  }
}

function reset() {
  demo.classList.remove('active');
  matches.hidden = true;
  input.value = '';
  input.focus();
}

matches.querySelector('.reset').onclick = reset;
demo.querySelector('form').onsubmit = event => {
  event.preventDefault();
  input.value = input.value.trim() || demo.querySelector('.examples button').textContent;
  search(input.value);
};
for (const example of demo.querySelectorAll('.examples button')) {
  example.onclick = () => {
    input.value = example.textContent;
    search(input.value);
  };
}

const motion = demo.querySelector('.motion');
const preference = matchMedia('(prefers-reduced-motion: reduce)');
function setMotion(enabled) {
  document.body.classList.toggle('moving', enabled);
  motion.textContent = enabled ? 'Ⅱ' : '▷';
  motion.title = enabled ? '애니메이션 일시정지' : '애니메이션 재생';
  motion.setAttribute('aria-label', motion.title);
}
motion.onclick = () => setMotion(!document.body.classList.contains('moving'));
preference.addEventListener('change', () => setMotion(!preference.matches));
setMotion(!preference.matches);
demo.hidden = false;
