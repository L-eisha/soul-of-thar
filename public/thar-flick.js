/* Soul of Thar / GSAP 3.12.5 Flick Deck — original entrance untouched. */
(()=>{"use strict";const gsap=window.gsap,rooms=document.querySelector(".thar-rooms");if(!gsap||!rooms||document.querySelector("#thar-flick"))return;
const data=[["NIGHTS","night-aerial.webp"],["LUXURY","luxury-suite.webp"],["THE CAMP","camp-dusk.webp"],["AFTER DARK","night-tents.webp"],["DINING","dining.webp"],["COURTYARD","courtyard.webp"]];
const section=document.createElement("section");section.id="thar-flick";section.setAttribute("aria-label","Explore the resort in interactive 3D");
section.innerHTML='<div class="f-glow"><img><img></div><div class="f-top"><span>THE SOUL OF THAR ✳</span><span>EXPLORE / 06</span></div><div class="f-deck"></div><button class="f-arrow f-prev" aria-label="Previous">←</button><button class="f-arrow f-next" aria-label="Next">→</button><div class="f-bottom"><span class="f-count">01 / 06</span><span>DRAG TO FLICK ↔</span></div>';
rooms.parentNode.insertBefore(section,rooms.nextSibling);
const deck=section.querySelector(".f-deck");
data.forEach(([title,photo],i)=>{const el=document.createElement("article");el.className="f-card";el.innerHTML='<img src="/media/'+photo+'" alt="'+title+' at The Soul of Thar" draggable="false"><div class="f-dim"></div><small>THE SOUL OF THAR / 0'+(i+1)+'</small><h2>'+title+'</h2><a href="/book">EXPLORE & BOOK ↗</a>';deck.appendChild(el)});
const cards=[...deck.children],glows=[...section.querySelectorAll(".f-glow img")],N=cards.length,reduced=matchMedia("(prefers-reduced-motion:reduce)").matches;
let active=0,busy=false,drag=null,timer=null,glowSide=0;
const width=()=>cards[0].getBoundingClientRect().width||260;
const distance=(i,a=active)=>{let d=(i-a+N)%N;if(d>N/2)d-=N;if(d===N/2)d=-d;return d};
const pose=d=>{let m=Math.abs(d),s=Math.sign(d),w=width();return{x:s*Math.pow(m,.7)*w*.52,y:m*w*.015,z:-m*150,rotationY:-s*Math.min(m,3)*20,rotationZ:s*m*2.2,scale:1-m*.035,zIndex:20-m*2,autoAlpha:m>3?0:1}};
function labels(){cards.forEach((card,i)=>{let yes=i===active,m=Math.abs(distance(i));gsap.to(card.querySelector("h2"),{opacity:yes?1:0,y:yes?0:18,duration:reduced?0:.4,delay:yes?.4:0,overwrite:true});gsap.to(card.querySelector("a"),{opacity:yes?1:0,duration:reduced?0:.35,delay:yes?.64:0,overwrite:true});gsap.to(card.querySelector(".f-dim"),{opacity:yes?0:Math.min(.18+m*.2,.8),duration:reduced?0:.6,overwrite:true});card.querySelector("a").tabIndex=yes?0:-1;card.setAttribute("aria-hidden",String(!yes))})}
function glow(instant){let next=1-glowSide;glows[next].src=cards[active].querySelector("img").src;gsap.killTweensOf(glows);gsap.set(glows[next],{opacity:0});gsap.to(glows[next],{opacity:.16,duration:instant?0:.8});gsap.to(glows[glowSide],{opacity:0,duration:instant?0:.8});glowSide=next}
function go(dir){if(busy)return;busy=true;const old=active,c=cards[old],w=width();active=(active+dir+N)%N;section.querySelector(".f-count").textContent=String(active+1).padStart(2,"0")+" / 06";labels();glow(reduced);if(reduced){cards.forEach((n,i)=>gsap.set(n,pose(distance(i))));busy=false;return}cards.forEach((n,i)=>{if(i!==old)gsap.to(n,{...pose(distance(i)),duration:.95,ease:"expo.out",delay:.03*Math.abs(distance(i)),overwrite:true})});let s=dir===1?-1:1;gsap.to(c,{x:s*w*1.05,y:-w*.06,rotationZ:s*14,rotationY:-s*30,scale:.96,duration:.4,ease:"power3.out",overwrite:true,onComplete:()=>{let p=pose(distance(old));gsap.set(c,{zIndex:p.zIndex});gsap.to(c,{...p,duration:.66,ease:"expo.out",overwrite:true,onComplete:()=>{busy=false}})}});gsap.set(cards[active],{zIndex:30})}
const pause=()=>{clearInterval(timer);timer=null};
const resume=()=>{if(!timer&&!reduced&&!section.matches(":hover")&&!document.hidden)timer=setInterval(()=>{if(!busy&&!drag)go(1)},3200)};
section.querySelector(".f-next").addEventListener("click",()=>{pause();go(1);resume()});
section.querySelector(".f-prev").addEventListener("click",()=>{pause();go(-1);resume()});
section.addEventListener("pointerdown",e=>{if(e.button!==0||busy||!e.target.closest(".f-card")||e.target.closest("a"))return;pause();drag={i:active,start:e.clientX,last:e.clientX,time:performance.now(),dx:0,v:0};gsap.killTweensOf(cards[active]);try{section.setPointerCapture(e.pointerId)}catch(err){}});
section.addEventListener("pointermove",e=>{if(!drag)return;let now=performance.now(),dt=Math.max(1,now-drag.time),dx=e.clientX-drag.start;drag.v=(e.clientX-drag.last)/dt;drag.last=e.clientX;drag.time=now;drag.dx=dx;gsap.set(cards[drag.i],{x:dx,y:-Math.abs(dx)*.035,rotationZ:dx/width()*12,rotationY:-dx/width()*22,scale:.985})});
function end(){if(!drag)return;let d=drag;drag=null;if(Math.abs(d.dx)>width()*.22||Math.abs(d.v)>.5)go(d.dx!==0?(d.dx<0?1:-1):(d.v<0?1:-1));else gsap.to(cards[d.i],{...pose(0),duration:.85,ease:"elastic.out(1,0.6)",overwrite:true});resume()}
section.addEventListener("pointerup",end);section.addEventListener("pointercancel",end);
section.addEventListener("mouseenter",pause);section.addEventListener("mouseleave",()=>{if(drag)end();resume()});
document.addEventListener("keydown",e=>{if(!["ArrowLeft","ArrowRight"].includes(e.key)||/input|textarea|select/i.test(document.activeElement.tagName))return;const r=section.getBoundingClientRect();if(r.top>innerHeight||r.bottom<0)return;e.preventDefault();pause();go(e.key==="ArrowRight"?1:-1);resume()});
document.addEventListener("visibilitychange",()=>document.hidden?pause():resume());
window.addEventListener("resize",()=>{if(!busy&&!drag)cards.forEach((c,i)=>gsap.set(c,pose(distance(i))))});
cards.forEach((c,i)=>gsap.set(c,pose(distance(i))));labels();glow(true);
if(!reduced){busy=true;[...cards.keys()].sort((a,b)=>Math.abs(distance(b))-Math.abs(distance(a))).forEach((i,k)=>{const p=pose(distance(i));gsap.fromTo(cards[i],{...p,y:p.y+innerHeight*.9,rotationZ:p.rotationZ+(distance(i)<0?-24:24),autoAlpha:0},{...p,duration:1.4,ease:"expo.out",delay:k*.07,overwrite:true})});gsap.delayedCall(1.75,()=>{busy=false;resume()})}else resume();
})();