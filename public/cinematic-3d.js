/* REAL WEBGL EXPERIENCE / The Soul of Thar
   Three.js perspective camera, physically positioned architecture, dunes, lamps and particle atmosphere.
   Hooks into the cinematic sections WITHOUT touching the original entry animation.
   Original cover and booking logic remain unchanged.
*/
(function(){
 "use strict";
 var hero=document.querySelector(".thar-hero"), film=document.querySelector(".thar-film-sticky"), wrap=document.querySelector(".thar-film"), THREE=window.THREE;
 if(!hero||!film||!wrap||!THREE||!THREE.WebGLRenderer) return;
 var reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
 var canvas=document.createElement("canvas");canvas.className="thar-webgl";
 var scene=new THREE.Scene();scene.background=new THREE.Color(0x8d6350);scene.fog=new THREE.FogExp2(0x8d6350,.0065);
 var camera=new THREE.PerspectiveCamera(51,1,.1,550);
 var renderer;
 try{renderer=new THREE.WebGLRenderer({canvas:canvas,antialias:true,alpha:false,powerPreference:"high-performance"});}
 catch(err){return}
 renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
 renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.2;
 var hemi=new THREE.HemisphereLight(0xfbd9a7,0x483426,1.6);scene.add(hemi);
 var sun=new THREE.DirectionalLight(0xffc17d,3.1);sun.position.set(-40,75,-80);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.camera.left=-90;sun.shadow.camera.right=90;sun.shadow.camera.top=100;sun.shadow.camera.bottom=-80;scene.add(sun);
 var mat=(color,roughness)=>new THREE.MeshStandardMaterial({color:color,roughness:roughness||.9});
 var stone=mat(0xb98b62),trim=mat(0xe2b579,.72),wood=mat(0x533223),canvasMat=mat(0xd5bd92),nightGold=new THREE.MeshStandardMaterial({color:0xf6c482,emissive:0xff9a37,emissiveIntensity:2});
 var dark=mat(0x2e211c),groundMat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,metalness:0});
 // Displaced terrain with physically curved dunes and sand colour variation.
 function height(x,z){return 2.6*Math.sin(z*.048+x*.018)+1.55*Math.sin(x*.078-z*.035)+.7*Math.cos(x*.13+z*.035)-3;}
 var terrain=new THREE.PlaneGeometry(460,460,145,145);terrain.rotateX(-Math.PI/2);
 var pp=terrain.attributes.position;var cols=[];
 var high=new THREE.Color(0xc99b65),low=new THREE.Color(0x83563b),shade=new THREE.Color();
 for(var i=0;i<pp.count;i++){var xx=pp.getX(i),zz=pp.getZ(i);var yy=height(xx,zz);pp.setY(i,yy);shade.copy(low).lerp(high,Math.max(.1,Math.min(1,(yy+7)/11)));cols.push(shade.r,shade.g,shade.b)}
 terrain.setAttribute("color",new THREE.Float32BufferAttribute(cols,3));terrain.computeVertexNormals();
 var dunes=new THREE.Mesh(terrain,groundMat);dunes.receiveShadow=true;scene.add(dunes);
 // Ancient carved sandstone gateway; a true architectural foreground 3D object.
 var portal=new THREE.Group();scene.add(portal);
 function box(w,h,d,x,y,z,m,parent){var o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;(parent||scene).add(o);return o}
 box(2.8,13,2.9,-9,2,0,stone,portal);box(2.8,13,2.9,9,2,0,stone,portal);
 box(20,1.25,3.2,0,9.2,0,stone,portal);box(24,1,3.8,0,10.15,0,trim,portal);
 // Carved arches from tube spline: vault silhouette instead of a flat photograph.
 for(var k=0;k<3;k++){
   var archPoints=[];
   for(var a=0;a<=64;a++){var th=Math.PI-(a/64)*Math.PI;archPoints.push(new THREE.Vector3(7.6*Math.cos(th),7.9+2.7*Math.sin(th)+(a===32?.4:0),-1.2+k*1.2))}
   var curve=new THREE.CatmullRomCurve3(archPoints);
   portal.add(new THREE.Mesh(new THREE.TubeGeometry(curve,72,.24,8,false),k===1?trim:stone));
 }
 for(var side of [-1,1]) for(var j=0;j<6;j++){box(2.5,.2,.35,side*9,1+j*2,1.55,trim,portal)}
 portal.position.set(0,3.8,23);
 // Tented architecture constructed from real 3D meshes; these are spatial prototypes,
 // pending authentic photogrammetry / resort photos.
 var camp=new THREE.Group();scene.add(camp);
 function tent(x,z,scale,angle){
  var g=new THREE.Group();camp.add(g);g.position.set(x,height(x,z)+.7,z);g.rotation.y=angle;g.scale.setScalar(scale);
  var plinth=new THREE.Mesh(new THREE.CylinderGeometry(7,7.3,.7,12),stone);plinth.position.y=0;plinth.receiveShadow=true;g.add(plinth);
  var wall=new THREE.Mesh(new THREE.CylinderGeometry(5.2,5.6,5.2,12,1,false),canvasMat);wall.position.y=3;wall.castShadow=true;g.add(wall);
  var roof=new THREE.Mesh(new THREE.ConeGeometry(6.8,5.7,12,1),new THREE.MeshStandardMaterial({color:0xb78954,roughness:1,side:THREE.DoubleSide}));roof.position.y=8.35;roof.castShadow=true;g.add(roof);
  var entrance=box(2.6,3.9,.16,0,2.6,5.55,wood,g);
  box(2.9,.16,.45,0,4.52,5.58,trim,g);box(.18,4.1,.4,-1.48,2.56,5.57,trim,g);box(.18,4.1,.4,1.48,2.56,5.57,trim,g);
  var stairs=box(3.4,.35,2.1,0,-.2,6.6,stone,g);
  function torch(px,pz){var stand=box(.16,1.8,.16,px,1.1,pz,wood,g);var lamp=new THREE.Mesh(new THREE.SphereGeometry(.34,10,10),nightGold);lamp.position.set(px,2.1,pz);g.add(lamp);var glow=new THREE.PointLight(0xffa645,3,11,2);glow.position.copy(lamp.position);g.add(glow)}
  torch(-4.6,6);torch(4.6,6);
  return g
 }
 tent(-14,-24,1,0.2);tent(12,-34,1.12,-.35);tent(-19,-53,1.07,.55);tent(22,-59,.95,-.15);
 // Lanterns line a path, with physically located light sources.
 for(var ii=0;ii<12;ii++){
  var z=17-ii*7.2,x=Math.sin(ii*.75)*2.1;
  for(var s of [-1,1]){var bx=x+s*5.2,by=height(bx,z);box(.18,2.3,.18,bx,by+1.1,z,wood);
   var cap=new THREE.Mesh(new THREE.CylinderGeometry(.33,.33,.7,8),nightGold);cap.position.set(bx,by+2.6,z);scene.add(cap);
   if(ii%2===0){var pl=new THREE.PointLight(0xffbc6a,1.3,10,2);pl.position.copy(cap.position);scene.add(pl)}
  }
 }
 // Palm-like silhouettes / scrub vegetation on either side of the camera path.
 var plant=mat(0x665b3d);
 for(var n=0;n<110;n++){
   var xx=(Math.random()-.5)*170,zz=(Math.random()-.5)*190;
   if(Math.abs(xx)<7&&zz>-30&&zz<30)continue;
   var spr=new THREE.Mesh(new THREE.ConeGeometry(.3+Math.random()*.7,.6+Math.random()*1.5,5),plant);
   spr.position.set(xx,height(xx,zz)+.45,zz);spr.rotation.z=(Math.random()-.5)*.6;scene.add(spr);
 }
 // Atmospheric specks, distant warm evening haze and stars.
 var dustPositions=new Float32Array(650*3);
 for(var v=0;v<650;v++){dustPositions[v*3]=(Math.random()-.5)*170;dustPositions[v*3+1]=Math.random()*38+2;dustPositions[v*3+2]=(Math.random()-.5)*170}
 var dg=new THREE.BufferGeometry();dg.setAttribute("position",new THREE.BufferAttribute(dustPositions,3));
 var dust=new THREE.Points(dg,new THREE.PointsMaterial({size:.13,color:0xffddad,transparent:true,opacity:.6,sizeAttenuation:true,depthWrite:false}));scene.add(dust);
 var stars=new THREE.Group();scene.add(stars);
 for(var j=0;j<180;j++){var ang=Math.random()*Math.PI*2,rad=110+Math.random()*65,y=65+Math.random()*75;var st=new THREE.Mesh(new THREE.SphereGeometry(.08+Math.random()*.13,4,4),new THREE.MeshBasicMaterial({color:0xffead9}));st.position.set(rad*Math.sin(ang),y,-rad*Math.cos(ang));stars.add(st)}
 stars.visible=false;
 var frames=film.querySelectorAll(".thar-film-frame");frames.forEach(function(el){el.style.display="none"});
 hero.querySelector(".thar-hero-image").style.opacity=0;
 function resize(){var w=window.innerWidth,h=window.innerHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()}resize();
 window.addEventListener("resize",resize,{passive:true});
 var position=new THREE.Vector3(),target=new THREE.Vector3(),clock=new THREE.Clock(),ready=false;
 var camPoints=[
  [0,8,73,0,4,-28],
  [0,7,43,0,4,-35],
  [-1,5,13,-2,4,-44],
  [-8,6,-14,-12,4,-38],
  [0,7,-35,0,4,-65],
  [15,8,-57,14,4,-82]
 ];
 function smooth(t){return t*t*(3-2*t)}
 function segment(u){var amount=u*(camPoints.length-1),i=Math.min(camPoints.length-2,Math.floor(amount)),f=smooth(amount-i),a=camPoints[i],b=camPoints[i+1];return a.map(function(v,j){return v+(b[j]-v)*f})}
 function update(){
  if(document.hidden)return;
  var y=window.scrollY||0,vh=window.innerHeight||700;
  var first=y<vh*1.12;
  var fr=wrap.getBoundingClientRect(),visible=fr.top<vh&&fr.bottom>0;
  if(!first&&!visible){canvas.style.visibility="hidden";return}
  if(first&&canvas.parentNode!==hero)hero.prepend(canvas);
  if(!first&&canvas.parentNode!==film)film.prepend(canvas);
  canvas.style.visibility="visible";
  var p=first?Math.min(1,y/Math.max(vh,1))*.2:.2+Math.max(0,Math.min(1,-fr.top/Math.max(1,wrap.offsetHeight-vh)))*.8;
  var key=segment(Math.max(0,Math.min(.9999,p))),now=clock.elapsedTime;
  var mx=mouseX*.35,my=mouseY*.15;
  camera.position.set(key[0]+mx,key[1]+Math.sin(now*.44)*.11+my,key[2]);
  target.set(key[3],key[4],key[5]);camera.lookAt(target);
  var night=Math.max(0,Math.min(1,(p-.65)*3));
  scene.background.set(0x96664c).lerp(new THREE.Color(0x101c2f),night);
  scene.fog.color.copy(scene.background);sun.intensity=3.1-night*2.8;hemi.intensity=1.6-night*.9;
  nightGold.emissiveIntensity=.8+night*4;stars.visible=night>.1;
  dust.rotation.y=now*.0015;
  renderer.render(scene,camera);
 }
 var mouseX=0,mouseY=0;window.addEventListener("pointermove",function(e){mouseX=(e.clientX/innerWidth-.5)*2;mouseY=(e.clientY/innerHeight-.5)*2},{passive:true});
 function animate(){requestAnimationFrame(animate);update()}animate();
 window.addEventListener("pagehide",function(){renderer.dispose()},{once:true});
 hero.classList.add("has-3d");film.classList.add("has-3d");
})();
