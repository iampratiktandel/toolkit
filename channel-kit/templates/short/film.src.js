/* =========================================================================
   STARTER SHORT: "How many times will your heart beat today?"
   1080 x 1920. Every pixel is a pure function of t: no Date, no Math.random,
   no state carried between frames. Randomness is seeded once in setup().
   Beats: Hook (0-4) / Anchor (4-11) / Climb (11-17) / Feel (17-22, silent) / Turn.
   Replace everything below the helpers with your own film.
   ========================================================================= */

/* ---- palette: the brand constants, then this film's own world ---- */
var INK = "#0d0e12", PAPER = "#f1ede4", ACCENT = "#ff6a1a";      /* brand: ACCENT only on the measured number */
var DIM = "rgba(241,237,228,0.62)", HEART = "#e8615c", TINT = "#1c0d11";
var BRAND = "YOUR CHANNEL";                                         /* watermark text */

/* ---- helpers ---- */
function clamp(v,a,b){ return v<a?a:v>b?b:v; }
function lerp(a,b,t){ return a+(b-a)*t; }
function inv(t,a,b){ return clamp((t-a)/(b-a),0,1); }
function ease(x){ return x<0.5 ? 4*x*x*x : 1-Math.pow(-2*x+2,3)/2; }
function easeOut(x){ return 1-Math.pow(1-x,3); }
/* fade in over a..b, hold, fade out over c..d */
function win(t,a,b,c,d){ if(t<=a||t>=d) return 0; if(t<b) return ease(inv(t,a,b)); if(t<=c) return 1; return 1-ease(inv(t,c,d)); }
function rng(seed){ var a=seed>>>0; return function(){ a=(a+0x6D2B79F5)|0; var t=Math.imul(a^(a>>>15),1|a); t=(t+Math.imul(t^(t>>>7),61|t))^t; return ((t^(t>>>14))>>>0)/4294967296; }; }
/* loop-safe wobble: k whole cycles per film, so the last frame flows into the first */
function wob(t,k,ph){ return Math.sin(TAU*k*t/DUR + ph); }
function fmt(n){ return Math.floor(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
function setFont(o){
  g.font = (o.weight||700) + " " + o.size + "px " + (o.font==="mono" ? MONO : DISP);
  g.fontStretch = o.font==="mono" ? "normal" : "expanded";
  g.letterSpacing = (o.track||0) + "px";
}
function txt(s,x,y,o){
  var a = o.alpha===undefined?1:o.alpha; if(a<=0.001) return;
  g.save(); setFont(o); g.globalAlpha = a;
  g.shadowColor = "rgba(0,0,0,0.45)"; g.shadowBlur = 16; g.shadowOffsetY = 2;
  g.fillStyle = o.color||PAPER; g.textAlign = o.align||"left"; g.textBaseline = "alphabetic";
  g.fillText(s,x,y); g.restore();
}
/* shrink a line until it fits maxW (never below the type floor you set) */
function fit(s,o,maxW,floor){ var size=o.size; g.save(); for(;size>(floor||40);size-=2){ setFont({font:o.font,weight:o.weight,size:size,track:o.track}); if(g.measureText(s).width<=maxW) break; } g.restore(); return size; }

/* ---- furniture: watermark, grain, vignette (built once in setup) ---- */
var GRAIN = null, VIGNETTE = null;
function setup(){
  var c = document.createElement("canvas"); c.width = W/2; c.height = H/2;
  var m = c.getContext("2d"), img = m.createImageData(c.width, c.height), r = rng(99);
  for(var i=0;i<img.data.length;i+=4){ var v = 110 + r()*36; img.data[i]=img.data[i+1]=img.data[i+2]=v; img.data[i+3]=255; }
  m.putImageData(img,0,0); GRAIN = c;
  var v2 = document.createElement("canvas"); v2.width = W; v2.height = H;
  var m2 = v2.getContext("2d"), gr = m2.createRadialGradient(W/2,H*0.42,H*0.2,W/2,H*0.42,H*0.75);
  gr.addColorStop(0,"rgba(0,0,0,0)"); gr.addColorStop(1,"rgba(0,0,0,0.6)");
  m2.fillStyle = gr; m2.fillRect(0,0,W,H); VIGNETTE = v2;
}
function watermark(){
  txt(BRAND, 64, 96, { font:"mono", weight:600, size:26, track:6, color:PAPER, alpha:0.34 });
}
function finish(frame){
  watermark();
  g.drawImage(VIGNETTE,0,0);
  /* grain offset per frame: every frame differs, so the render's duplicate check never trips */
  g.save(); g.globalAlpha = 0.05; g.globalCompositeOperation = "overlay";
  var ox = (frame*173)%(W/2), oy = (frame*311)%(H/2);
  for(var gx=-1; gx<=1; gx++) for(var gy=-1; gy<=1; gy++) g.drawImage(GRAIN, gx*W - ox*2 + W, gy*H - oy*2 + H, W, H);
  g.restore();
}

/* ---- the film ---- */
var BPM = 70, P = 60/BPM;              /* see sources.md */
function pulse(t){ var ph = (t % P)/P; return Math.exp(-ph*9); }   /* 1 at each beat, decaying */

function renderAt(t){
  t = clamp(t,0,DUR);
  var frame = Math.round(t*FPS);
  g.setTransform(1,0,0,1,0,0); g.globalAlpha = 1;

  /* background: the film's own tint, with slow light that loops with the film */
  g.fillStyle = TINT; g.fillRect(0,0,W,H);
  var lx = W/2 + 220*wob(t,1,0), ly = 760 + 140*wob(t,1,1.7);
  var l = g.createRadialGradient(lx, ly, 40, lx, ly, 1100);
  l.addColorStop(0,"rgba(255,200,190,0.10)"); l.addColorStop(1,"rgba(255,200,190,0)");
  g.fillStyle = l; g.fillRect(0,0,W,H);

  /* HOOK: fully composed on frame 0, no fade from black. It asks: the answer
     stays off screen until the grid's count reaches it at 17 s. */
  var hookA = 1 - ease(inv(t, 3.6, 4.4)) + ease(inv(t, DUR - 1.0, DUR));   /* returns at the end: the loop */
  txt("ABOUT", 96, 456, { font:"mono", weight:600, size:44, track:8, color:DIM, alpha:hookA });
  txt("???,???", 90, 680, { font:"mono", weight:700, size:fit("???,???",{font:"mono",weight:700,size:210},900,120), track:-4, color:ACCENT, alpha:hookA });
  txt("HEARTBEATS", 96, 790, { font:"disp", weight:800, size:84, color:PAPER, alpha:hookA });
  txt("TODAY?", 96, 885, { font:"disp", weight:800, size:84, color:PAPER, alpha:hookA });

  /* ANCHOR: one beat at real speed, a pulsing heart-coloured disc */
  var anA = win(t, 4.0, 4.8, 10.6, 11.4);
  if(anA > 0.001){
    var b = pulse(t), r0 = 150 + 46*b;
    var rg = g.createRadialGradient(W/2, 760, 10, W/2, 760, r0*2.2);
    rg.addColorStop(0, "rgba(232,97,92," + (0.55*anA) + ")"); rg.addColorStop(1, "rgba(232,97,92,0)");
    g.fillStyle = rg; g.fillRect(0, 300, W, 920);
    g.save(); g.globalAlpha = anA; g.fillStyle = HEART; g.beginPath(); g.arc(W/2, 760, r0, 0, TAU); g.fill(); g.restore();
    txt("70 BEATS A MINUTE", W/2, 1120, { font:"mono", weight:700, size:52, track:2, color:PAPER, alpha:anA, align:"center" });
    txt("AT REST", W/2, 1186, { font:"mono", weight:600, size:44, track:6, color:DIM, alpha:anA*ease(inv(t,6.5,7.2)), align:"center" });
  }

  /* CLIMB + FEEL: a 10 x 10 grid, 1 dot = 1,000 beats, filling to a day */
  var grA = ease(inv(t, 10.8, 11.6)) * (1 - ease(inv(t, DUR - 1.2, DUR - 0.2)));
  if(grA > 0.001){
    /* an hour (4.2 dots) while the narration says it, then the rest of the day in 2.4 s */
    var fill = t < 14.6 ? 4.2*ease(inv(t, 11.8, 14.2)) : 4.2 + 95.8*ease(inv(t, 14.6, 17.0));
    var x0 = 150, y0 = 560, p = 78;
    for(var i=0;i<100;i++){
      var x = x0 + (i%10)*p, y = y0 + Math.floor(i/10)*p, on = i < fill;
      var beat = on ? 0.25*pulse(t - i*0.004) : 0;
      g.save(); g.globalAlpha = grA*(on ? 0.9 : 0.16); g.fillStyle = on ? HEART : PAPER;
      g.beginPath(); g.arc(x, y, on ? 24 + 8*beat : 10, 0, TAU); g.fill(); g.restore();
    }
    var label = t < 13.4 ? "1 DOT = 1,000 BEATS" : t < 14.6 ? "1 HOUR: ABOUT 4,200" : t < 17.0 ? "TO MIDNIGHT..." : "1 DAY: ABOUT 100,800";
    txt(label, 96, 420, { font:"mono", weight:700, size:52, track:1, color:PAPER, alpha:grA });
    txt(fmt(fill*1008), 96, 1420, { font:"mono", weight:700, size:120, track:-3, color:ACCENT, alpha:grA });
  }

  finish(frame);
}
