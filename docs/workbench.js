/* Illustrative 2D project studies. All coordinates use a 600 × 276 drawing plane. */
(() => {
  const TAU = 2*Math.PI, {sin,cos}=Math;
  const ice='#dfeaf2', mid='#7892aa', blue='#35546e', dark='#0a1521', mint='#62edc8', amber='#ffb564', sky='#69cfff', pink='#ff798c';
  const clamp=x=>Math.min(1,Math.max(0,x));
  const ease=x=>{x=clamp(x);return x*x*(3-2*x)};
  const phase=(t,a,b)=>ease((t-a)/(b-a));
  let c;
  function group(x,y,fn,angle=0){c.save();c.translate(x,y);c.rotate(angle);fn();c.restore()}
  function draw(fill,stroke,w=1){if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.lineWidth=w;c.strokeStyle=stroke;c.stroke()}}
  function path(pts,stroke,w=2,fill=null){c.beginPath();for(let i=0;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);if(fill)c.closePath();draw(fill,stroke,w)}
  function rect(x,y,w,h,r,f,s,l){c.beginPath();c.roundRect(x,y,w,h,r);draw(f,s,l)}
  function dot(x,y,r,f,s,l){c.beginPath();c.arc(x,y,r,0,TAU);draw(f,s,l)}
  function label(v,x,y,col=ice,size=15){c.fillStyle=col;c.font='bold '+size+'px monospace';c.textAlign='center';c.textBaseline='middle';c.fillText(v,x,y)}
  function shine(x,y,col,r=24){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col+'55');g.addColorStop(1,col+'00');dot(x,y,r,g)}
  function bolt(x,y,r=9,col=ice){dot(x,y,r,dark,col,2);dot(x,y,r*.43,col)}
  function beam(a,b,x,y,w,col){path([a,b,x,y],dark,w+5);path([a,b,x,y],col,w);path([a,b,x,y], '#ffffff4d',w/4)}
  function pad(x,y,w){rect(x,y,w,10,4,blue,mid);path([x-18,y+12,x+w+18,y+12],blue)}
  function conveyor(x,y,w,t){
    for(let i of [x+30,x+w-40]) {rect(i,y+18,10,43,2,blue);rect(i-9,y+58,28,5,2,mid)}
    rect(x,y,w,32,16,'#1c3549',mid,2);
    for(let i=0;i<11;i++){let X=x+17+(w-34)*i/10;dot(X,y+16,11,dark,blue,2);path([X-5*cos(t),y+16-5*sin(t),X+5*cos(t),y+16+5*sin(t)],mid,3)}
    for(let i=0;i<w-20;i+=26){const X=x+6+(i+t*8)%(w-22);path([X,y,X+10,y],ice,3)}
  }
  function waste(t){
    const u=t%6, x=60+225*phase(u,0,1.85)+210*phase(u,3.55,5.15),y=177+86*phase(u,5.15,5.9);
    const bottle=Math.floor(t/6)%2===0, col=bottle?mint:amber;
    rect(343,38,13,148,4,blue);rect(258,35,104,12,4,mid);
    path([270,79,216,175,354,175,300,79],null,0,col+'1d');
    rect(246,26,78,42,9,blue,ice,2);rect(255,34,43,25,5,dark);
    for(let i=0;i<4;i++)rect(261+i*9,40,4,13,1,mid);
    dot(311,46,5,col);rect(264,67,42,11,2,mid);rect(268,78,34,6,2,col);
    conveyor(42,178,404,t*5);
    rect(454,187,85,83,7,'#152735',blue,2);
    group(x,y,()=>{
      if(bottle){path([-14,0,-14,-38,-6,-49,-6,-56,6,-56,6,-49,14,-38,14,0],mint,2,'#1e776e');rect(-9,-61,18,7,2,mint);rect(-14,-32,28,18,1,ice);path([-8,-35,-8,-42,-3,-48],ice,2)}
      else{rect(-19,-46,38,46,6,'#a65d37',col,2);rect(-20,-50,40,6,2,ice);rect(-20,-5,40,5,2,ice);path([-9,-14,9,-34],col,6)}
    },phase(u,5,5.8)*.45);
    rect(451,198,91,70,7,'#19344a',col,2);rect(446,191,101,10,3,col);label(bottle?'PET':'CAN',496,229,col,19);
    if(u>1.62&&u<3.8){
      const scan=104+66*(.5-.5*cos(5*(u-1.62)));
      rect(x-31,103,62,73,4,null,col,2);path([x-42,scan,x+42,scan],col,3);shine(x,scan,col,55);
      path([x+32,116,382,91,403,91],col,1.5);rect(400,73,97,36,6,'#102231',col);label(u<2.32?'SCAN':bottle?'PET':'CAN',448,92,col,17);
    }
    for(let i=0;i<3;i++)path([104+i*17,130,110+i*17,136,104+i*17,142],mid,2);
  }
  function assembler(t){
    let u=t%7, travel=phase(u,1.5,3.7)-phase(u,5.1,7),down=phase(u,.15,.9)-phase(u,1.25,1.95)+phase(u,3.5,4.2)-phase(u,4.7,5.35);
    const x=168+272*travel, y=122+58*down, base=285+240*travel;
    const dx=x-base, dy=y-37-195, a=Math.atan2(dy,dx),theta=Math.acos(Math.hypot(dx,dy)/250);

    // Use the same elbow branch throughout the cycle.
    const jx=base+125*cos(a+theta), jy=195+125*sin(a+theta);
    rect(54,228,516,13,4,blue,mid);rect(232,208,324,14,5,dark,mid);
    for(let i=0;i<34;i++){const X=239+(i*9+travel*240)%305;path([X,219,X+5,211],mid,1.7)}
    for(const X of [168,440]){rect(X-62,202,124,25,5,'#293f55',mid,2);for(let i=-1;i<=1;i++)rect(X-15+i*37,197,30,14,4,i===0?dark:i===1?'#bb7088':'#d5a190')}
    const held=u>=1.15&&u<4.57, obj=held?x:u<1.15?168:440;
    if(u<6.55){rect(obj-15,held?y+2:182,30,17,5,pink,ice,1.5);rect(obj-11,held?y+5:185,22,5,2,'#ffccd0')}
    rect(base-31,187,62,26,6,blue,ice,2);
    beam(base,191,jx,jy,26,amber);beam(jx,jy,x,y-37,21,ice);
    bolt(base,191,16);bolt(jx,jy,17,amber);bolt(x,y-37,13);
    rect(x-15,y-27,30,22,4,blue,mid);rect(x-27,y-9,54,9,2,ice);
    for(let d of [-1,1]){let X=x+d*(held?18:25);path([X,y,X,y+12,X-d*4,y+12],mint,4)}
    for(let i=0;i<4;i++)dot(69+i*12,65,3,i<=travel*4?mint:blue);
  }
  function drone(t){
    const y=126+43*sin(t*1.15),x=226+10*cos(t*1.15);
    for(let j=0;j<4;j++)for(let i=0;i<3;i++){let X=425+i*51,Y=12+j*67;rect(X,Y,46,62,2,'#162d43',blue);path([X+4,Y+52,X+35,Y+5], '#294961',2)}
    rect(401,0,18,276,1,'#253544',mid);
    rect(397,76,10,110,2,sky+'86');
    rect(397,Math.min(y,126),10,Math.abs(126-y)+6,2,sky);
    c.beginPath();c.moveTo(x,y+16);c.bezierCurveTo(x-15,y+96,x-140,200,94,287);draw(null,mid,5);
    group(x,y,()=>{
      for(let d of [-1,1]){
        beam(0,0,85*d,-21,10,mid);rect(85*d-13,-36,26,20,5,ice);
        path([85*d-45,-39,85*d+45,-39],sky+'64',5);let w=43*cos(t*36);path([85*d-w,-39,85*d+w,-39],ice,4);
        path([18*d,12,34*d,47,54*d,47],ice,4);dot(85*d,-22,4,d===1?pink:mint)
      }
      rect(-43,-17,86,37,12,ice);rect(-35,-9,70,21,7,blue);rect(-15,-31,30,15,5,sky);
      dot(0,19,13,dark,mid,3);dot(0,19,6,sky);
      path([39,3,97,3],amber,5);rect(94,-3,14,12,2,ice);
      path([108,3,400-x,-16,400-x,22],null,0,sky+'35');
      for(let i=0;i<36;i++){let k=(t*1.7+i*.618)%1;dot(108+k*(290-x),3+17*k*sin(i*33),1.5,sky)}
    });
    for(let i=0;i<3;i++){let X=47+i*63;rect(X,206-i*9,53,80,1,'#13273a');}
  }
  function walker(t){
    const phase=t*3.4, y=102+2*cos(phase*2);
    path([32,227,570,227],blue,3);path([0,244,600,244],dark,26);path([0,244,600,244],mint+'55',3);
    for(let i=0;i<10;i++){let x=(i*65+640-(t*82)%650)%650;path([x,244,x+28,244],mint,4)}
    for(let j=0;j<2;j++)for(let i=0;i<3;i++){
      const a=phase+i*TAU/3+j*Math.PI, X=206+i*82+j*23;
      const footX=X+38*cos(a),footY=222-28*Math.max(0,sin(a)),cx=X+17*cos(a),cy=y+18+17*sin(a);
      const kx=X-29+19*cos(a-.38),ky=(cy+footY)/2-6,col=j?amber:'#526a82';
      path([X-30,y,cx,cy,kx,ky,X-30,y],col,5,'#243446');path([cx,cy,kx,ky,footX,footY,cx+21,cy+40,cx,cy],col,5);
      path([kx,ky,cx+21,cy+40],mid,4);path([footX-8,footY,footX+8,footY],ice,6);bolt(kx,ky,5);bolt(cx,cy,6,col)
    }
    rect(142,y-41,288,50,12,blue,ice,2);rect(173,y-64,130,25,5,mid);rect(180,y-60,116,17,3,dark);
    for(let i=0;i<6;i++)rect(191+17*i,y-57,10,11,2,i===Math.floor(t*5)%6?amber:mint);
    for(let i=0;i<3;i++){let x=227+i*82;dot(x,y,22,dark,mid,2);path([x,y,x+15*cos(phase+i*TAU/3),y+15*sin(phase+i*TAU/3)],amber,6);bolt(x,y,6)}
    rect(409,y-38,35,23,4,ice);dot(435,y-27,7,dark);dot(435,y-27,4,mint);
    for(let i=1;i<=3;i++){c.beginPath();c.arc(438,y-27,i*19,-.55,.55);draw(null,i===1+Math.floor(t*4)%3?mint:blue,3)}
    path([422,y,459,173],mid,5);rect(444,170,34,12,3,ice);path([460,182,440,235,480,235],null,0,mint+'40')
  }
  function flood(t){
    const u=t%9,water=239-89*(phase(u,0,3.8)-phase(u,4.8,8)), lift=phase(u,1.4,3.9)-phase(u,6.8,8.75), y=191-80*lift;
    const d=Math.sqrt(285**2-(239-y)**2)/2;
    pad(122,237,350);
    for(let i of [-1,1]){beam(300+d*i,236,300-d*i,y,11,amber);bolt(300+d*i,236,7);bolt(300-d*i,y,7)}
    bolt(300,(236+y)/2,11);
    rect(121,y-11,358,13,3,mid,ice);
    group(300,y-22,()=>{
      path([-130,-8,-122,-32,-71,-38,-38,-68,40,-68,77,-38,119,-28,130,-6,121,1,-124,1],ice,2,'#5082a4');
      path([-58,-39,-32,-62,0,-62,0,-39],null,0,dark);path([7,-62,37,-62,67,-39,7,-39],null,0,dark);
      path([-110,-23,111,-23],sky,2);rect(105,-24,17,8,3,amber);rect(-124,-26,16,8,3,pink);
      for(let X of [-84,84]){dot(X,-4,19,dark,ice,3);bolt(X,-4,9,mid)}
    });
    rect(65,83,15,161,5,blue,mid);for(let i=0;i<7;i++)path([81,119+i*16,94,119+i*16],mid,2);
    const alert=water<209;
    rect(53,65,39,33,8,dark,mid);dot(72,81,8,alert?pink:mint);shine(72,81,alert?pink:mint,36);
    for(let i=0;i<2;i++){let pts=[];for(let x=-6;x<=608;x+=6)pts.push(x,water+18*i+4*sin(x*.06+t*(i?3:-3)));path([...pts,610,288,-6,288],i?sky:mint,2,i?'#1675af78':'#1a9cc451')}
  }
  function sorting(t){
    const u=t%5,metal=Math.floor(t/5)%2===0, col=metal?sky:amber;
    const x=61+253*phase(u,0,2.3)+(metal?0:292*phase(u,2.9,4.65)),travel=metal?phase(u,2.5,3.25)-phase(u,3.5,4.2):0;
    rect(40,115,520,91,12,'#273e51',mid,2);
    for(let i=0;i<22;i++){let X=50+(i*24+t*74)%498;path([X,122,X,199],blue,4)}
    rect(38,107,523,9,4,ice);rect(38,205,223,9,4,mid);rect(367,205,194,9,4,mid);
    rect(265,210,98,70,4,'#184660',sky);
    for(let X of [282,346])path([X,222,X,274],blue,3);
    path([299,239,314,251,329,239],sky,4);
    rect(305,50,18,79+travel*92,4,ice);rect(285,24,58,66,8,blue,mid,2);rect(280,77,68,12,3,ice);rect(276,115+travel*92,76,12,3,mid,ice,2);
    rect(164,67,46,41,5,blue,mid,2);dot(187,90,10,dark);dot(187,90,5,col);path([187,107,187,200],col,2);
    const on=u>1.12&&u<4.45;
    rect(70,26,132,32,6,dark,blue);dot(85,42,4,on?col:mid);label(on?(metal?'METAL':'NON-METAL'):'SENSOR',142,43,on?col:mid);
    if(metal){const Y=155+160*phase(u,2.5,3.53);dot(x,Y,26,mid,ice,3);dot(x,Y,12,dark,sky,3)}
    else{rect(x-25,132,50,49,7,'#cb7843',amber,3);rect(x-16,140,32,33,4,null,amber,2)}
    for(let i=0;i<3;i++)path([442+i*24,145,453+i*24,156,442+i*24,167],metal?mid:amber,3);
    label('PLC',445,54,ice,17);for(let i=0;i<3;i++){rect(478+20*i,39,14,30,3,blue);dot(485+20*i,48,4,on&&(metal?i===0:i===1)?col:mid)}
  }
  function alarm(t){
    const u=t%8, level=phase(u,0,2.5)-phase(u,3.6,5.7),wet=u>2.34&&u<6.7;
    path([52,37,547,37,547,239,52,239,52,37],blue,3);
    path([422,0,422,59],ice,12);rect(394,50,56,12,3,mid,ice);path([422,65,408,81,436,81],ice,4);
    rect(84,38,70,13,5,ice);rect(95,50,48,17,5,mid);dot(118,59,5,wet?pink:mint);
    if(wet)shine(118,60,pink,44);
    const signal=wet?mint:blue;
    for(let i=0;i<8;i++){let x=242+i*12;for(let y of [88,183])rect(x,y,5,17,1,mid);for(let x1 of [211,340])rect(x1,99+i*12,18,5,1,mid)}
    rect(222,96,125,97,9,dark,signal,3);rect(234,108,101,73,4,'#192939',blue);
    label('FPGA',284,136,ice,24);label(wet?'ACTIVE':'IDLE',284,162,wet?mint:mid,14);
    c.setLineDash([6,7]);c.lineDashOffset=-t*38;path([119,75,119,124,210,124],wet?pink:mid,3);path([358,120,375,120,375,69,395,69],signal,3);c.setLineDash([]);
    rect(57,226,135,12,3,mid);
    for(let i=0;i<5;i++){const x=86+18*i,y=228,h=level*(55+20*sin(t*8+i*4)+(i===2?50:0));if(h>1){c.beginPath();c.moveTo(x-15,y);c.quadraticCurveTo(x-23,y-h*.35,x+sin(t*9+i)*13,y-h);c.quadraticCurveTo(x+31,y-h*.25,x+12,y);draw(i%2?amber:'#fb6345')}}
    for(let i=0;i<48;i++){let f=(t*1.42+i*.618)%1;if(u-f*.7<2.34||u-f*.7>6.5)continue;let dx=(i%13-6)*3.1;path([422+dx*f*5,85+141*f*f,422+dx*(f+.05)*5,85+141*(f+.05)**2],sky,2)}
    dot(503,61,13,wet?pink:mid,ice,2);if(wet)shine(503,61,pink,43+13*sin(t*9));
  }
  function mesh(t){
    const circuit=[59,136,59,63,104,63,110,53,120,73,130,53,140,73,150,53,160,73,166,63,299,63,299,209,59,209,59,136];
    path(circuit,mid,3);path([174,63,174,103,164,109,184,119,164,129,184,139,164,149,184,159,174,165,174,209],mid,3);
    dot(59,136,24,dark,mint,3);path([44,136,51,128,66,144,74,136],mint,2);
    rect(287,109,24,54,3,dark,amber,2);
    for(let x of [174,299])for(let y of [63,209])dot(x,y,5,ice);
    for(let j of [0,1]){let x=115+120*j,c1=j?amber:mint;
      c.beginPath();c.arc(x,137,27,-1.1,3.9);draw(null,c1,2);
      path([x-29,121,x-20,118,x-20,128],c1,2);
      dot(x+27*cos(2*t+j),137+27*sin(2*t+j),4,c1);label('I'+(j+1),x,137,c1)}
    rect(342,52,202,169,12,blue,mid,2);rect(353,65,179,118,5,dark);
    for(let y=84;y<=166;y+=20)path([355,y,530,y],'#1a3447',1);
    for(let x=373;x<530;x+=22)path([x,67,x,182],'#1a3447',1);
    for(let i=0;i<2;i++){let pts=[];for(let x=0;x<171;x++)pts.push(357+x,124+(i?25:41)*sin(x*.071-2.5*t+i*.9));path(pts,i?amber:mint,3)}
    for(let i=0;i<3;i++)bolt(457+29*i,201,7,i===1?mint:mid);label('AC',382,202,ice);
  }
  const scenes = {
    'waste-vision':[waste,2.6,'A camera scans a bottle or can moving along a conveyor.'],
    'myrio-arm':[assembler,2.6,'A robotic arm picks a makeup pan from one tray and places it in another.'],
    'painting-drone':[drone,0,'A tethered drone sprays the side of a building.'],
    'legged-robot':[walker,1,'A linkage-driven robot walks along a sensed line.'],
    'flood-lift':[flood,3.7,'A level sensor signals rising water and a scissor lift raises a car.'],
    'plc-sorting':[sorting,2.9,'A pneumatic pusher diverts a metal part while a non-metal part passes.'],
    'fpga-alarm':[alarm,3.7,'A fire sensor triggers the alarm and sprinkler through FPGA logic.'],
    'mesh-o-mesh':[mesh,0,'Two circuit meshes are shown beside illustrative AC waveforms.']
  };
  function render(ctx,scene,t){
    c=ctx;
    c.setTransform(c.canvas.width/600,0,0,c.canvas.height/276,0,0);
    c.lineCap='round';c.lineJoin='round';
    const g=c.createLinearGradient(0,0,0,276);g.addColorStop(0,'#101e2c');g.addColorStop(1,'#09121d');
    c.fillStyle=g;c.fillRect(0,0,600,276);
    c.beginPath();for(let i=0;i<600;i+=24){c.moveTo(i,0);c.lineTo(i,276)}for(let i=0;i<276;i+=24){c.moveTo(0,i);c.lineTo(600,i)}draw(null,'#203345',.65);
    scene(t);
  }
  // Playback is local to each illustration. Offscreen cards do no frame work.
  const root=document.getElementById('academic-projects');
  if (!root) return;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const list=new Map();
  let frame=0,last=0;
  const enabled=()=>!reduced.matches && window.portfolioMotionEnabled!==false && !navigator.connection?.saveData;
  const visible=()=>!document.hidden && (!window.PortfolioAutoplay || window.PortfolioAutoplay.canRun(root));
  function tick(now){
    frame=0;
    if(!visible()){last=0;return}
    if(last && now-last<1000/32){frame=requestAnimationFrame(tick);return}
    const dt=last ? Math.min(.08,(now-last)/1000) : 0;
    last=now;
    let active=false;
    for(const s of list.values()){
      if(!s.onScreen || !s.playing || s.card.hidden)continue;
      s.time+=dt;render(s.ctx,s.scene,s.time);active=true;
    }
    if(active)frame=requestAnimationFrame(tick);else last=0;
  }
  function wake(){if(!frame && visible())frame=requestAnimationFrame(tick)}
  function control(s){
    s.button.setAttribute('aria-label',(s.playing?'Pause':'Play')+' animation for '+s.title);
    s.button.title=s.playing?'Pause animation':'Play animation';
    s.button.innerHTML='<svg viewBox="0 0 20 20" width="17" height="17" fill="currentColor" aria-hidden="true"><path d="'+(s.playing?'M4 3H8V17H4ZM12 3H16V17H12Z':'M5 2L18 10 5 18Z')+'"/></svg>';
  }
  const observer=new IntersectionObserver(entries=>{
    for(const entry of entries){
      const s=list.get(entry.target);
      s.onScreen=entry.isIntersecting;
      if(s.onScreen)render(s.ctx,s.scene,s.time);
    }
    wake();
  });
  for(const card of root.querySelectorAll('.academic-project')){
    const spec=scenes[card.id.replace('academic-','')];
    if(!spec)continue;
    const [scene,time,description]=spec;
    const wrap=document.createElement('div'), canvas=document.createElement('canvas'), button=document.createElement('button');
    const ctx=canvas.getContext('2d',{alpha:false});
    if(!ctx)continue;
    wrap.className='bench-motion';
    canvas.width=1200;canvas.height=552;
    canvas.setAttribute('role','img');canvas.setAttribute('aria-label',description);
    button.type='button';
    const s={card,scene,time,button,ctx,title:card.querySelector('h4').textContent,playing:enabled(),onScreen:false};
    control(s);
    button.addEventListener('click',()=>{s.playing=!s.playing;control(s);wake()});
    wrap.append(canvas,button);card.prepend(wrap);
    list.set(wrap,s);observer.observe(wrap);
  }
  function motionChange(){
    for(const s of list.values()){s.playing=enabled();control(s)}
    wake();
  }
  reduced.addEventListener('change',motionChange);
  window.addEventListener('portfolio-motion',motionChange);
  navigator.connection?.addEventListener('change',motionChange);
  document.addEventListener('visibilitychange',wake);
  window.PortfolioAutoplay?.watch(wake);
  root.querySelector('.academic-filters')?.addEventListener('click',wake);
})();
