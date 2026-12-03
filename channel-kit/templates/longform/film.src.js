/* =========================================================================
   LONG-FORM SKELETON, 1920 x 1080.
   chapters.js (written by script.py from measured takes) defines:
     OPEN_T [line start times], OPEN_END, CH [{name, s, e, b:[line starts], feel:[start,end]}],
     OUTRO_S, OUTRO_T [line starts], END_SCREEN
   Tie every visual change to those times, never to hand-typed seconds: when the
   narration is re-timed, the picture follows.
   Safe area: keep text out of the bottom 12% (player controls) and the top-right
   corner (cards). Type floor: 36 px for anything read, 110 px for the main number.
   ========================================================================= */

var INK = "#101116", PAPER = "#f1ede4", ACCENT = "#ff6a1a", DIM = "rgba(241,237,228,0.62)";
var BRAND = "YOUR CHANNEL";

/* one entry per chapter name in script.py: what the number block shows, and the line that reveals it */
var INFO = {
  first:  { n:1, title:"FIRST CHAPTER",  tint:"#16121c", num:"1,000", unit:"THINGS A SECOND", reveal:1, cav:"THE CAVEAT, SHORT" },
  second: { n:2, title:"SECOND CHAPTER", tint:"#0f1a16", num:"1 MILLION", unit:"THINGS A SECOND", reveal:1, cav:"ANOTHER CAVEAT" }
};

function clamp(v,a,b){ return v<a?a:v>b?b:v; }
function lerp(a,b,t){ return a+(b-a)*t; }
function inv(t,a,b){ return clamp((t-a)/(b-a),0,1); }
function ease(x){ return x<0.5 ? 4*x*x*x : 1-Math.pow(-2*x+2,3)/2; }
function easeOut(x){ return 1-Math.pow(1-x,3); }
function win(t,a,b,c,d){ if(t<=a||t>=d) return 0; if(t<b) return ease(inv(t,a,b)); if(t<=c) return 1; return 1-ease(inv(t,c,d)); }
function rng(seed){ var a=seed>>>0; return function(){ a=(a+0x6D2B79F5)|0; var t=Math.imul(a^(a>>>15),1|a); t=(t+Math.imul(t^(t>>>7),61|t))^t; return ((t^(t>>>14))>>>0)/4294967296; }; }
function frac(x){ return x - Math.floor(x); }
function setFont(o){
  g.font = (o.weight||700) + " " + o.size + "px " + (o.font==="mono" ? MONO : DISP);
  g.fontStretch = o.font==="mono" ? "normal" : "expanded";
  g.letterSpacing = (o.track||0) + "px";
}
function txt(s,x,y,o){
  var a = o.alpha===undefined?1:o.alpha; if(a<=0.001) return;
  g.save(); setFont(o); g.globalAlpha = a;
  g.shadowColor = "rgba(0,0,0,0.45)"; g.shadowBlur = 14; g.shadowOffsetY = 2;
  g.fillStyle = o.color||PAPER; g.textAlign = o.align||"left"; g.textBaseline = "alphabetic";
  g.fillText(s,x,y); g.restore();
}
function fit(s,o,maxW,floor){ var size=o.size; g.save(); for(;size>(floor||36);size-=2){ setFont({font:o.font,weight:o.weight,size:size,track:o.track}); if(g.measureText(s).width<=maxW) break; } g.restore(); return size; }
function mix(c1, c2, k){
  var a = parseInt(c1.slice(1),16), b = parseInt(c2.slice(1),16);
  return "rgb(" + Math.round(lerp(a>>16, b>>16, k)) + "," + Math.round(lerp((a>>8)&255, (b>>8)&255, k)) + "," + Math.round(lerp(a&255, b&255, k)) + ")";
}

var GRAIN = null, VIGNETTE = null;
function setup(){
  var c = document.createElement("canvas"); c.width = 960; c.height = 540;
  var m = c.getContext("2d"), img = m.createImageData(960,540), r = rng(99);
  for(var i=0;i<img.data.length;i+=4){ var v = 110 + r()*36; img.data[i]=img.data[i+1]=img.data[i+2]=v; img.data[i+3]=255; }
  m.putImageData(img,0,0); GRAIN = c;
  var v2 = document.createElement("canvas"); v2.width = W; v2.height = H;
  var m2 = v2.getContext("2d"), gr = m2.createRadialGradient(W/2,H/2,H*0.35,W/2,H/2,H*1.05);
  gr.addColorStop(0,"rgba(0,0,0,0)"); gr.addColorStop(1,"rgba(0,0,0,0.55)");
  m2.fillStyle = gr; m2.fillRect(0,0,W,H); VIGNETTE = v2;
}
function finish(frame){
  txt(BRAND, 64, 84, { font:"mono", weight:600, size:24, track:6, color:PAPER, alpha:0.34 });
  g.drawImage(VIGNETTE,0,0);
  g.save(); g.globalAlpha = 0.05; g.globalCompositeOperation = "overlay";
  var ox = (frame*173)%960, oy = (frame*311)%540;
  for(var gx=-1; gx<=1; gx++) for(var gy=-1; gy<=1; gy++) g.drawImage(GRAIN, gx*W - ox*2 + W, gy*H - oy*2 + H, W, H);
  g.restore();
}

