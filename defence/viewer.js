'use strict';
const byId = id => document.getElementById(id);
const view = byId('view'), stage = byId('stage');
const slides = Array.from(stage.children), count = slides.length;
const jump = byId('jump'), full = byId('full');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let current = -1;

if (new URLSearchParams(location.search).get('from') === 'fr') {
  byId('back').href = '../fr.html#defence';
  byId('back').setAttribute('aria-label','Retour à la galerie de recherche');
  byId('back').title = 'Galerie de recherche';
}
function fit() {
  const scale = Math.min(view.clientWidth / 1920, view.clientHeight / 1080);
  stage.style.transform = 'scale(' + scale + ') translate(-50%, -50%)';
}
window.addEventListener('resize', fit);
document.addEventListener('fullscreenchange', fit);
fit();

function prepare(slide) {
  if (!slide) return;
  for (const image of slide.querySelectorAll('img[data-file]:not([src])')) image.src = image.dataset.file;
  for (const video of slide.querySelectorAll('video[data-poster]:not([poster])')) video.poster = video.dataset.poster;
}
function title(slide, i) {
  return slide.querySelector('h2, h1')?.textContent.trim() || (i === count - 1 ? 'Thank you' : 'Slide ' + (i + 1));
}
slides.forEach((s,i) => {
  jump.add(new Option((i+1) + ' · ' + title(s, i), i));
  s.setAttribute('aria-label', 'Slide ' + (i+1) + ' of ' + count);
});
function appearance(element) {
  const c = getComputedStyle(element);
  return {left:c.left,top:c.top,width:c.width,height:c.height,fontSize:c.fontSize,
    color:c.color,borderColor:c.borderTopColor,backgroundColor:c.backgroundColor,borderRadius:c.borderTopLeftRadius};
}
function show(index) {
  if (!Number.isInteger(index) || index < 0 || index >= count || index === current) return;
  const old = slides[current], slide = slides[index];
  const before = new Map();
  if (old) {
    if (!reduced.matches) for (const step of old.querySelectorAll('[data-step]')) {
      before.set(step.dataset.step, appearance(step));
    }
    old.querySelectorAll('video').forEach(v => v.pause());
    old.classList.remove('on');
  }
  current = index;
  prepare(slide);
  slide.classList.add('on');
  for (const step of slide.querySelectorAll('[data-step]')) {
    const start = before.get(step.dataset.step);
    if (!start || !step.animate) continue;
    const end = appearance(step);
    if (JSON.stringify(start) !== JSON.stringify(end))
      step.animate([start, end], {duration:1100, easing:'cubic-bezier(.65,0,.35,1)'});
  }
  byId('prev').disabled = index === 0;
  byId('next').disabled = index === count-1;
  byId('cnt').textContent = (index+1) + ' / ' + count;
  byId('ttl').textContent = title(slide,index);
  byId('prog').style.width = (index+1) / count * 100 + '%';
  jump.value = String(index);
  const marker = '#s' + (index+1);
  if (location.hash !== marker) history.replaceState(null, '', marker);
  for (const v of slide.querySelectorAll('video[data-file]')) {
    if (!v.hasAttribute('src')) v.src = v.dataset.file;
    v.defaultPlaybackRate = v.playbackRate = Number(v.dataset.cur || v.dataset.rate) || 1;
    if (!reduced.matches) v.play().catch(() => {});
  }
  prepare(slides[index+1]);
  prepare(slides[index-1]);
}
function fromURL() {
  const n = Number(/^#s(\d+)$/.exec(location.hash)?.[1]);
  show(n >= 1 && n <= count ? n-1 : 0);
}
byId('next').onclick = () => show(current+1);
byId('prev').onclick = () => show(current-1);
jump.onchange = () => {show(Number(jump.value)); jump.blur();};
if (!document.fullscreenEnabled) full.hidden = true;
full.onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch { full.hidden = true; }
};
window.addEventListener('keydown', e => {
  if (e.target.closest('select, video') || e.altKey || e.ctrlKey || e.metaKey) return;
  const key = e.key;
  if (key === 'ArrowRight' || key === 'PageDown' || (key === ' ' && !e.target.closest('button,a'))) show(current+1);
  else if (key === 'ArrowLeft' || key === 'PageUp') show(current-1);
  else if (key === 'Home') show(0);
  else if (key === 'End') show(count-1);
  else if (key.toLowerCase() === 'f' && !full.hidden) full.click();
  else return;
  e.preventDefault();
});
stage.addEventListener('click', e => {
  const button = e.target.closest('.vs button');
  if (!button) return;
  const v = button.closest('.vp').querySelector('video');
  v.dataset.cur = button.dataset.r;
  v.defaultPlaybackRate = v.playbackRate = Number(button.dataset.r);
  button.parentNode.querySelectorAll('button').forEach(b => b.classList.toggle('on',b===button));
});
let touch = null;
view.addEventListener('touchstart', e => {
  touch = e.touches.length === 1 && !e.target.closest('video,button,a') ? e.touches[0] : null;
}, {passive:true});
view.addEventListener('touchend', e => {
  if (!touch || e.touches.length || (window.visualViewport?.scale || 1) > 1.05) return;
  const dx = e.changedTouches[0].clientX - touch.clientX, dy = e.changedTouches[0].clientY - touch.clientY;
  touch = null;
  if (Math.abs(dx) > Math.max(48, 1.6*Math.abs(dy))) show(current + (dx<0 ? 1 : -1));
}, {passive:true});
window.addEventListener('hashchange', fromURL);
fromURL();
