const stage = document.querySelector('.slides');
const slides = [...stage.children];
const videos = slides.map(slide => slide.querySelector('video'));
const tabs = [...document.querySelectorAll('.products button')];
const play = document.querySelector('.play');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let playing = !reduced.matches;
let active = 0;
let advance;

function sync() {
	clearTimeout(advance);
	const video = videos[active];
	play.setAttribute('aria-label', playing ? '자동 재생 일시정지' : '자동 재생 시작');
	play.querySelector('path').setAttribute('d', playing ? 'M9 6v12m6-12v12' : 'M7 5v14l11-7Z');
	if (!playing || document.hidden) {
		video.pause();
	} else if (video.ended || video.error) {
		// Don't move a link out from under someone reading it or using the keyboard.
		const overLink = matchMedia('(hover: hover)').matches && stage.querySelector('a:hover');
		if (!stage.matches(':focus-within') && !overLink) {
			advance = setTimeout(() => select(active + 1), video.error ? 8500 : 1400);
		}
	} else {
		video.play().catch(error => {
			if (video !== videos[active] || error.name === 'AbortError') return;
			if (!video.error) playing = false;
			sync();
		});
	}
}

function select(index) {
	const next = (index + slides.length) % slides.length;
	stage.classList.toggle('backward', index < active);
	active = next;
	slides.forEach((slide, i) => {
		slide.inert = i !== active;
		slide.classList.toggle('current', i === active);
		tabs[i].setAttribute('aria-pressed', String(i === active));
		if (i !== active) {
			videos[i].pause();
			videos[i].classList.remove('visible');
			if (videos[i].currentTime) videos[i].currentTime = 0;
			tabs[i].style.removeProperty('--played');
		}
	});
	sync();
}

videos.forEach((video, i) => {
	video.addEventListener('playing', () => video.classList.toggle('visible', i === active));
	video.addEventListener('timeupdate', () => {
		if (i === active && video.duration) tabs[i].style.setProperty('--played', video.currentTime / video.duration);
	});
	video.addEventListener('ended', () => { if (i === active) sync(); });
	tabs[i].onclick = () => {
		if (i === active && video.ended) video.currentTime = 0;
		select(i);
	};
});
play.onclick = () => {
	playing = !playing;
	if (playing && videos[active].ended) videos[active].currentTime = 0;
	sync();
};
document.querySelector('.prev').onclick = () => select(active - 1);
document.querySelector('.next').onclick = () => select(active + 1);
document.querySelector('.products').onkeydown = event => {
	if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
	event.preventDefault();
	select(active + (event.key === 'ArrowRight' ? 1 : -1));
	tabs[active].focus();
};
let start;
stage.addEventListener('touchstart', event => { start = event.touches.length === 1 ? event.touches[0] : null; }, { passive: true });
stage.addEventListener('touchend', event => {
	if (!start) return;
	const dx = event.changedTouches[0].clientX - start.clientX;
	const dy = event.changedTouches[0].clientY - start.clientY;
	if (Math.abs(dx) > Math.max(48, Math.abs(dy) * 1.5)) select(active + Math.sign(-dx));
}, { passive: true });
stage.addEventListener('focusin', () => clearTimeout(advance));
stage.addEventListener('focusout', () => setTimeout(sync));
for (const link of stage.querySelectorAll('a')) {
	link.addEventListener('pointerenter', event => {
		if (event.pointerType === 'mouse') clearTimeout(advance);
	});
	link.addEventListener('pointerleave', sync);
}
document.addEventListener('visibilitychange', sync);
reduced.addEventListener('change', () => { playing = !reduced.matches; sync(); });
select(0);
stage.classList.add('ready');
document.querySelector('.controls').hidden = false;
document.querySelector('.products').hidden = false;
