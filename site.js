'use strict';
const $ = s => document.querySelector(s);
document.documentElement.classList.add('ready');
const menu = $('#menu'), nav = $('#nav'), links = [...nav.querySelectorAll('a')];
const fr = document.documentElement.lang === 'fr';
function setMenu(open) {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', open);
}
menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
document.addEventListener('click', e => { if (!menu.contains(e.target)) setMenu(false); });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && nav.classList.contains('open')) {setMenu(false); menu.focus();}
});
document.addEventListener('focusin', e => {if (!e.target.closest('header')) setMenu(false);});
const lang = $('.language'), target = lang.getAttribute('href');
const sections = links.map(a => $(a.hash));
let current = -1;
function mark() {
  let selected = 0;
  sections.forEach((s,i) => {if (s.getBoundingClientRect().top <= Math.min(196, innerHeight*.29)) selected = i;});
  if (Math.ceil(scrollY + innerHeight) >= document.documentElement.scrollHeight-4) selected = links.length-1;
  const media = ['cave','multijoint','defence'].find(id => {
    const rect = document.getElementById(id).getBoundingClientRect();
    return location.hash === '#' + id && rect.top < innerHeight / 2 && rect.bottom > 90;
  });
  const hash = media ? '#' + media : (selected ? links[selected].hash : '');
  if (lang.getAttribute('href') !== target + hash) lang.setAttribute('href', target + hash);
  if (current === selected) return;
  if (current >= 0) links[current].removeAttribute('aria-current');
  current = selected;
  links[current].setAttribute('aria-current','location');

}
window.addEventListener('scroll',mark,{passive:true});
window.addEventListener('resize',mark);
window.addEventListener('hashchange',mark);
mark();

// Two sampled surfaces. Keep the centre clear for the name and role.
function drawWaves(){
  const c = $('#wave'), ctx = c.getContext('2d');
  if (!ctx) return;
  const w=c.clientWidth,h=c.clientHeight,dpr=Math.min(devicePixelRatio || 1,2);
  c.width=w*dpr;c.height=h*dpr;ctx.scale(dpr,dpr);
  const mobile=w<681;
  let seed=2178;
  function random(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296;}
  for (const right of [false,true]) {
    const cols=Math.floor(w*(mobile?.078:.052)),rows=mobile?27:48;
    const spread=mobile?.46:.426;
    const color=right?'178,76,41':'6,109,119';
    function point(u,v){
      let x=u*w*spread, y=h*((mobile?.56:.41) + (right?.035:-.012)
        + .19*Math.sin(u*6.7+(right?4.26:3.88)+v*.87) + .061*Math.cos(v*3.3+u*5.2)
        + v*(.14+.047*Math.sin(u*10.1+(right?1:0))) + .05*u);
      return [right?w-x:x,y];
    }
    for(let j=0;j<=rows;j++){
      const v=2*j/rows-1;
      for(let i=0;i<cols;i++){
        const u=(i+.16)/cols;
        const [x,y]=point(u,v);
        const fade=(1-u**1.25)**2*(.68+.3*Math.cos(v*2));
        const a=fade*(.51+.46*random())*(mobile?.68:1);
        ctx.fillStyle='rgba('+color+','+a+')';
        ctx.beginPath();ctx.arc(x,y,(mobile?.66:.86)+.74*random()*(1-u),0,Math.PI*2);ctx.fill();
      }
    }
    for(let k=0;k<8;k++){
      const g=ctx.createLinearGradient(right?w:0,0,right?w*.58:w*.42,0);
      g.addColorStop(0,'rgba('+color+',.32)');g.addColorStop(1,'rgba('+color+',0)');
      ctx.strokeStyle=g;ctx.lineWidth=k===3?1.2:.55;ctx.beginPath();
      for(let j=0;j<145;j++){
        const p=point(j/144,-.97+.28*k);
        if(!j)ctx.moveTo(...p);else ctx.lineTo(...p);
      }
      ctx.stroke();
    }
  }
}
new ResizeObserver(drawWaves).observe($('#wave'));

// Moving the cube is an illustrative geometry exercise, not a replay of a study.
const height=$('#height'), timing=$('#timing'),progress=$('#progress'),run=$('#run'),cube=$('#cube');
const ns='http://www.w3.org/2000/svg';
let positions=[], raf=0, start=0, fraction=0;
function position(t){
  const u = timing.value==='linear'? t : t*t*t*(10+t*(-15+6*t));
  const index = Math.max(0,Math.min(399.9999,u*400)), i=Math.floor(index);
  return positions[i].map((x,k)=>x+(positions[i+1][k]-x)*(index-i));
}
function seek(t){
  fraction=t; progress.value=Math.round(t*1000);
  progress.setAttribute('aria-valuetext', Math.round(t*100)+'%');
  cube.setAttribute('transform','translate('+position(t).join(' ')+')');
}
function path(){
  const h=Number(height.value);
  $('#measure').value=h; $('#bar').setAttribute('y',155-h); $('#bar').setAttribute('height',h);
  const pts=[],lengths=[0];
  for(let i=0;i<=400;i++){
    const u=i/400,x=32+356*u,y=144-(h+25)*Math.sin(Math.PI*u)**2;
    pts.push([x,y]); if(i)lengths.push(lengths[i-1]+Math.hypot(x-pts[i-1][0],y-pts[i-1][1]));
  }
  $('#trail').setAttribute('d','M'+pts.join(' '));
  // Parameterize by distance, so the constant option keeps a uniform path speed.
  let j=0;
  positions=pts.map((_,i)=>{
    const d=i*lengths[400]/400;
    while(j<399 && lengths[j+1]<d) j++;
    return pts[j].map((x,k)=>x+(pts[j+1][k]-x)*(d-lengths[j])/(lengths[j+1]-lengths[j]));
  });
  const marks=$('#markers');marks.replaceChildren();
  for(let i=1;i<12;i++){
    let [x,y]=position(i/12), dot=document.createElementNS(ns,'circle');
    dot.setAttribute('cx',x);dot.setAttribute('cy',y);dot.setAttribute('r',3);marks.appendChild(dot);
  }
  seek(fraction);
}
function pause(){
  cancelAnimationFrame(raf);raf=0;run.classList.remove('playing');
  run.querySelector('span').textContent=fr?'Lecture':'Play';
}
function frame(time){
  seek(Math.min(1,Math.max(0,(time-start)/3100)));
  if(fraction<1)raf=requestAnimationFrame(frame);else pause();
}
run.onclick=()=>{
  if(raf)return pause();
  if(fraction>=1)seek(0);
  start=performance.now()-3100*fraction;
  run.querySelector('span').textContent='Pause';run.classList.add('playing');
  raf=requestAnimationFrame(frame);
};
$('#reset').onclick=()=>{pause();height.value=66;timing.value='ease';fraction=0;path();};
height.oninput=timing.onchange=path;
progress.oninput=()=>{pause();seek(Number(progress.value)/1000);};
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});
path();
const movies=document.querySelectorAll('video');
movies.forEach(v=>v.addEventListener('play',()=>{movies.forEach(other=>{if(other!==v)other.pause();});pause();}));
