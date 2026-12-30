// Schematic of the two anisotropic, spin-resolved bands. No fit to data.
function drawBands(canvas) {
  const c=canvas.getContext('2d');
  canvas.width=1460; canvas.height=960;
  c.scale(2,2); c.translate(33,18); c.scale(.91,.87);
  const tau=2*Math.PI,co=Math.cos,si=Math.sin;
  const project=(u,v,z)=>[368+.87*u-.49*v,341+.24*u+.42*v-z];
  const colors=['#0066bc','#d33745'];
  function at(s,t,z){
    const a=302*Math.sqrt(z)*co(t),b=148*Math.sqrt(z)*si(t);
    return project(s?a:b,s?b:a,211*z);
  }
  function line(a,b,w,color) {
    c.beginPath();c.moveTo(...a);c.lineTo(...b);
    c.strokeStyle=color;c.lineWidth=w;c.stroke();
  }
  function axis(a,b,label,dx,dy){
    line(a,b,1.5,'#526578');
    const r=Math.atan2(b[1]-a[1],b[0]-a[0]);
    c.beginPath();c.moveTo(...b);
    for(let j of [1,-1])c.lineTo(b[0]-13*co(r+j*.29),b[1]-13*si(r+j*.29));
    c.fillStyle='#304259';c.fill();c.font='italic 26px Georgia, serif';c.fillText(label,b[0]+dx,b[1]+dy)
  }
  for(let n=-6;n<7;n++){
    line(project(n*45,-268,0),project(n*45,268,0),1,'#d8e0e9');
    line(project(-270,n*44,0),project(270,n*44,0),1,'#d8e0e9');
  }
  const origin=project(0,0,0);
  axis(project(-300,0,0),project(349,0,0),'kₓ',6,9);
  axis(project(0,-235,0),project(0,276,0),'kᵧ',-27,9);
  axis(origin,project(0,0,315),'E',-28,10);
  const polygons=[];
  for(let s=0;s<2;s++)for(let i=1;i<=22;i++)for(let j=0;j<84;j++){
    const t=tau*j/84,d=tau/84,z=i/22,q=(i-1)/22;
    let p=[at(s,t,z),at(s,t+d,z),at(s,t+d,q),at(s,t,q)];
    const depth=p[0][1]+z*211;
    polygons.push({s,p,depth,z,t});
  }
  polygons.sort((a,b)=>a.depth-b.depth);
  for(const {s,p,z,t} of polygons){
    c.beginPath();c.moveTo(...p[0]);p.slice(1).forEach(v=>c.lineTo(...v));c.closePath();
    let l=39+z*21+11*co(t+1.1);
    c.fillStyle='hsla('+(s?355:210)+',83%,'+l+'%,.58)';c.fill();
    c.strokeStyle=s?'#9b112f60':'#023d8260';c.lineWidth=.65;c.stroke();
  }
  for(let s of [0,1]){
    c.beginPath();
    for(let j=0;j<=180;j++)c.lineTo(...at(s,j*tau/180,1));
    c.lineWidth=3;c.strokeStyle=colors[s];c.stroke();
  }
}
