// Rešetka u metrima. Konveksne ćelije i otisci. Bez zavisnosti.
function area(p){return Math.abs(p.reduce((s,[x,y],i)=>s+x*p[(i+1)%p.length][1]-y*p[(i+1)%p.length][0],0)/2)}
function clip(p,q){
 for(let i=0;i<q.length&&p.length;i++){
  const [x,y]=q[i],[u,v]=q[(i+1)%q.length],side=([a,b])=>(u-x)*(b-y)-(v-y)*(a-x),out=[];
  p.forEach((a,j)=>{let b=p[(j+1)%p.length],s=side(a),t=side(b);
   if(s>=0)out.push(a);
   if((s>=0)!=(t>=0))out.push(a.map((w,k)=>w+s/(s-t)*(b[k]-w)))});
  p=out
 }return p
}
function grid(nodes,h,hex,dx=0,dy=0){
 let r=hex?h*Math.sqrt(2/(3*Math.sqrt(3))):h/Math.sqrt(2),sx=hex?1.5*r:h,sy=hex?Math.sqrt(3)*r:h,cells=[];
 for(let i=-Math.ceil(165/sx);i<=Math.ceil(165/sx);i++)for(let j=-Math.ceil(150/sy);j<=Math.ceil(150/sy);j++){
  let x=i*sx+dx,y=(j+(hex&&i%2?.5:0))*sy+dy;
  let p=Array.from({length:hex?6:4},(_,k)=>{let a=hex?k*Math.PI/3:(k+.5)*Math.PI/2;return [x+r*Math.cos(a),y+r*Math.sin(a)]});
  let parts=[];
  for(let [idx,o] of nodes.entries()){
   const a=area(clip(o.p,p));if(a>1e-7)parts.push([idx,a/o.area])
  }
  if(parts.length)cells.push({x,y,p,parts})
 }return cells
}
function subset(o,all,mode){return o.rows.filter(r=>(all||o.id===r[0])&&(!mode||mode==='ALL'||(mode==='MULTI'?['POTVRDJENO_NEZAVISNO','ISTI_AUTORSKI_KRUG','JEDAN_KOREN_PONOVLJEN'].includes(r[3]):r[3]===mode)))}
if(typeof module!=='undefined')module.exports={grid,area,clip,subset}