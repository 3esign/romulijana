const $=x=>document.getElementById(x),N=D.nodes,fmt=(v,n=2)=>v.toFixed(n).replace('.',','),esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;'),clean=s=>esc(s).replaceAll('_',' ').replaceAll('duzina','dužina').replaceAll('sirina','širina').replaceAll('stepenist','stepeništ').replaceAll('precnik','prečnik').replaceAll('zrtvenika','žrtvenika').replaceAll('zakosenja','zakošenja'),path=p=>'M'+p.map(a=>a.map(x=>+x.toFixed(3)).join(',')).join('L'),labels=['JEDAN_GLAS','ISTI_AUTORSKI_KRUG','POTVRDJENO_NEZAVISNO','SLEPO_MESTO','SPOR','PRESUDJEN'],names=['Jedan glas','Isti krug autora','Dva kruga autora','Praznina','Spor','Odluka'];
const linework=(window.LINES||[]).map(path).join(''),pal=['#233f49','#396970','#42827d','#7caf89','#d0ce69','#ffce38'],cuts=[0,.15,.4,1,2];
let active=0,h,counts,cells,dens,rows,hex;
$('pick').innerHTML=N.map((o,i)=>'<option value="'+i+'">'+(i+1)+' · '+o.name+'</option>').join('');
$('books').innerHTML=D.books.map(([id,by,y,t])=>'<p><b>'+esc(id)+'</b> · '+esc([by,y,t].join(' · '))+'</p>').join('');
function svg(w,ht,title,b){return '<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+ht+'" viewBox="0 0 '+w+' '+ht+'" style="height:auto" font-family="Arial,sans-serif" role="img" aria-label="'+esc(title)+'"><title>'+esc(title)+'</title><rect width="100%" height="100%" fill="#122931"/>'+b+'</svg>'}
function txt(x,y,t,z=15,col='#f8f4dc',anchor='start'){return '<text x="'+x+'" y="'+y+'" fill="'+col+'" font-size="'+z+'" text-anchor="'+anchor+'">'+esc(t)+'</text>'}
function drawing(local=false){
 let layer=$('mode').selectedOptions[0].text,all=$('sub').checked;
 let b=txt(25,33,layer+($('omit79').checked?' · bez W79':'')+'  /  '+(all?'sa prostorijama':'samo celine'),19)+txt(795,33,(hex?'HEKSAGON':'KVADRAT')+'   ·   '+h*h+' m²',15,'#bbd2cc','end');
 b+='<g transform="translate(410 386) scale(2.48)">';
 for(let j=-150;j<=150;j+=25)b+='<path d="M'+j+' -130v260M-156 '+j+'h312" fill="none" stroke="#aecfc6" opacity=".12" stroke-width=".24"/>';
 b+=cells.map(({p},i)=>'<path data-c="'+i+'" d="'+path(p)+'Z" stroke="#122931" stroke-width=".29" fill="'+pal[cuts.filter(t=>dens[i]>t).length]+'"><title>'+fmt(dens[i],3)+' / 100 m²</title></path>').join('');
 b+='<g fill="none" pointer-events="none"><path stroke="#aaccc3" stroke-width=".85" d="'+D.base.slice(0,2).map(path).join('')+'"/><path stroke="#88a59d" stroke-width=".35" stroke-dasharray="2 1" d="'+D.base.slice(2).map(path).join('')+'"/>';
 if(local)b+='<path d="'+linework+'" stroke="#c3d7c9" opacity=".75" stroke-width=".31"/>';
 b+=N.map((o,i)=>'<path d="'+path(o.p)+'Z" stroke="'+(local&&i===active?'#ff7048':'#faf4d6')+'" stroke-width="'+(local&&i===active?1.05:.48)+'"/>').join('')+'</g>';
 let pos=[[10,32],[-31,-50],[18,-76],[62,-56],[76,60],[123,-4],[-123,2],[0,-1]];
 b+=N.map(({name},i)=>'<g data-i="'+i+'" transform="translate('+pos[i].join(' ')+')"><title>'+name+' · '+counts[i]+'</title><circle r="4.7" stroke="#fff3cf" stroke-width=".36" fill="#102930"/>'+txt(0,2.2,i+1,6,'#fff3cf','middle')+'</g>').join('')+'</g>';
 b+=txt(35,67,'N',15,'#f8f4dc','middle')+'<path d="M35 74l-6 21 6-5 6 5Z" fill="#fff3cf"/><path d="M694 684v7h62v-7" stroke="#eee9cf" fill="none" stroke-width="2"/>'+txt(725,681,'25 m',14,'#eee9cf','middle');
 b+=txt(22,741,'Poređenja / 100 m²',16);
 ['0','≤0,15','≤0,4','≤1','≤2','>2'].forEach((l,i)=>b+='<rect x="'+(201+i*100)+'" y="727" width="24" height="15" fill="'+pal[i]+'"/>'+txt(233+i*100,741,l,15));
 N.forEach((o,i)=>b+=txt(22+i%4*200,777+Math.floor(i/4)*25,(i+1)+'   '+o.name+'  ·  '+counts[i],16));
 return svg(820,850,'Felix Romuliana · '+layer,b+txt(22,834,'Atlas 0.5.1    /    Matrica 2.3    ·    Približni obrisi    ·    Gustina dokumentacije, bez ocene sigurnosti',15,'#b0c9bf'))
}
function show(i){active=+i;$('pick').value=active;render()}
function render(){
 h=+$('size').value;hex=$('shape').value==='hex';$('sizeout').textContent=h+' m';
 rows=N.map(o=>subset(o,$('sub').checked,$('mode').value).filter(r=>!$('omit79').checked||!r[4].includes('W79')));counts=rows.map(r=>r.length);
 cells=grid(N,h,hex);dens=cells.map(c=>100*c.parts.reduce((s,[i,w])=>s+counts[i]*w,0)/h**2);
 $('map').innerHTML=drawing($('lines').checked);
 $('cell').innerHTML='Izaberi polje za udeo objekta ili broj za njegov dosije.';
 $('compare').innerHTML=N.slice(0,2).map((o,i)=>'<div class="row"><button data-i="'+i+'" class="'+(active===i?'on':'')+'">'+o.name+'</button><strong>'+counts[i]+' &nbsp; / &nbsp; '+fmt(counts[i]*100/o.area)+'</strong></div><div class="bar"><i style="display:block;width:'+Math.min(100,counts[i]*100/o.area/4.2*100)+'%"></i></div>').join('');
 let o=N[active],rr=rows[active];$('total').textContent=rr.length+' od '+counts.reduce((s,n)=>s+n,0);
 $('desc').innerHTML='<b>'+fmt(o.area)+' m²</b> · '+fmt(rr.length*100/o.area)+' na 100 m²<br><span class="muted">'+(active===0?'W79 · studija B. Stojković-Pavelke javlja se u 27 od 32 reda.':active===1?'Palata I ima 3 direktna poređenja i još 32 u prostorijama.':'Broj se odnosi na izabrani sloj.')+'</span>';
 $('list').innerHTML=labels.map((l,i)=>{let n=rr.filter(r=>r[3]===l).length;return n?'<button data-f="'+l+'">'+names[i]+' · '+n+'</button> ':''}).join('');
 $('rows').innerHTML=rr.map(([id,k,t,s,v,val,u,f])=>'<details><summary>'+clean(k)+' · '+clean(t)+'</summary><p>'+clean(val)+' '+(u==='kategorija'?'':esc(u))+' · '+names[labels.indexOf(s)]+'</p><p>'+esc(v)+'</p><small>'+esc(id)+' / '+esc(f)+'</small></details>').join('')||'U ovom sloju nema poređenja za izabrani objekat.';
 $('rows').scrollTop=0
}
document.onclick=e=>{let i=e.target.closest('[data-i]'),c=e.target.closest('[data-c]'),f=e.target.dataset.f;
 if(i)show(i.dataset.i);if(f){$('mode').value=f;render()}
 if(c){let k=+c.dataset.c;$('cell').innerHTML='<b>'+fmt(dens[k],3)+' / 100 m²</b> · Udeo obrisa '+cells[k].parts.map(([i,w])=>'<button data-i="'+i+'">'+N[i].name+' '+(w<.0005?'&lt;0,05':fmt(w*100,1))+'%</button>').join(' ')}
};
$('pick').onchange=()=>show($('pick').value);document.querySelector('nav').oninput=render;
$('reset').onclick=()=>{$('mode').value='ALL';$('sub').checked=$('lines').checked=true;$('shape').value='hex';$('size').value=10;omit79.checked=false;show(0)};
function download(n,s,t){let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([s],{type:t}));a.download=n;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500)}
$('save').onclick=()=>download('Atlas.svg',drawing(false),'image/svg+xml');
function csv(){return ['shape,area_m2,mode,children,hide_W79,x_m,z_m,object,share,comparisons,weighted,cell_per100',...cells.flatMap((c,k)=>c.parts.map(([i,w])=>[hex?'hex':'sq',h*h,$('mode').value,+$('sub').checked,+$('omit79').checked,c.x,c.y,N[i].id,w,counts[i],w*counts[i],dens[k]].join(',')))].join('\n')}
$('csv').onclick=()=>download('Atlas.csv',csv(),'text/csv');
function chart(){
 let b=txt(26,39,'Veliki hram   /   Šta meri dužina modela?',23);
 let a=D.audit.find(i=>i.entitet==='L.H.V'&&i.atribut==='duzina'),m=+a.model_vrednost_m;
 b+=txt(26,76,'Model   '+fmt(m)+' m',16,'#ffce38')+'<path d="M'+(225+m*13)+' 92v191" stroke="#ffce38" stroke-dasharray="4 4"/>';
 ['platforma_temelj','sokl_donja_ivica','stereobat_jezgro'].forEach((k,i)=>{
 let r=N[0].rows.find(r=>r[1]==='duzina'&&r[2]===k&&r[6]==='m'),l=+r[5],y=116+64*i;
 b+=txt(26,y+16,['Temeljna platforma','Donja ivica sokla','Jezgro stereobata'][i],17)+'<rect x="225" y="'+y+'" width="'+l*13+'" height="20" fill="'+(i?'#7cafaa':'#ffce38')+'"/>'+txt(225,y-5,fmt(l)+' m',15)+txt(789,y+16,(i?'+':'')+fmt(100*(m-l)/l,1)+' %',18,'#f8f4dc','end')});
 return svg(820,335,'Razlika po mernoj ravni',b+txt(26,313,'W79, str. 136, 138   ·   Odstupanje prema svakoj ravni   ·   Matrica 2.3',16,'#b0c9bf'))
}
$('chart').innerHTML=chart();$('save2').onclick=()=>download('Ravni.svg',chart(),'image/svg+xml');render()
