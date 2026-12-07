/* Variant viewer: local illustration while loading, real cubing.js 3D/2D when ready. */
const VARIANT_IDS = ['pyraminx','skewb','megaminx','square1','clock','fto','kilominx','gigaminx'];
const variantSupports = id => VARIANT_IDS.includes(id);
const variantDelay = ms => new Promise(resolve=>setTimeout(resolve,ms));
function variantTimeout(promise,ms,message){let timer;return Promise.race([promise,new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error(message)),ms);})]).finally(()=>clearTimeout(timer));}
let variantModulesPromise;
function variantModules(){
 if(!variantModulesPromise)variantModulesPromise=Promise.all([
  import('https://cdn.cubing.net/v0/js/cubing/alg'),
  import('https://cdn.cubing.net/v0/js/cubing/twisty'),
  import('https://cdn.cubing.net/v0/js/cubing/puzzles')
 ]).then(([alg,twisty,puzzles])=>({...alg,TwistyPlayer:twisty.TwistyPlayer,puzzles:puzzles.puzzles})).catch(e=>{variantModulesPromise=null;throw e;});
 return variantTimeout(variantModulesPromise,12000,'Không tải được thư viện mô hình.');
}
function variantHasWebGL(){
 try{const c=document.createElement('canvas'),gl=c.getContext('webgl2')||c.getContext('webgl');if(!gl)return false;gl.getExtension('WEBGL_lose_context')?.loseContext();return true;}catch{return false;}
}
function variantSurfaces(root){
 const out=[],seen=new Set();function visit(node){if(!node||seen.has(node))return;seen.add(node);
  if(node.nodeType===1&&['canvas','svg'].includes(node.localName))out.push(node);
  if(node.shadowRoot)visit(node.shadowRoot);if(node.shadow)visit(node.shadow);
  for(const child of node.children||[])visit(child);
 }visit(root);return out;
}
function variantSurfaceVisible(surface,format){
 const b=surface.getBoundingClientRect();if(b.width<64||b.height<64)return false;
 if(format==='2D')return surface.localName==='svg'&&surface.querySelectorAll('path,polygon,rect,circle,use').length>=8;
 if(surface.localName!=='canvas'||surface.width<64||surface.height<64)return false;
 // Sample the painted surface, not simply the existence of an empty canvas.
 try{const c=document.createElement('canvas');c.width=c.height=20;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(surface,0,0,20,20);const d=x.getImageData(0,0,20,20).data;let colored=0;for(let i=0;i<d.length;i+=4)if(d[i+3]>100&&Math.max(d[i],d[i+1],d[i+2])-Math.min(d[i],d[i+1],d[i+2])>24)colored++;return colored>=4;}catch{return false;}
}
async function variantWaitForSurface(player,format,isCurrent){
 const until=Date.now()+8500;
 while(Date.now()<until){if(!isCurrent())throw Error('Đã đổi loại Rubik.');if(variantSurfaces(player).some(s=>variantSurfaceVisible(s,format)))return;await variantDelay(160);}
 throw Error('Mô hình '+format+' chưa vẽ được.');
}
function variantRemovePlayers(stage){for(const player of stage.querySelectorAll('twisty-player')){try{player.pause();}catch{}player.remove();}}
function variantPreview(id){
 const colors=['#16b978','#f8ca35','#3188ef','#f04b52','#f79035','#aa69d8','#ecedf4','#20b8c5'];
 const P=(x,y)=>[x,y], mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
 const pointString=pts=>pts.map(p=>p.map(x=>Math.round(x*10)/10).join(',')).join(' ');
 let shapes='';
 function tile(points,color){shapes+='<polygon points="'+pointString(points)+'" fill="url(#rk-v-'+color+')" stroke="#152336" stroke-width="2.4" stroke-linejoin="round"/>';}
 function tri(a,b,c,k=3,color=0){const at=(i,j)=>a.map((v,t)=>v+(b[t]-v)*i/k+(c[t]-v)*j/k);
  for(let i=0;i<k;i++)for(let j=0;j<k-i;j++){tile([at(i,j),at(i+1,j),at(i,j+1)],color);if(i+j<k-1)tile([at(i+1,j),at(i+1,j+1),at(i,j+1)],color);}
 }
 function face(q,color){const mid=q.map((a,i)=>mix(a,q[(i+1)%q.length],.5));tile(q,color);if(q.length===4){tile(mid,color);for(let i=0;i<4;i++)tile([q[i],mid[i],mid[(i+3)%4]],color);}}
 function pent(cx,cy,r,angle){return Array.from({length:5},(_,i)=>P(cx+r*Math.cos(angle+i*2*Math.PI/5),cy+r*Math.sin(angle+i*2*Math.PI/5)));}
 function pentFace(q,color){const c=q.reduce((a,p)=>[a[0]+p[0]/5,a[1]+p[1]/5],[0,0]),inner=q.map(p=>mix(c,p,.43));tile(q,color);tile(inner,color);for(let i=0;i<5;i++){let j=(i+1)%5;tile([q[i],q[j],inner[j],inner[i]],color);}}
 if(id==='pyraminx'){let a=P(151,21),b=P(37,218),c=P(252,218),d=P(304,142);tri(a,c,d,3,1);tri(a,b,c,3,0);}
 else if(id==='fto'){let t=P(169,22),l=P(46,111),r=P(286,112),b=P(171,236),m=P(169,128);tri(t,l,m,3,6);tri(t,m,r,3,1);tri(l,b,m,3,0);tri(m,b,r,3,3);}
 else if(id==='skewb'){let a=P(165,25),b=P(279,84),c=P(165,141),d=P(51,84),e=P(51,192),f=P(165,250),g=P(279,192);face([a,b,c,d],6);face([d,c,f,e],0);face([c,b,g,f],3);}
 else if(['megaminx','kilominx','gigaminx'].includes(id)){let q=pent(165,132,62,-Math.PI/2);for(let i=0;i<5;i++){let a=q[i],b=q[(i+1)%5],dx=b[0]-a[0],dy=b[1]-a[1],den=dx*dx+dy*dy;let refl=p=>{let t=((p[0]-a[0])*dx+(p[1]-a[1])*dy)/den;return [2*(a[0]+t*dx)-p[0],2*(a[1]+t*dy)-p[1]];};pentFace(q.map(refl),[1,2,3,4,5][i]);}pentFace(q,0);}
 else if(id==='square1'){let top=[P(70,62),P(166,28),P(262,62),P(294,117),P(262,160),P(166,193),P(70,160),P(38,117)];tile(top,1);for(let i=0;i<8;i++)tile([P(166,111),top[i],top[(i+1)%8]],1);tile([top[4],top[5],P(166,239),P(262,206)],3);tile([top[5],top[6],P(70,206),P(166,239)],0);tile([top[6],top[7],P(38,163),P(70,206)],0);tile([top[3],top[4],P(262,206),P(294,163)],3);}
 else if(id==='clock'){for(let side=0;side<2;side++){let x=side?177:30;shapes+='<rect x="'+x+'" y="53" width="124" height="154" rx="20" fill="url(#rk-v-'+(side?1:2)+')" stroke="#152336" stroke-width="3"/>';for(let r=0;r<3;r++)for(let c=0;c<3;c++){let a=x+23+c*39,b=84+r*46;shapes+='<circle cx="'+a+'" cy="'+b+'" r="16" fill="#f3f6fd" stroke="#1b2b42" stroke-width="2"/><path d="M'+a+' '+(b+1)+' L'+a+' '+(b-11)+'" stroke="#192337" stroke-width="3" stroke-linecap="round"/><circle cx="'+a+'" cy="'+b+'" r="2.5" fill="#192337"/>';}}}
 else return '';
 const gradients=colors.map((c,i)=>'<linearGradient id="rk-v-'+i+'" x1="0" y1="0" x2=".8" y2="1"><stop stop-color="#fff" stop-opacity=".85"/><stop offset=".24" stop-color="'+c+'"/><stop offset="1" stop-color="'+c+'"/></linearGradient>').join('');
 return '<svg class="variant-illustration" viewBox="0 0 330 270" role="img" aria-label="Hình minh họa loại Rubik"><defs>'+gradients+'<radialGradient id="rk-v-shadow"><stop stop-color="#253653" stop-opacity=".25"/><stop offset="1" stop-color="#253653" stop-opacity="0"/></radialGradient></defs><ellipse cx="166" cy="252" rx="140" ry="15" fill="url(#rk-v-shadow)"/>'+shapes+'</svg>';
}
function showVariantPreview(fallback,id,name,message,retry){
 fallback.hidden=false;fallback.replaceChildren();let art=document.createElement('div');art.className='variant-art';art.innerHTML=variantPreview(id);if(art.firstChild)fallback.append(art);
 let title=document.createElement('strong');title.textContent=name;fallback.append(title);
 let caption=document.createElement('span');caption.className='variant-caption';caption.textContent=message;fallback.append(caption);
 if(retry){let b=document.createElement('button');b.type='button';b.textContent='↻ Thử tải lại mô hình';b.onclick=retry;fallback.append(b);}
}
/* Glossy plastic / stickers, shared by GPU and CPU depth renderers. */
function glossySticker(p,quad,hex,unit,bias){
 const q=p.inner,base=hex(p.color),mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
 const shade=.79+.21*Math.max(0,Math.min(1,p.light));
 const tone=(mul,white=0)=>base.map(v=>Math.max(0,Math.min(unit,v*shade*mul+(unit-v*shade*mul)*white)));
 quad(p.points,[17,24,36].map(x=>x*unit/255));
 quad(q,tone(.91),bias);
 if(p.inner!==p.points&&n<=7){
  const center=q.reduce((a,v)=>a.map((x,i)=>x+v[i]/4),[0,0,0]);
  const inset=q.map(v=>mix(v,center,.15));
  quad(inset,tone(1),bias*2);
  let top=0;for(let i=1;i<4;i++)if(q[i][1]+q[(i+1)%4][1]>q[top][1]+q[(top+1)%4][1])top=i;
  for(let i=0;i<4;i++){let j=(i+1)%4;quad([q[i],q[j],inset[j],inset[i]],i===top?tone(1,.32):i===(top+2)%4?tone(.73):tone(.96,.06),bias*2);}
  let j=(top+1)%4,k=(j+1)%4,l=(top+3)%4;
  quad([inset[top],inset[j],mix(inset[j],inset[k],.17),mix(inset[top],inset[l],.17)],tone(1,.14),bias*3);
 }
 if(p.active){for(let i=0;i<4;i++){let j=(i+1)%4,k=(i+3)%4,l=(j+1)%4;quad([q[i],q[j],mix(q[j],q[l],.045),mix(q[i],q[k],.045)],[.95*unit,.97*unit,unit],bias*4);}}
}
