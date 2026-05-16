/** chart.js - Canvas グラフ描画 */
const Chart = (() => {
  const C = { accent:'#ff7b54', accentLight:'#ffab76', protein:'#4ecdc4', fat:'#ffe66d', carbs:'#7c83ff', track:'#252535', text:'#8e8ea8', textLight:'#ececf4', goal:'#ff6b6b' };

  function setup(canvas, w, h) {
    const d = window.devicePixelRatio || 1;
    canvas.width = w * d; canvas.height = h * d;
    canvas.style.width = w + 'px'; canvas.style.height = h + 'px';
    const ctx = canvas.getContext('2d'); ctx.scale(d, d); return ctx;
  }

  function drawBar(canvas, data, goal) {
    const w = canvas.parentElement.clientWidth - 32, h = 180;
    const ctx = setup(canvas, w, h);
    const pad = { top:20, right:10, bottom:30, left:40 };
    const cW = w-pad.left-pad.right, cH = h-pad.top-pad.bottom;
    ctx.clearRect(0,0,w,h);
    if (!data||!data.length) { ctx.fillStyle=C.text; ctx.font='13px Inter,sans-serif'; ctx.textAlign='center'; ctx.fillText('データがありません',w/2,h/2); return; }
    const max = Math.max(goal||2000, ...data.map(d=>d.calories))*1.15;
    const bw = Math.min(28, cW/data.length*0.6);
    const gap = (cW-bw*data.length)/(data.length+1);
    ctx.fillStyle=C.text; ctx.font='10px Inter,sans-serif'; ctx.textAlign='right';
    for (let i=0;i<=4;i++) { const v=Math.round(max/4*i), y=pad.top+cH-cH*i/4; ctx.fillText(v+'',pad.left-6,y+3); ctx.strokeStyle='rgba(255,255,255,0.04)'; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(pad.left,y); ctx.lineTo(w-pad.right,y); ctx.stroke(); }
    if (goal) { const gy=pad.top+cH-cH*goal/max; ctx.strokeStyle=C.goal; ctx.lineWidth=1; ctx.setLineDash([4,4]); ctx.beginPath(); ctx.moveTo(pad.left,gy); ctx.lineTo(w-pad.right,gy); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle=C.goal; ctx.font='9px Inter,sans-serif'; ctx.textAlign='left'; ctx.fillText('目標',w-pad.right-24,gy-4); }
    data.forEach((d,i) => { const x=pad.left+gap+i*(bw+gap), bH=d.calories/max*cH, y=pad.top+cH-bH; const g=ctx.createLinearGradient(x,y,x,pad.top+cH); const over=d.calories>(goal||Infinity); g.addColorStop(0,over?C.goal:C.accent); g.addColorStop(1,over?'rgba(255,107,107,0.3)':'rgba(255,123,84,0.3)'); ctx.fillStyle=g; ctx.beginPath(); ctx.roundRect(x,y,bw,bH,[4,4,0,0]); ctx.fill(); ctx.fillStyle=C.text; ctx.font='10px Inter,sans-serif'; ctx.textAlign='center'; ctx.fillText(d.label,x+bw/2,h-pad.bottom+16); });
  }

  function drawDonut(canvas, p, f, c) {
    const sz=Math.min(canvas.parentElement.clientWidth-32,160);
    const ctx=setup(canvas,sz,sz);
    const cx=sz/2, cy=sz/2, oR=sz/2-8, iR=oR*0.62, total=p+f+c;
    ctx.clearRect(0,0,sz,sz);
    if (total===0) { ctx.strokeStyle=C.track; ctx.lineWidth=oR-iR; ctx.beginPath(); ctx.arc(cx,cy,(oR+iR)/2,0,Math.PI*2); ctx.stroke(); ctx.fillStyle=C.text; ctx.font='12px Inter,sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText('--',cx,cy); return; }
    const segs=[{v:p,c:C.protein},{v:f,c:C.fat},{v:c,c:C.carbs}];
    let a=-Math.PI/2;
    segs.forEach(s=>{const sw=s.v/total*Math.PI*2;ctx.fillStyle=s.c;ctx.beginPath();ctx.arc(cx,cy,oR,a,a+sw);ctx.arc(cx,cy,iR,a+sw,a,true);ctx.closePath();ctx.fill();a+=sw;});
    ctx.fillStyle=C.textLight; ctx.font='bold 14px Inter,sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle';
    ctx.fillText(Math.round(p*4+f*9+c*4)+'',cx,cy-6);
    ctx.fillStyle=C.text; ctx.font='9px Inter,sans-serif'; ctx.fillText('kcal',cx,cy+10);
  }
  return { drawBar, drawDonut };
})();
