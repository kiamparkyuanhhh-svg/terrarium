const STORAGE_KEY='terrarium_v3';
let dragState=null,zTop=100;
const originalPos={};

let actx=null;
function ensureAudio(){if(!actx)actx=new(window.AudioContext||window.webkitAudioContext)();}
function tone(f,d){
  ensureAudio();
  const o=actx.createOscillator(),g=actx.createGain();
  o.connect(g);g.connect(actx.destination);
  o.type='sine';o.frequency.value=f;
  g.gain.setValueAtTime(0.14,actx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001,actx.currentTime+d);
  o.start();o.stop(actx.currentTime+d);
}

function showStatus(msg,clr='#4a8c3f'){
  const el=document.getElementById('status');
  el.textContent=msg;el.style.color=clr;
  clearTimeout(el._t);el._t=setTimeout(()=>el.textContent='',2200);
}

function storeOriginals(){
  document.querySelectorAll('.plant').forEach(pl=>{
    const r=pl.getBoundingClientRect();
    originalPos[pl.id]={left:r.left,top:r.top};
  });
}

function toFixed(pl){
  const r=pl.getBoundingClientRect();
  pl.style.position='fixed';pl.style.left=r.left+'px';pl.style.top=r.top+'px';
  pl.style.width='70px';pl.style.height='70px';pl.style.margin='0';
}

function clamp(pl,nx,ny,cb){
  const jr=document.getElementById('terrarium').getBoundingClientRect();
  const pw=pl.offsetWidth,ph=pl.offsetHeight;
  const cx=nx+pw/2,cy=ny+ph/2;
  if(cx>jr.left&&cx<jr.right){
    nx=Math.max(jr.left,Math.min(nx,jr.right-pw));
    ny=Math.max(jr.top,Math.min(ny,jr.bottom-ph));
  }
  cb(nx,ny);
}

function startDrag(e){
  e.preventDefault();
  const pl=e.currentTarget;
  if(pl.style.position!=='fixed')toFixed(pl);
  tone(520,0.13);
  pl.classList.add('dragging');pl.style.zIndex=++zTop;
  dragState={pl,sx:e.clientX,sy:e.clientY,ox:parseFloat(pl.style.left),oy:parseFloat(pl.style.top)};
  document.addEventListener('mousemove',doDrag);
  document.addEventListener('mouseup',endDrag);
}
function doDrag(e){
  if(!dragState)return;
  const {pl,sx,sy,ox,oy}=dragState;
  clamp(pl,ox+e.clientX-sx,oy+e.clientY-sy,(cx,cy)=>{pl.style.left=cx+'px';pl.style.top=cy+'px';});
}
function endDrag(){
  if(!dragState)return;
  dragState.pl.classList.remove('dragging');tone(310,0.2);
  dragState=null;
  document.removeEventListener('mousemove',doDrag);
  document.removeEventListener('mouseup',endDrag);
}

function startTouch(e){
  const t=e.touches[0],pl=e.currentTarget;
  if(pl.style.position!=='fixed')toFixed(pl);
  tone(520,0.13);pl.classList.add('dragging');pl.style.zIndex=++zTop;
  dragState={pl,sx:t.clientX,sy:t.clientY,ox:parseFloat(pl.style.left),oy:parseFloat(pl.style.top)};
  pl.addEventListener('touchmove',doTouch,{passive:false});
  pl.addEventListener('touchend',endTouch,{once:true});
}
function doTouch(e){
  e.preventDefault();if(!dragState)return;
  const t=e.touches[0],{pl,sx,sy,ox,oy}=dragState;
  clamp(pl,ox+t.clientX-sx,oy+t.clientY-sy,(cx,cy)=>{pl.style.left=cx+'px';pl.style.top=cy+'px';});
}
function endTouch(){
  if(!dragState)return;
  dragState.pl.classList.remove('dragging');tone(310,0.2);dragState=null;
}

function bringFront(e){
  const pl=e.currentTarget;
  document.querySelectorAll('.plant.front').forEach(p=>p.classList.remove('front'));
  pl.classList.add('front');pl.style.zIndex=++zTop;
}

document.getElementById('btn-reset').addEventListener('click',()=>{
  document.querySelectorAll('.plant').forEach(pl=>{
    const o=originalPos[pl.id];if(!o)return;
    pl.style.position='fixed';pl.style.left=o.left+'px';pl.style.top=o.top+'px';
    pl.style.width='70px';pl.style.height='70px';pl.style.margin='0';
    pl.style.transition='left 1s ease,top 1s ease';pl.style.zIndex='2';
    setTimeout(()=>{
      pl.style.position='';pl.style.left='';pl.style.top='';
      pl.style.width='';pl.style.height='';pl.style.margin='';
      pl.style.transition='';pl.classList.remove('front','dragging');
    },1050);
  });
  showStatus('Plants reset!');
});

document.getElementById('btn-save').addEventListener('click',()=>{
  const data={};
  document.querySelectorAll('.plant').forEach(pl=>{
    if(pl.style.left)data[pl.id]={left:pl.style.left,top:pl.style.top,pos:pl.style.position||'fixed'};
  });
  localStorage.setItem(STORAGE_KEY,JSON.stringify(data));
  showStatus('Positions saved!');
});
document.getElementById('btn-clear').addEventListener('click',()=>{
  localStorage.removeItem(STORAGE_KEY);showStatus('Save cleared!','#c0392b');
});

function loadSaved(){
  const raw=localStorage.getItem(STORAGE_KEY);if(!raw)return;
  try{
    const d=JSON.parse(raw);
    Object.entries(d).forEach(([id,v])=>{
      const pl=document.getElementById(id);if(!pl)return;
      pl.style.position=v.pos;pl.style.left=v.left;pl.style.top=v.top;
      pl.style.width='70px';pl.style.height='70px';pl.style.margin='0';
    });
  }catch(err){}
}

document.querySelectorAll('.plant').forEach(pl=>{
  pl.addEventListener('mousedown',startDrag);
  pl.addEventListener('touchstart',startTouch,{passive:true});
  pl.addEventListener('dblclick',bringFront);
  pl.addEventListener('dragstart',e=>e.preventDefault());
});

setTimeout(storeOriginals,200);
loadSaved();
