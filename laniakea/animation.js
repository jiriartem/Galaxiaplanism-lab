const sky=document.getElementById('sky'),play=document.getElementById('play'),reset=document.getElementById('reset'),seek=document.getElementById('seek'),time=document.getElementById('time'),full=document.getElementById('full');
const christmas=new URLSearchParams(location.search).has('navidad'),duration=christmas?48:36;seek.max=duration;
const mobileQuery=matchMedia('(pointer:coarse), (max-width:600px)');
let mobile=mobileQuery.matches;
const c=sky.getContext('2d'),tau=2*Math.PI,{sin,cos,sqrt}=Math;
let seed=71,R=()=> (seed=seed*16807%2147483647)/2147483647;
const add=(a,b,k=1)=>a.map((v,i)=>v+b[i]*k),mix=(a,b,k)=>add(a,add(b,a,-1),k),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],unit=a=>a.map(v=>v/Math.hypot(...a)),cross=([x,y,z],[X,Y,Z])=>[y*Z-z*Y,z*X-x*Z,x*Y-y*X],smooth=x=>(x=Math.max(0,Math.min(1,x)),x*x*(3-2*x));
let w,h,f,eye,F,U,B;
function project(p){
let x=p[0]-eye[0],y=p[1]-eye[1],z=p[2]-eye[2],d=x*F[0]+y*F[1]+z*F[2];
if(d<.15)return null;
let s=f/d;return [w/2+s*(x*B[0]+y*B[1]+z*B[2]),h/2-s*(x*U[0]+y*U[1]+z*U[2]),s]}
const sprites=['111,220,255','255,192,115','190,157,255','255,248,226','75,110,255','255,139,112'].map(rgb=>{
let a=document.createElement('canvas');a.width=a.height=128;let g=a.getContext('2d'),r=g.createRadialGradient(64,64,0,64,64,64);
for(let [s,v] of [[0,1],[.08,.82],[.23,.38],[.52,.11],[1,0]])r.addColorStop(s,'rgba('+rgb+','+v+')');g.fillStyle=r;g.fillRect(0,0,128,128);return a});
let opacity=1;
function glow(p,r,i,a){if(!p)return;let [x,y,s]=p,q=r*s;if(!Number.isFinite(q)||q<=0||!Number.isFinite(x)||!Number.isFinite(y))return;if(x<-q||y<-q||x>w+q||y>h+q)return;c.globalAlpha=Math.min(1,a)*opacity;c.drawImage(sprites[i],x-q,y-q,2*q,2*q)}
let stars=Array.from({length:6200},()=>{let a=R()*tau,b=R()*2-1,d=sqrt(1-b*b);return [[d*cos(a)*500,b*500,d*sin(a)*500],R(),R()<.8?0:1]});
let tubes=[],discs=[];
function tube(path,radius,color){
let rows=[],n=48;
for(let j=0;j<=n;j++){
let t=j/n,p=path(t),v=unit(add(path(t+.0001),path(t-.0001),-1)),u=unit(cross([0,1,0],v)),b=cross(v,u),r=radius(t);
rows.push(Array.from({length:20},(_,i)=>{let a=tau*i/20;return add(add(p,u,r*cos(a)),b,r*sin(a))}))}
tubes.push([rows,color])}
function galaxy(p,i,r){
let a=i?R()*tau:.45,b=i?.28+R()*1.08:.64,u=[cos(a),sin(a),0],v=[-sin(a)*cos(b),cos(a)*cos(b),sin(b)];
let dust=Array.from({length:i?440:2400},(_,j)=>{let d=R()**.85,angle=(j%3)*tau/3+5*d+(R()+R()-1)*(.65+.25*d);
if(i%6===1)angle=R()*tau; if(i%6===2){angle=R()*tau;d=.78+.15*R()} if(i%6===3){angle=R()*tau;d=R()**1.5} if(i%6===4){angle=(j%2)*Math.PI+4*d+(R()-.5)*.45;if(d<.4)angle=(j%2)*Math.PI+(R()-.5)*.18} if(i%6===5){angle=R()*tau;d*=.65+.35*sin(angle*3+1)**2} return [r*d,angle,(R()+R()-1)*r*.084,(j%7===0?.19:.016+R()*.044)*r,d<.27?1:R()<.27?3:i%3===2?2:0,j%7===0?.07:.32+R()*.62]});
discs.push({p,u,v,r,dust,speed:(i%2?-1:1)*(.29+R()*.24)})}
tube(t=>[0,0,-24+68*t],t=>2.65+1.55*(1-smooth((t-.3)*4)),0);
galaxy([0,0,43],0,1.58);
for(let k=0;k<8;k++){
let a=k*tau/8,z=-4+(k%4)*2;
function branch(t){let l=19*t*t,q=a+1.05*t;return [l*cos(q),l*sin(q),z+34*t]}
tube(branch,t=>2.25-.65*t,k%3);
for(let m=-1;m<=1;m++){
let start=.48+.08*(k%3),end=branch(1),angle=a+1.05+m*.37;
function twig(t){let p=branch(start+(1-start)*t),s=t*t;return add(p,[(20+3*Math.abs(m))*cos(angle)-end[0],(20+3*Math.abs(m))*sin(angle)-end[1],m*5+3*cos(k)],s)}
if(m)tube(twig,t=>1.35-.2*t,k%3);
galaxy(m?twig(1):end,discs.length,1.45+R()*.67)
}}
// Static geometry: compute the orbit spans once instead of in every frame.
const tubeSpans=tubes.map(([rows])=>{
  const centers=rows.map(row=>row.reduce((a,p)=>add(a,p,1/row.length),[0,0,0]));
  let length=0;
  for(let j=1;j<centers.length;j++)length+=Math.hypot(...add(centers[j],centers[j-1],-1));
  const distance=Math.hypot(...add(centers[48],[0,0,43],-1));
  return Math.min(.38,(5.4+distance*.23)/Math.max(1,length));
});
let lineFade=1;
function line(points,color,alpha,width){
c.beginPath();let prev=false;
for(let p of points){if(p){if(prev)c.lineTo(p[0],p[1]);else c.moveTo(p[0],p[1])}prev=!!p}
c.strokeStyle=color;c.globalAlpha=alpha*lineFade;c.lineWidth=width;c.stroke()}
const belt=Array.from({length:1400},()=>[R()*tau,.87+.13*R(),(R()+R()-1)*.067,R()]);
function solar(t,k){
let size=Math.min(w,h)*(.09+.23*smooth((t-27)/3))*(1-.68*smooth((t-30)/6)),tilt=.59+.09*sin(t*.71),roll=-.22+.1*sin(.55*t);
function pos(a,r,z=0,e=.04){
let X=r*(cos(a)-e),Y=r*sin(a)*sqrt(1-e*e),d=1/(1+.18*Y);
let y=Y*tilt+z;
return [w/2+size*d*(X*cos(roll)-y*sin(roll)),h/2+size*d*(X*sin(roll)+y*cos(roll)),d]}
function orbit(r,i){return Array.from({length:121},(_,j)=>pos(tau*j/120,r,.023*sin(tau*j/120+i),i===0?.14:.035))}
glow([w/2,h/2,1],size*1.35,4,.13*k);
for(let [a,r,z,l] of belt){
let [x,y]=pos(a+t*.095/r**1.5,r,z);
c.fillStyle=l>.8?'#fff1c8':'#96ccff';c.globalAlpha=k*(.15+.65*l);let b=.55+l*size*.004;c.fillRect(x,y,b,b)}
let colors=['#d0bfae','#ffca82','#50aeff','#eb7652','#edbd94','#f4d794','#85e3ef','#638cff'];
let bodies=colors.map((color,i)=>{
let r=[.115,.186,.258,.33,.464,.594,.716,.815][i];
line(orbit(r,i),'#a2d8ff',.43*k,1);
let a=[.6,2.4,4.2,5.6,3.3,.3,1.8,4.8][i]+(t-34)*.105/r**1.5;
return {p:pos(a,r,.023*sin(a+i),i===0?.14:.035),color,i,radius:[.009,.014,.015,.011,.044,.035,.025,.024][i]*size}});
bodies.push({p:[w/2,h/2,1],color:'#ffc456',i:-1,radius:size*.045});
for(let {p:[x,y,d],color,i,radius} of bodies.sort((a,b)=>a.p[2]-b.p[2])){
let r=Math.max(i<0?2.4:1.5,radius*d);
if(i<0){glow([x,y,1],size*.18,1,k);glow([x,y,1],size*.09,5,k)}
c.save();c.globalCompositeOperation='source-over';c.globalAlpha=k;
let a=Math.atan2(h/2-y,w/2-x),g=c.createRadialGradient(x+r*.42*cos(a),y+r*.42*sin(a),0,x,y,r);
g.addColorStop(0,'#fffbea');g.addColorStop(.46,color);g.addColorStop(1,i<0?'#ff8b23':'#152035');
c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,tau);c.fill();
if(i===5){c.beginPath();c.ellipse(x,y,1.84*r,.45*r,-.39,0,tau);c.strokeStyle='#ffe0a6';c.lineWidth=r*.21;c.stroke()}
c.restore()}
for(let [start,x,y] of [[31.4,.2,.29],[34.65,.78,.62]]){
let b=t-start,light=Math.exp(-90*b*b)+.52*Math.exp(-52*(b-.31)**2);
glow([w*x,h*y,1],w*.68,2,.34*light);glow([w*x,h*y,1],w*.31,0,.19*light)}
}
function festive(t){
let m=Math.min(w,h),a=smooth((t-36)/3),p=smooth((t-40)/6),cx=w/2,top=h*.13,base=h*.83,H=base-top;
c.save();c.globalCompositeOperation='source-over';c.globalAlpha=a*.94;c.fillStyle='#020410';c.fillRect(0,0,w,h);c.globalCompositeOperation='lighter';
for(let j=0;j<2400;j++){let v=(j*97%2411)/2411,q=j*2.399963+t*.12,rr=m*.38*v,xx=cx+rr*cos(q),yy=top+H*v+rr*.13*sin(q);glow([xx,yy,1],m*(.004+.008*(j%7)/7),j%11===0?1:j%3===0?2:0,a*.48)}
for(let k=0;k<8;k++){let pts=[];for(let j=0;j<=180;j++){let v=j/180,q=v*24+k*tau/8+t*.12;pts.push([cx+m*.38*v*cos(q),top+H*v+m*.05*v*sin(q)])}line(pts,k%2?'#8fead8':'#a9baff',a*.25,1);let v=1-((t*.13+k/8)%1),q=v*24+k*tau/8+t*.12;glow([cx+m*.38*v*cos(q),top+H*v+m*.05*v*sin(q),1],m*.025,k%2?1:0,a)}
for(let j=0;j<700;j++){let v=j/700,q=j%3*tau/3+9*v+t*.3,rr=m*.32*v*p;glow([cx+rr*cos(q),top+H*(.12+.76*v)+rr*.18*sin(q),1],m*.009,j%3,a*p*.75)}
let sr=m*.075*p,tw=.85+.15*sin(t*3);glow([cx,top,1],m*.15,1,a*p*.7*tw);if(sr>0){c.save();c.globalCompositeOperation='source-over';c.globalAlpha=a*p;c.beginPath();for(let j=0;j<10;j++){let q=-Math.PI/2+j*Math.PI/5,r=sr*(j%2?.43:1),x=cx+r*cos(q),y=top+r*sin(q);if(j)c.lineTo(x,y);else c.moveTo(x,y)}c.closePath();let g=c.createLinearGradient(cx-sr,top-sr,cx+sr,top+sr);g.addColorStop(0,'#fff9d6');g.addColorStop(.45,'#ffd56a');g.addColorStop(1,'#c98423');c.fillStyle=g;c.fill();c.strokeStyle='#fff3b1';c.lineWidth=1.2;c.stroke();c.restore();for(let j=0;j<8;j++){let q=j*tau/8+t*.12,r=sr*(1.3+.3*sin(t*2+j));glow([cx+r*cos(q),top+r*sin(q),1],m*.012,1,a*p*(.45+.4*sin(t*3+j)))}}
c.globalCompositeOperation='source-over';c.globalAlpha=a*p;
c.textAlign='center';c.textBaseline='middle';
for(let [symbol,x,y,size] of [['🪐',-.18,.48,.085],['🌍',.17,.65,.065],['👽',-.08,.77,.085],['☄️',.15,.33,.06],['⭐',-.13,.28,.05],['🎁',-.24,1,.085],['🎁',.02,1.02,.09],['🎁',.24,1,.08]]){c.font=size*m+'px sans-serif';c.fillText(symbol,cx+x*m,top+y*H)}
for(let j=0;j<7;j++){let x=cx+m*.24*sin(j*2.4+t*.3),y=top+H*(.35+j*.065),r=m*(.009+j%3*.004);c.fillStyle='#a49c96';c.beginPath();for(let k=0;k<8;k++){let q=k*tau/8,rr=r*(.75+.25*sin(k*7+j));if(k)c.lineTo(x+rr*cos(q),y+rr*sin(q));else c.moveTo(x+rr*cos(q),y+rr*sin(q))}c.closePath();c.fill()}
c.textBaseline='alphabetic';c.fillStyle='#fff0c8';c.font=Math.max(14,m*.045)+'px Georgia';c.textAlign='center';c.fillText('Eguberri on!',cx,h*.91);c.restore();
}
function questions(t){
let a=smooth((t-28)/6),m=Math.min(w,h);if(!a)return;
c.save();c.globalCompositeOperation='source-over';c.font=Math.max(12,m*.035)+'px Georgia';c.textAlign='center';
for(let i=1;i<discs.length;i+=3){let q=project(discs[i].p);if(!q)continue;let [x,y,z]=q;if(x<20||x>w-20||y<30||y>h-35||Math.hypot(x-w/2,y-h/2)<m*.16)continue;
let r=Math.max(8,Math.min(m*.065,discs[i].r*z*1.5));
if(i%2===1){c.globalAlpha=a*.65;c.strokeStyle='#9bdfff';c.lineWidth=1.2;c.beginPath();c.ellipse(x,y,r,r*.87,.25,.25,2.7);c.stroke();c.beginPath();c.ellipse(x,y,r,r*.87,.25,3.35,5.9);c.stroke();glow([x+r*.7,y-r*.55,1],r*.36,0,a*.6)}
c.globalAlpha=a*.78;c.fillStyle='#e6e9ff';c.fillText('?',x+r+9,y-r*.55)}
c.restore();
}
function frame(t){
let rect=sky.getBoundingClientRect(),vw=Math.max(1,rect.width),vh=Math.max(1,rect.height);
let scale=Math.min(mobile?1:1.5,devicePixelRatio||1,1900/vw,Math.sqrt((mobile?550000:2200000)/(vw*vh)));
w=Math.max(1,Math.round(vw*scale));h=Math.max(1,Math.round(vh*scale));if(sky.width!==w||sky.height!==h){sky.width=w;sky.height=h}
f=Math.min(w*.82,h*.99);if(mobile)f*=.82;
let zoom=smooth((t-3)/10),back=smooth((t-16)/18),orbit=.18*sin(t*.31),dist=Math.max(82,84*f/w,69*f/h);
eye=mix([dist*cos(orbit),dist*sin(orbit),-12],[0,0,38.7],zoom);eye[2]-=back*57;
let target=mix([0,0,10],[0,0,43],smooth((t-3)/7));
F=unit(add(target,eye,-1));B=unit(cross([0,1,0],F));U=cross(F,B);
c.globalCompositeOperation='source-over';c.globalAlpha=1;c.fillStyle='#020410';c.fillRect(0,0,w,h);c.globalCompositeOperation='lighter';
glow([w*.42,h*.46,1],w*.68,4,.14);glow([w*.78,h*.65,1],w*.45,2,.07);
for(let si=0;si<stars.length;si+=mobile?3:1){let [p,l,i]=stars[si];let q=project(p);if(!q)continue;c.globalAlpha=.16+.72*l;c.fillStyle='#d5eaff';c.fillRect(q[0],q[1],.5+l*scale,.5+l*scale);if(l>.91)glow([q[0],q[1],1],5*scale,i,.45)}
lineFade=1-.84*smooth((t-29)/7);
for(let [rows,col] of tubes){
let grid=rows.map(row=>row.map(project)),color=['#69dbff','#a594ff','#589aff'][col];
for(let i=0;i<20;i+=mobile?2:1){let pts=grid.map(row=>row[i]);line(pts,color,.032,5);line(pts,color,i%5?.107:.32,1);
let j=(t*4+i*7)%46|0;line(pts.slice(j,j+3),color,.36,1.2)}
for(let j=0;j<49;j+=4)line([...grid[j],grid[j][0]],color,j===48?.43:.1,1)}
// Local orbital excursions near each terminal galaxy, not transit along the entire filament.
let travel=smooth((t-16)/18);
for(let [idx,[rows,col]] of tubes.entries()){
const span=tubeSpans[idx];
let phase=t*.48+idx*.73;
let v=1-span*(.06+.86*travel+.08*sin(phase));
let j=Math.min(47,Math.floor(v*48)),k=v*48-j;
let a=((t*(1.1+idx%4*.19)+idx*2.7)%20+20)%20,i=Math.floor(a),i2=(i+1)%20;
let p=mix(mix(rows[j][i],rows[j][i2],a-i),mix(rows[j+1][i],rows[j+1][i2],a-i),k);
let q=project(p);if(q&&t>15){let trail=[];for(let n=0;n<12;n++){let vv=Math.min(1,v+n*.004),jj=Math.min(47,Math.floor(vv*48)),kk=vv*48-jj;trail.push(project(mix(rows[jj][i],rows[jj+1][i],kk)))}line(trail,idx%2?'#ffc68a':'#a0f4ff',.65*smooth((t-15)/2),2);let r=Math.max(3,Math.min(18,q[2]*.19));glow([q[0],q[1],1],r*3,idx%2?1:0,.9*smooth((t-15)/2)*(1-smooth((t-29)/7)));glow([q[0],q[1],1],r,3,.95*smooth((t-15)/2)*(1-smooth((t-29)/7)))}
}
lineFade=1;
let reveal=smooth((t-26)/5);
for(let [index,{p,u,v,r,dust,speed}] of discs.entries()){
opacity=index?1-.78*smooth((t-29)/7):1-reveal;
if(!opacity)continue;
let q=project(p);if(!q)continue;
glow(q,r*1.7,4,.44);glow(q,r*.65,1,.76);
for(let di=0;di<dust.length;di+=mobile?4:1){let [d,a,z,size,i,alpha]=dust[di];
let ang=a+t*speed,dx=d*cos(ang),dy=d*sin(ang)*(index%6===3?.48:index%6===1?.78:1),s=project([p[0]+u[0]*dx+v[0]*dy,p[1]+u[1]*dx+v[1]*dy,p[2]+v[2]*dy+z]);
if(s)glow(s,Math.max(size,1.35/s[2]),i,alpha)}
glow(q,r*.28,3,1);glow(q,r*.13,3,1);
// Each moving light follows a distinct spiral in its galaxy's own plane.
const id=index,period=6.4+((id*17)%23)*.145;
const phase=t/period+id*.381966,head=(.5-.5*cos(tau*phase))*(1-smooth((t-16)/12))+.96*smooth((t-16)/12);
const turns=1.28+((id*7+6)%13)*.075,sign=id%3===1?-1:1;
const extent=r*(1.16+.065*((id*3)%5)),power=.84+.075*((id*5)%7);
const tint=['#ffab47','#63ffdd','#ff83c6','#ffe479','#aa92ff'][id%5];
function spiral(x){
let angle=id*2.4+t*speed+sign*tau*turns*x;
let radius=extent*x**power;if(id%6===2)radius=extent*(.78+.12*x);if(id%6===1||id%6===3)angle=id+t*speed+tau*x;
return project(add(add(p,u,radius*cos(angle)),v,radius*sin(angle)*(id%6===3?.35:id%6===1?.7:1)))}
const pixels=r*q[2],width=Math.max(1.15,Math.min(3.2,pixels*.018));
const steps=mobile?36:pixels>90?150:72;
const path=Array.from({length:steps+1},(_,j)=>spiral(j/steps));
c.save();c.globalCompositeOperation='source-over';c.lineJoin='round';c.lineCap='round';
line(path,'#090d24',.72*opacity,width*2.6);
line(path,tint,.64*opacity,width);
for(let k=0;k<8;k++){
let trail=[];
for(let j=0;j<=10;j++){
let x=.5-.5*cos(tau*(phase-(k+j/10)*.048));
trail.push(spiral(x))}
line(trail,tint,opacity*(1-k/9),width*1.65)}
let point=spiral(head);
if(point){
let size=Math.max(2.6,Math.min(13,pixels*.042)),pulse=.5+.5*cos(t*(4+id%4)+id);
let xy=[point[0],point[1],1];
c.globalAlpha=opacity;c.fillStyle='#141329';c.beginPath();c.arc(xy[0],xy[1],size*1.28,0,tau);c.fill();
c.fillStyle=tint;c.beginPath();c.arc(xy[0],xy[1],size,0,tau);c.fill();
c.globalCompositeOperation='lighter';glow(xy,size*(3+2*pulse),id%2?0:1,.45+.54*pulse);
glow(xy,size*1.8,3,.75)}
c.restore();
}
opacity=1;questions(t);if(reveal){solar(t,reveal)}if(christmas&&t>36)festive(t);
seek.value=t;time.textContent=Math.floor(t)+' / '+duration+' s';document.getElementById('render-status').hidden=false;document.getElementById('render-status').textContent='Laniakea · '+Math.floor(t)+' / '+duration+' s';}
const mode=document.createElement('a');mode.className='back-home';mode.style.left='auto';mode.style.right='10px';mode.href=christmas?'./':'?navidad';mode.textContent=christmas?'Versión original':'Eguberri';document.body.append(mode);
let t=0,last=performance.now(),run=true,timer,raf=null,bar=document.querySelector('footer');
function show(){
  bar.className='on';
  clearTimeout(timer);
  if(run)timer=setTimeout(()=>bar.className='',2100);
}
function cancelFrame(){
  if(raf!==null)cancelAnimationFrame(raf);
  raf=null;
}
function schedule(){
  if(run&&!document.hidden&&raf===null)raf=requestAnimationFrame(tick);
}
function setPlaying(next){
  run=next;
  play.textContent=run?'Pausa':t>=duration?'Repetir':'Reproducir';
  if(run){last=performance.now();schedule()}
  else cancelFrame();
  show();
}
function toggle(){
  if(!run&&t>=duration){t=0;frame(t)}
  setPlaying(!run);
}
function tick(now){
  raf=null;
  if(!run||document.hidden)return;
  if(mobile&&now-last<32){schedule();return}
  t=Math.min(duration,t+Math.min(.25,Math.max(0,(now-last)/1000)));
  last=now;
  frame(t);
  if(t>=duration)setPlaying(false);
  else schedule();
}
play.onclick=toggle;
reset.onclick=()=>{t=0;frame(t);setPlaying(true)};
seek.oninput=()=>{
  t=+seek.value;
  last=performance.now();
  frame(t);
  if(t>=duration)setPlaying(false);
  else if(!run)play.textContent='Reproducir';
  show();
};
full.hidden=!document.documentElement.requestFullscreen;
full.onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch(e){show()}};
window.onpointermove=show;
window.onpointerdown=show;
function resize(){
  mobile=mobileQuery.matches;
  if(!run&&!document.hidden)frame(t);
}
window.addEventListener('resize',resize);
window.visualViewport?.addEventListener('resize',resize);
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){cancelFrame();return}
  last=performance.now();
  if(run)schedule();
  else frame(t);
});
window.onkeydown=e=>{
  if(e.code==='Space'&&!e.repeat&&!e.target.closest?.('button,input,select,textarea,a')){
    e.preventDefault();toggle();
  }
};
show();frame(0);last=performance.now();schedule();
