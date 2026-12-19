/* The Kinetic Code - behaviour: hero, team pop-up, masonry gallery (GSAP), counters, tilt, enquiry form.
   Settings (contacts, team, gallery) live in config.js, which loads first. */
var wa=document.getElementById("wa"),ml=document.getElementById("mail"),note=document.getElementById("note");
if(WA_NUMBER){wa.href="https://wa.me/"+WA_NUMBER;wa.target="_blank";wa.rel="noopener"}
if(EMAIL){ml.href="mailto:"+EMAIL}
document.getElementById("f").addEventListener("submit",function(e){
  e.preventDefault();var f=e.target,btn=document.getElementById("send");
  if(!f.reportValidity())return;
  if(!ENQUIRY_URL){note.textContent="The enquiry system is not connected yet. Please message us on Instagram @the_kinetic_code.";return}
  var d=new FormData(f);btn.disabled=true;note.textContent="Sending...";
  fetch(ENQUIRY_URL,{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify({name:d.get("name"),email:d.get("email"),phone:d.get("phone"),message:d.get("message"),website:d.get("website")})})
  .then(function(r){return r.json()}).then(function(j){if(!j.ok)throw 0;f.reset();note.textContent="Thank you. We have received your enquiry and will reply soon."})
  .catch(function(){note.textContent="Sorry, we could not send that. Please try again or message us on Instagram @the_kinetic_code."})
  .then(function(){btn.disabled=false})});
function img(u){var m=u.match(/\/d\/([^\/?]+)/)||u.match(/[?&]id=([^&]+)/);return(u.indexOf("drive.google")>-1&&m)?"https://drive.google.com/thumbnail?id="+m[1]+"&sz=w1600":u}
var hb=document.getElementById("herobg");
if(TEAM_PHOTO){hb.style.backgroundImage='url("'+img(TEAM_PHOTO)+'")'}else{hb.innerHTML='<span class="slot">Team photo goes here (TEAM_PHOTO)</span>'}
function det(m){return m.d&&m.d.length?"<ul>"+m.d.map(function(x){return"<li>"+x+"</li>"}).join("")+"</ul>":""}
function ini(n){return'<span class="ini">'+n.split(" ").map(function(w){return w[0]}).slice(0,2).join("")+'</span>'}
var sil='<svg viewBox="0 0 100 110" aria-hidden="true"><circle cx="50" cy="34" r="20" fill="#f2c230"/><path d="M8 110c0-30 18-46 42-46s42 16 42 46z" fill="#f2c230"/></svg>';
document.getElementById("teamgrid").innerHTML=TEAM.map(function(m,i){
  return '<div class="card member tilt" role="button" tabindex="0" data-i="'+i+'" aria-label="View profile of '+m.n+'"><div class="pic"'+(m.p?' style="background-image:url(\''+img(m.p)+'\')"':'')+'>'+(m.p?'':sil)+'</div><h3>'+m.n+'</h3><p class="role">'+m.r+'</p><span class="more">View profile</span></div>'}).join("");
// ===== Team profile pop-up with contact info =====
var modal=document.getElementById("modal"),lastFocus=null;
function cbtn(label,href,ext){var a=document.createElement("a");a.className="btn ghost";a.textContent=label;a.href=href;if(ext){a.target="_blank";a.rel="noopener"}return a}
function openM(i){var m=TEAM[i];lastFocus=document.activeElement;
  document.getElementById("mname").textContent=m.n;document.getElementById("mrole").textContent=m.r;
  var pe=document.getElementById("mpic");if(m.p){pe.style.backgroundImage='url("'+img(m.p)+'")';pe.innerHTML=""}else{pe.style.backgroundImage="";pe.innerHTML=sil}
  var ul=document.getElementById("mdet");ul.innerHTML="";(m.d||[]).forEach(function(x){var li=document.createElement("li");li.textContent=x;ul.appendChild(li)});ul.hidden=!(m.d&&m.d.length);
  var ph=(m.ph||"").replace(/[^0-9+]/g,""),em=(m.em||"").trim(),ig=(m.ig||"").replace(/[^\w.]/g,""),own=!(ph||em||ig);
  if(own){ph=WA_NUMBER;em=EMAIL;ig="the_kinetic_code"}
  var dg=ph.replace(/\D/g,""),c=document.getElementById("mcon");c.innerHTML="";
  if(dg&&!own)c.appendChild(cbtn("Call "+m.ph,"tel:"+ph));
  if(dg)c.appendChild(cbtn("WhatsApp","https://wa.me/"+dg,1));
  if(em)c.appendChild(cbtn(em,"mailto:"+em+"?subject="+encodeURIComponent("Enquiry for "+m.n)));
  if(ig)c.appendChild(cbtn("Instagram @"+ig,"https://instagram.com/"+ig,1));
  document.getElementById("mchead").textContent=own?"Contact The Kinetic Code":"Contact "+m.n.split(" ")[0];
  document.getElementById("mcwrap").hidden=!c.children.length;
  modal.hidden=false;document.body.classList.add("lock");document.getElementById("mclose").focus()}