/* the number block, top left; replace or extend per chapter */
function block(c, t, a){
  var I = INFO[c.name], B = c.b, X = 120;
  txt(I.n + " / " + CH.length, X, 200, { font:"mono", weight:700, size:36, track:4, color:ACCENT, alpha:a });
  txt(I.title, X + 150, 200, { font:"mono", weight:600, size:36, track:4, color:DIM, alpha:a });
  var rv = ease(inv(t, B[I.reveal]-0.1, B[I.reveal]+0.6));
  var ns = fit(I.num, { font:"mono", weight:700, size:132, track:-3 }, 1400, 110);
  txt(I.num, X - 4, 390 + (1-easeOut(rv))*18, { font:"mono", weight:700, size:ns, track:-3, color:ACCENT, alpha:a*rv });
  txt(I.unit, X, 446, { font:"mono", weight:600, size:40, track:1, color:PAPER, alpha:a*rv });
  var BL = B[B.length-1];
  txt(I.cav, X, 860, { font:"mono", weight:700, size:36, track:2, color:PAPER, alpha:a*ease(inv(t, BL-0.2, BL+0.6)) });
  /* the silent beat: a one-second bar that sweeps at real speed */
  if(c.feel){
    var fA = win(t, c.feel[0]-0.3, c.feel[0]+0.3, c.feel[1]-0.3, c.feel[1]+0.3);
    g.save(); g.globalAlpha = a*0.3; g.fillStyle = PAPER; g.fillRect(X, 700, 1680, 4);
    g.globalAlpha = a*lerp(0.4, 1, fA); g.fillStyle = ACCENT; g.fillRect(X, 698, 1680*frac(t - c.feel[0]), lerp(4, 10, fA)); g.restore();
  }
}

function renderAt(t){
  t = clamp(t,0,DUR);
  var frame = Math.round(t*FPS);
  g.setTransform(1,0,0,1,0,0); g.globalAlpha = 1;
  var tint = INK;
  for(var i=0;i<CH.length;i++){ var c = CH[i], k = win(t, c.s-0.8, c.s+0.4, c.e-0.4, c.e+0.8); if(k>0) tint = mix(INK, INFO[c.name].tint, k); }
  g.fillStyle = tint; g.fillRect(0,0,W,H);
  var lx = 900 + 500*Math.sin(TAU*t/47), ly = 520 + 120*Math.sin(TAU*t/31);
  var l = g.createRadialGradient(lx, ly, 40, lx, ly, 1100);
  l.addColorStop(0,"rgba(255,235,210,0.07)"); l.addColorStop(1,"rgba(255,235,210,0)");
  g.fillStyle = l; g.fillRect(0,0,W,H);

  /* cold open: composed on frame 0 */
  var oA = 1 - ease(inv(t, OPEN_END - 0.4, OPEN_END + 0.4));
  txt("YOUR TITLE, COMPOSED ON FRAME 0", 120, 420, { font:"disp", weight:800, size:fit("YOUR TITLE, COMPOSED ON FRAME 0",{font:"disp",weight:800,size:84},1680), color:PAPER, alpha:oA });

  for(var j=0;j<CH.length;j++){
    var cc = CH[j], a = win(t, cc.s-0.2, cc.s+0.6, cc.e-0.5, cc.e+0.1);
    if(a > 0.001) block(cc, t, a);
  }

  var tA = win(t, OUTRO_S - 0.2, OUTRO_S + 0.8, END_SCREEN - 0.5, END_SCREEN + 0.5);
  txt("THE TURN", 120, 420, { font:"disp", weight:800, size:84, color:PAPER, alpha:tA });

  /* end screen: keep the right half clear for YouTube's end-screen elements */
  var eA = ease(inv(t, END_SCREEN, END_SCREEN + 1.0));
  txt(BRAND, 120, 500, { font:"disp", weight:800, size:84, color:PAPER, alpha:eA });

  finish(frame);
}
