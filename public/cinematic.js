/* The Soul of Thar / Cinematic Experience
 * Enhances only the website AFTER the original jharokha entrance.
 * Existing cover, shutter timings, booking, payments, admin and enquiry code remain unchanged.
 * Photography is editorial placeholder imagery; replace with approved resort assets before launch.
 */
(function(){
  "use strict";
  var main=document.querySelector("main");
  var cover=document.getElementById("cover");
  var spacer=document.getElementById("spacer");
  if(!main||!cover||!spacer||document.body.classList.contains("thar-designed"))return;
  var plan=document.getElementById("plan");
  if(plan)plan.remove(); // preserve the original enquiry form AND its existing submit event listener.
  var hero=document.createElement("div");
  hero.className="thar-hero";
  hero.setAttribute("aria-label","The Soul of Thar cinematic introduction");
  hero.innerHTML=[
   '<div class="thar-hero-image"></div><div class="thar-hero-grain"></div>',
   '<div class="thar-hero-content">',
   '<p class="thar-eyebrow">SAM SAND DUNES &nbsp; / &nbsp; JAISALMER</p>',
   '<h1>Beyond<br><em>the ordinary.</em></h1>',
   '<p class="thar-hero-sub">A softer pace. A wilder beauty. An intimate escape where the desert becomes a world of its own.</p>',
   '</div>',
   '<div class="thar-hero-bottom"><span>27° N &nbsp; / &nbsp; 70° E</span><span>SCROLL TO WANDER &nbsp; <span class="scroll-tick">↓</span></span></div>'
  ].join("");
  document.body.insertBefore(hero,spacer);
  var markup=[
   '<section class="thar-statement" id="story">',
     '<div class="thar-reveal"><span class="thar-num">01 / THE STORY</span><h2 class="thar-display" style="margin:28px 0 0">A land that<br>asks you to <em>feel.</em></h2></div>',
     '<div class="thar-statement-copy thar-reveal"><p>Beyond the city, where the sand meets an endless sky, there is a place shaped by stillness, warmth and the enduring spirit of Rajasthan. Discover The Soul of Thar, an intimate escape in the heart of Sam.</p><a class="thar-text-link" href="#immersion">ENTER OUR WORLD <span>↗</span></a></div>',
   '</section>',
   '<div class="thar-film" id="immersion" aria-label="Cinematic desert experience">',
    '<div class="thar-film-sticky">',
      '<div class="thar-film-frame is-active" data-frame="0"></div>',
      '<div class="thar-film-frame" data-frame="1"></div>',
      '<div class="thar-film-frame" data-frame="2"></div>',
      '<div class="thar-film-shade"></div>',
      '<div class="thar-film-copy is-active" data-copy="0"><span class="thar-eyebrow">02 / THE ARRIVAL</span><h2>Lose your way.<br><i>Find yourself.</i></h2><p>The journey begins in the hush of the desert, beneath a sky that seems to stretch forever.</p></div>',
      '<div class="thar-film-copy" data-copy="1"><span class="thar-eyebrow">03 / GOLDEN HOURS</span><h2>A thousand<br><i>shades of gold.</i></h2><p>Watch the changing light paint its own story across the dunes.</p></div>',
      '<div class="thar-film-copy" data-copy="2"><span class="thar-eyebrow">04 / AFTER DARK</span><h2>When the<br><i>stars awaken.</i></h2><p>Evenings unfold to the sound of Rajasthani melodies and the glow of a warm gathering.</p></div>',
      '<div class="thar-film-progress"><span class="is-active"></span><span></span><span></span></div>',
    '</div>',
   '</div>',
   '<section class="thar-rooms" id="stay">',
     '<div class="thar-section-top thar-reveal"><div><p class="thar-eyebrow" style="color:#85613f!important">05 / STAY A LITTLE DIFFERENTLY</p><h2>Rest in <em>elegance.</em></h2></div><p>Designed for the kind of quiet that stays with you long after your journey ends.</p></div>',
     '<div class="thar-room-grid">',
      '<article class="thar-room thar-reveal"><div class="thar-room-image"><img loading="lazy" alt="Illustrative luxury room photography" src="https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1100&q=85"><span class="thar-room-index">01 / PRIVATE RETREAT</span></div><div class="thar-room-line"><h3>Luxury Suite</h3><a href="/book" aria-label="Explore Luxury Suite booking">↗</a></div><p>Quiet details, soft textures and desert-inspired warmth. Your own sanctuary beneath the wide Rajasthani sky.</p></article>',
      '<article class="thar-room thar-reveal"><div class="thar-room-image"><img loading="lazy" alt="Illustrative luxury suite photography" src="https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1000&q=85"><span class="thar-room-index">02 / SIGNATURE STAY</span></div><div class="thar-room-line"><h3>Signature Suite</h3><a href="/book" aria-label="Explore Signature Suite booking">↗</a></div><p>Thoughtful comfort and a sense of place. An invitation to slow down and stay a little longer.</p></article>',
     '</div>',
   '</section>',
   '<section class="thar-break"><div class="thar-break-image"></div><div class="thar-break-content thar-reveal"><p class="thar-eyebrow">THE BEAUTY OF DOING NOTHING</p><h2>Let the desert<br><i>set the pace.</i></h2></div></section>',
   '<section class="thar-experiences" id="dining">',
     '<div class="thar-section-top thar-reveal"><div><p class="thar-eyebrow">06 / THE EXPERIENCE</p><h2>Stories worth <em>living.</em></h2></div><p>From golden light to firelit evenings, discover the rhythms of the Thar.</p></div>',
     '<div class="thar-experience-grid">',
       '<article class="thar-experience-card thar-reveal"><img loading="lazy" alt="Illustrative golden desert landscape" src="https://images.unsplash.com/photo-1509316785289-025f5b846b35?auto=format&fit=crop&w=850&q=85"><div class="inner"><small>01 / EXPLORE</small><h3>Across the<br>golden dunes.</h3></div></article>',
       '<article class="thar-experience-card thar-reveal"><img loading="lazy" alt="Illustrative desert landscape photography" src="https://images.unsplash.com/photo-1477587458883-47145ed94245?auto=format&fit=crop&w=850&q=85"><div class="inner"><small>02 / UNWIND</small><h3>Chasing<br>the sunset.</h3></div></article>',
       '<article class="thar-experience-card thar-reveal"><img loading="lazy" alt="Illustrative scenic evening landscape" src="https://images.unsplash.com/photo-1500534623283-312aade485b7?auto=format&fit=crop&w=850&q=85"><div class="inner"><small>03 / GATHER</small><h3>After<br>the daylight.</h3></div></article>',
     '</div>',
   '</section>',
   '<section class="thar-book-banner"><h2>Come for the dunes.<br><i>Stay for the feeling.</i></h2><a href="/book">EXPLORE AVAILABILITY &nbsp; ↗</a></section>',
   '<div class="thar-contact" id="thar-contact-slot"></div>'
  ].join("");
  main.innerHTML=markup;
  if(plan)document.getElementById("thar-contact-slot").appendChild(plan);
  // The opening window and its GSAP shutter timelines have NOT been modified.
  document.body.classList.add("thar-designed");
  var note=document.createElement("div");
  note.className="thar-credit";
  note.textContent="Design preview: photography is illustrative and must be replaced with approved Soul of Thar property images before publishing.";
  document.querySelector("footer")?.after(note);
  var nav=document.querySelector("nav");
  if(nav){var mobile=document.createElement("button");mobile.className="thar-menu-button";mobile.type="button";mobile.textContent="MENU ☰";mobile.setAttribute("aria-label","Toggle menu");mobile.setAttribute("aria-expanded","false");mobile.addEventListener("click",function(){var open=nav.classList.toggle("menu-open");mobile.setAttribute("aria-expanded",String(open));mobile.textContent=open?"CLOSE ×":"MENU ☰"});nav.appendChild(mobile);nav.querySelectorAll("a").forEach(function(a){a.addEventListener("click",function(){nav.classList.remove("menu-open");mobile.setAttribute("aria-expanded","false");mobile.textContent="MENU ☰"})})}
  var reduce=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
  if("IntersectionObserver" in window){
    var reveals=document.querySelectorAll(".thar-reveal");
    var observer=new IntersectionObserver(function(entries){entries.forEach(function(entry){if(entry.isIntersecting){entry.target.classList.add("in-view");observer.unobserve(entry.target)}})},{threshold:.12});
    reveals.forEach(function(node){observer.observe(node)});
  }else document.querySelectorAll(".thar-reveal").forEach(function(e){e.classList.add("in-view")});
  var film=document.getElementById("immersion");
  var frames=[].slice.call(document.querySelectorAll(".thar-film-frame"));
  var copies=[].slice.call(document.querySelectorAll(".thar-film-copy"));
  var progress=[].slice.call(document.querySelectorAll(".thar-film-progress span"));
  var heroImage=hero.querySelector(".thar-hero-image");
  var lastIndex=-1, ticking=false, opened=false;
  function paint(){
    ticking=false;
    var y=window.scrollY||document.documentElement.scrollTop;
    var vh=window.innerHeight||700;
    var p=Math.max(0,Math.min(1,y/Math.max(1,vh)));
    hero.style.opacity=String(Math.max(0,1-Math.max(0,p-.5)*1.95));
    hero.style.visibility=y>vh*1.15?"hidden":"visible";
    if(!reduce){heroImage.style.setProperty("--hero-scale",(1.04+p*.19).toFixed(3));heroImage.style.setProperty("--hero-pan",(p*45).toFixed(0)+"px")}
    if(film){
      var box=film.getBoundingClientRect();
      var total=Math.max(1,film.offsetHeight-vh);
      var fraction=Math.max(0,Math.min(.9999,-box.top/total));
      var idx=Math.max(0,Math.min(2,Math.floor(fraction*3)));
      if(lastIndex!==idx){lastIndex=idx;frames.forEach(function(e,i){e.classList.toggle("is-active",i===idx)});copies.forEach(function(e,i){e.classList.toggle("is-active",i===idx)});progress.forEach(function(e,i){e.classList.toggle("is-active",i===idx)})}
      if(!reduce){frames.forEach(function(e,i){e.style.transform="scale("+(1.13-fraction*.11).toFixed(3)+") translate3d(0,"+((fraction*3-i)*18).toFixed(0)+"px,0)"})}
    }
  }
  function schedule(){if(!ticking){ticking=true;requestAnimationFrame(paint)}}
  window.addEventListener("scroll",schedule,{passive:true});
  window.addEventListener("resize",schedule);
  paint();
  var cursor=document.createElement("div");cursor.className="thar-cursor";document.body.appendChild(cursor);
  if(window.matchMedia&&matchMedia("(pointer:fine)").matches&&!reduce){
   var cx=-100,cy=-100,tx=-100,ty=-100;
   window.addEventListener("pointermove",function(e){tx=e.clientX;ty=e.clientY;cursor.style.opacity="1"},{passive:true});
   document.querySelectorAll("a,button,.thar-room,.thar-experience-card").forEach(function(node){node.addEventListener("pointerenter",function(){cursor.classList.add("active")});node.addEventListener("pointerleave",function(){cursor.classList.remove("active")})});
   (function cursorTick(){cx+=(tx-cx)*.2;cy+=(ty-cy)*.2;cursor.style.left=cx+"px";cursor.style.top=cy+"px";requestAnimationFrame(cursorTick)})();
  }
  // Preserve the existing open button event handler; observe its state only.
  var mo=new MutationObserver(function(){if(document.body.classList.contains("open")&&!opened){opened=true;hero.style.animation="thar-hero-enter 1.4s ease-out both";mo.disconnect()}});
  mo.observe(document.body,{attributes:true,attributeFilter:["class"]});
  document.querySelectorAll(".thar-room-image img,.thar-experience-card img").forEach(function(img){img.addEventListener("error",function(){img.style.display="none";img.parentElement.style.background="linear-gradient(130deg,#49301f,#b18b56,#342318)"})});
})();