function closeM(){modal.hidden=true;document.body.classList.remove("lock");if(lastFocus)lastFocus.focus()}
var tg=document.getElementById("teamgrid");
tg.addEventListener("click",function(e){var c=e.target.closest(".member");if(c)openM(+c.dataset.i)});
tg.addEventListener("keydown",function(e){if((e.key==="Enter"||e.key===" ")&&e.target.classList.contains("member")){e.preventDefault();openM(+e.target.dataset.i)}});
document.getElementById("mclose").onclick=closeM;
modal.addEventListener("click",function(e){if(e.target===modal)closeM()});
document.addEventListener("keydown",function(e){if(modal.hidden)return;if(e.key==="Escape"){closeM();return}
  if(e.key==="Tab"){var vis=[].filter.call(modal.querySelectorAll("button,a[href]"),function(x){return !x.hidden&&x.offsetParent!==null});
    var a=vis[0],z=vis[vis.length-1];if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}}});

// ===== Masonry gallery (GSAP): built from config.js plus photos added with the "Add photo" button =====
var mason=document.getElementById("mason"),gal={io:null,ro:null};
var GH=[400,250,560,340,480,300,440,280,520];
var GPH=[["⚽","Coaching session"],["🩺","Rehab"],["🏆","Events"],["💪","Conditioning"],["🏸","Badminton"],["🏀","Basketball"],["🏊","Swimming"],["🎓","Workshops"],["🤝","Team moments"]];
function renderGallery(list){
  if(!mason)return;
  if(gal.io)gal.io.disconnect();if(gal.ro)gal.ro.disconnect();
  mason.innerHTML="";var box=mason;
  var items=list.length?list.map(function(o,i){o=typeof o==="string"?{p:o}:o;return{img:img(o.p),v:o.v,h:o.h||GH[i%GH.length],t:o.t||LABELS[i%LABELS.length]}}):GPH.map(function(q,i){return{e:q[0],h:GH[i],t:q[1]}});
  var els=items.map(function(it){var d=document.createElement("div");d.className="mi"+(it.img?"":" ph3");d.tabIndex=0;
    d.style.cssText="position:absolute;left:0;top:0;opacity:0";
    d.innerHTML=(it.img?'<div class="mimg" style="background-image:url(\''+it.img+'\')"></div>':'<div class="mimg"><span>'+it.e+'</span></div>')+'<div class="mshift"></div><div class="cap">'+it.t+'</div>';
    if(it.v){d.classList.add("hasv");var vd=document.createElement("video");vd.className="mvid";vd.src=it.v;vd.muted=true;vd.loop=true;vd.playsInline=true;vd.preload="none";if(it.img)vd.poster=it.img;d.insertBefore(vd,d.querySelector(".mshift"));d.addEventListener("click",function(){if(vd.paused){vd.play();d.classList.add("playing")}else{vd.pause();d.classList.remove("playing")}})}
    box.appendChild(d);return d});
  var G=window.gsap,grid=[],entered=false,ready=false,seen=false,lastW=0;
  var reduce=matchMedia("(prefers-reduced-motion:reduce)").matches;
  function move(el,g,anim){
    if(G){var v={x:g.x,y:g.y,width:g.w,height:g.h};anim?G.to(el,Object.assign(v,{duration:.6,ease:"power3.out",overwrite:"auto"})):G.set(el,v)}
    else{el.style.left=g.x+"px";el.style.top=g.y+"px";el.style.width=g.w+"px";el.style.height=g.h+"px"}}
  function layout(){
    var w=box.clientWidth;if(!w||w===lastW)return;lastW=w;
    var W=innerWidth,c=W>=1000?4:W>=600?3:W>=400?2:1,gap=w<500?12:24,cw=(w-(c-1)*gap)/c,hs=[];
    for(var i=0;i<c;i++)hs.push(0);
    grid=items.map(function(it){var k=hs.indexOf(Math.min.apply(null,hs)),h=it.h/400*cw,g={x:k*(cw+gap),y:hs[k],w:cw,h:h};hs[k]+=h+gap;return g});
    box.style.height=Math.max.apply(null,hs)+"px";
    if(entered)els.forEach(function(el,i){move(el,grid[i],true)});
    else enter()}
  function enter(){
    if(entered||!ready||!seen||!grid.length)return;entered=true;
    els.forEach(function(el,i){var g=grid[i];
      if(!G||reduce){move(el,g,false);el.style.opacity=1;return}
      G.fromTo(el,{opacity:0,x:g.x,y:g.y+240,width:g.w,height:g.h,filter:"blur(20px)"},
        {opacity:1,x:g.x,y:g.y,width:g.w,height:g.h,filter:"blur(0px)",duration:1.2,ease:"power3.out",delay:i*.08,clearProps:"filter"})})}
  els.forEach(function(el){
    var sh=el.querySelector(".mshift");
    el.addEventListener("pointerenter",function(e){if(e.pointerType!=="mouse"||!G)return;G.to(el,{scale:.96,duration:.4,ease:"power2.out"});G.to(sh,{opacity:.35,duration:.4})});
    el.addEventListener("pointerleave",function(e){if(e.pointerType!=="mouse"||!G)return;G.to(el,{scale:1,duration:.4,ease:"power2.out"});G.to(sh,{opacity:0,duration:.4})})});
  Promise.all(items.filter(function(i){return i.img}).map(function(i){return new Promise(function(r){var m=new Image();m.onload=m.onerror=r;m.src=i.img})})).then(function(){ready=true;enter()});
  gal.io=new IntersectionObserver(function(es,o){if(es[0].isIntersecting){seen=true;o.disconnect();enter()}},{threshold:.1});gal.io.observe(box);
  gal.ro=new ResizeObserver(layout);gal.ro.observe(box);layout();
}
// Loads the config.js photos plus any uploaded through the website (waits at most 4 seconds for the server)
function loadGallery(){
  if(!mason)return Promise.resolve();
  var remote=ENQUIRY_URL?fetch(ENQUIRY_URL+(ENQUIRY_URL.indexOf("?")>-1?"&":"?")+"action=gallery",{cache:"no-store"}).then(function(r){return r.json()}).then(function(j){return j.ok&&j.items?j.items:[]}).catch(function(){return[]}):Promise.resolve([]);
  var wait=new Promise(function(r){setTimeout(function(){r([])},4000)});
  return Promise.race([remote,wait]).then(function(extra){renderGallery(GALLERY.concat(extra))});
}
loadGallery();

