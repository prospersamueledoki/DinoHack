(() => {
  "use strict";
  const canvas = document.getElementById("game");
  const ctx = canvas.getContext("2d");
  const W = canvas.width, H = canvas.height;
  const palette = {ink:"#17243a",muted:"#8798a8",lime:"#b7f36b",cyan:"#54dce8",coral:"#ff6b78",sand:"#d9e4e9"};
  function roundedRect(x,y,w,h,r,color){
    ctx.fillStyle=color;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill();
  }
  function drawBackground(distance, level){
    const sky=ctx.createLinearGradient(0,0,0,H);sky.addColorStop(0,"#eaf2f5");sky.addColorStop(1,"#dce8ed");
    ctx.fillStyle=sky;ctx.fillRect(0,0,W,H);
    ctx.fillStyle="#d1e0e6";ctx.beginPath();
    for(let i=0;i<=W+80;i+=80){const x=i-(distance*.16%80);ctx.moveTo(x,H-74);ctx.lineTo(x+40,H-130-(i%3)*9);ctx.lineTo(x+90,H-74);}
    ctx.fill();
    ctx.fillStyle="#c2d5dc";ctx.fillRect(0,H-74,W,74);
    ctx.strokeStyle="#8faab4";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(0,H-74);ctx.lineTo(W,H-74);ctx.stroke();
    ctx.strokeStyle="#a6bdc6";ctx.lineWidth=2;ctx.setLineDash([12,18]);ctx.lineDashOffset=-distance*.6;
    ctx.beginPath();ctx.moveTo(0,H-34);ctx.lineTo(W,H-34);ctx.stroke();ctx.setLineDash([]);
    ctx.fillStyle="#9bb1ba";ctx.font="700 10px ui-monospace,monospace";ctx.fillText(`SECTOR 0${Math.min(9,level)}`,W-105,28);
  }
  function drawDino(p){
    const x=p.x,y=p.y,w=p.ducking?62:46,h=p.ducking?25:48;
    ctx.save();ctx.translate(x,y);
    ctx.fillStyle=palette.ink;
    if(p.ducking){roundedRect(0,7,w,18,7,palette.ink);roundedRect(37,0,24,18,6,palette.ink);ctx.fillRect(7,20,8,8);ctx.fillRect(42,20,8,8);}
    else{
      roundedRect(4,12,30,34,7,palette.ink);roundedRect(24,0,25,23,6,palette.ink);
      ctx.fillRect(2,25,9,17);ctx.fillRect(10,40,9,8);ctx.fillRect(30,39,8,9);
      ctx.fillStyle="#fff";ctx.fillRect(39,7,4,4);
    }
    ctx.fillStyle=palette.lime;ctx.fillRect(p.ducking?49:34,p.ducking?9:3,3,3);
    ctx.restore();
    return {x,y,w,h};
  }
  function drawObstacle(o){
    if(o.kind==="drone"){
      ctx.save();ctx.shadowColor=palette.coral;ctx.shadowBlur=10;
      roundedRect(o.x,o.y,o.w,o.h,7,"#35445a");ctx.shadowBlur=0;
      ctx.fillStyle=palette.coral;ctx.fillRect(o.x+7,o.y+7,6,5);ctx.fillRect(o.x+o.w-13,o.y+7,6,5);
      ctx.fillStyle="#8294a9";ctx.fillRect(o.x-5,o.y+3,5,3);ctx.fillRect(o.x+o.w,o.y+3,5,3);
      ctx.restore();
    }else{
      ctx.fillStyle="#526d61";ctx.fillRect(o.x+o.w*.35,o.y,o.w*.3,o.h);
      ctx.fillRect(o.x,o.y+o.h*.36,o.w*.4,o.h*.22);ctx.fillRect(o.x+o.w*.6,o.y+o.h*.55,o.w*.4,o.h*.2);
      ctx.fillStyle="#77927c";ctx.fillRect(o.x+o.w*.42,o.y+4,3,5);
    }
  }
  function drawBullet(b){
    ctx.save();ctx.shadowColor=palette.cyan;ctx.shadowBlur=12;
    roundedRect(b.x,b.y,b.w,b.h,4,palette.cyan);ctx.restore();
  }
  function drawParticle(p){ctx.globalAlpha=Math.max(0,p.life/24);ctx.fillStyle=p.color;ctx.fillRect(p.x,p.y,4,4);ctx.globalAlpha=1;}
  window.DinoRenderer={ctx,W,H,palette,drawBackground,drawDino,drawObstacle,drawBullet,drawParticle};
})();