// ===== "Add photo" button: resize the photo in the browser, then upload it to the website's gallery =====
function resizeImage(file){
  return new Promise(function(res,rej){
    var im=new Image(),u=URL.createObjectURL(file);
    im.onload=function(){
      var s=Math.min(1,1600/Math.max(im.width,im.height)),c=document.createElement("canvas");
      c.width=Math.round(im.width*s);c.height=Math.round(im.height*s);
      c.getContext("2d").drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);
      res({data:c.toDataURL("image/jpeg",.85),h:Math.round(400*c.height/c.width)})};
    im.onerror=function(){URL.revokeObjectURL(u);rej(new Error("Could not read this photo. Please use a JPG or PNG."))};
    im.src=u})}
(function(){
  var addBtn=document.getElementById("addPhoto"),upM=document.getElementById("upModal"),upF=document.getElementById("upF"),
      upN=document.getElementById("upNote"),upS=document.getElementById("upSend"),upC=document.getElementById("upClose");
  if(!addBtn||!upM)return;
  var upLast=null;
  function upOpen(){upLast=document.activeElement;upM.hidden=false;document.body.classList.add("lock");upN.textContent="";upF.querySelector("input[name=pw]").focus()}
  function upClose(){upM.hidden=true;document.body.classList.remove("lock");if(upLast)upLast.focus()}
  addBtn.addEventListener("click",upOpen);upC.addEventListener("click",upClose);
  upM.addEventListener("click",function(e){if(e.target===upM)upClose()});
  document.addEventListener("keydown",function(e){if(e.key==="Escape"&&!upM.hidden)upClose()});
  upF.addEventListener("submit",function(e){
    e.preventDefault();if(!upF.reportValidity())return;
    if(!ENQUIRY_URL){upN.textContent="Photo uploads are not connected yet. Please try again later.";return}
    var fd=new FormData(upF);upS.disabled=true;upN.textContent="Preparing photo...";
    resizeImage(fd.get("file")).then(function(r){
      upN.textContent="Uploading...";
      return fetch(ENQUIRY_URL,{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},
        body:JSON.stringify({action:"gallery_upload",pw:fd.get("pw"),caption:fd.get("caption"),data:r.data,h:r.h})})
        .then(function(x){return x.json()}).then(function(j){if(!j.ok)throw new Error(j.error==="server"?"Upload failed. Please try again.":(j.error||"Upload failed."));return j});
    }).then(function(){upF.reset();upClose();return loadGallery()})
    .catch(function(err){upN.textContent=err.message||"Upload failed. Please try again."})
    .then(function(){upS.disabled=false});
  });
})();
// count-up numbers
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;io.unobserve(e.target);
  var el=e.target,n=+el.dataset.n,s=null;function st(ts){s=s||ts;var p=Math.min((ts-s)/1400,1);el.textContent=Math.round(n*(1-Math.pow(1-p,3)))+"+";if(p<1)requestAnimationFrame(st)}requestAnimationFrame(st)})},{threshold:.5});
document.querySelectorAll(".stats b").forEach(function(b){io.observe(b)});
// 3D tilt that follows the pointer, with a moving highlight
if(!matchMedia("(prefers-reduced-motion:reduce)").matches){
document.querySelectorAll(".tilt").forEach(function(el){
  var max=el.classList.contains("crest")?14:8;
  el.addEventListener("pointermove",function(e){
    var r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
    el.style.setProperty("--ry",((x-.5)*2*max)+"deg");el.style.setProperty("--rx",((.5-y)*2*max)+"deg");
    el.style.setProperty("--gx",(x*100)+"%");el.style.setProperty("--gy",(y*100)+"%");
  });
  el.addEventListener("pointerleave",function(){el.style.setProperty("--rx","0deg");el.style.setProperty("--ry","0deg")});
});}
