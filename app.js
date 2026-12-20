const $=id=>document.getElementById(id);
const signed=x=>x>0?"+"+x:String(x);
const refs=ids=>ids.map(n=>`<a href="references.html#s${n}">[${n}]</a>`).join(" ");
const effect=r=>r[2].map((v,i)=>v?`<span class="pill">${metrics[i][0]} ${signed(v)}</span>`:"").join("");
const ruleLine=r=>`<article id="${r[0]}"><small>${r[0]} · ${r[0][0]==="I"?"Interaction":"Decision"}</small><h3>${r[1]}</h3>${effect(r)}<p>${r[3]} ${refs(r[5])}</p><div class="note">Assumption · ${r[4]}</div><p class="note">${r[2].map((v,i)=>v?metrics[i][0]+" · "+({5:"secondary effect",10:"direct process change",15:"change to a primary safeguard or barrier"})[Math.abs(v)]:"").filter(Boolean).join(" / ")}</p></article>`;
document.querySelectorAll(".author").forEach(e=>e.textContent=project.name);
document.querySelectorAll(".team").forEach(e=>e.textContent=project.team);
function youtubeId(value){
 const input=String(value||"").trim(), valid=/^[a-zA-Z0-9_-]{11}$/;
 if(valid.test(input))return input;
 try{
  const url=new URL(input.includes("://")?input:"https://"+input);
  if(!["https:","http:"].includes(url.protocol))return "";
  const host=url.hostname.replace(/^(www|m|music)\./,"");
  const [,route,slug]=url.pathname.split("/");
  let id="";
  if(host==="youtu.be")id=route;
  if(["youtube.com","youtube-nocookie.com"].includes(host)){
   if(route==="watch")id=url.searchParams.get("v");
   if(["embed","shorts","live"].includes(route))id=slug;
  }
  return valid.test(id||"")?id:"";
 }catch{return "";}
}
function renderVideo(id){
 const video=$("video"),watch=$("watch");
 if(!id)return;
 const player=document.createElement("iframe");
 player.title="Ayuda Copilot presentation by "+project.name;
 player.referrerPolicy="strict-origin-when-cross-origin";
 player.allow="encrypted-media; picture-in-picture; fullscreen";
 player.allowFullscreen=true;
 player.src="https://www.youtube-nocookie.com/embed/"+id;
 video.replaceChildren(player);
 watch.href="https://www.youtube.com/watch?v="+id;
 watch.hidden=false;
}
if($("video")){
 renderVideo(youtubeId(project.video));
 if(location.protocol==="file:"){
  const form=document.createElement("form");
  form.id="configure";
  form.innerHTML='<label for="video-url">Local setup · Paste your YouTube link</label><input id="video-url" required placeholder="https://youtu.be/…" autocomplete="off"><button>Save config.js</button><div role="status">Replace config.js in this folder with the downloaded file before publishing. Test playback on the hosted site.</div>';
  $("presentation").append(form);
  $("video-url").value=project.video;
  form.onsubmit=e=>{
   e.preventDefault();
   const id=youtubeId($("video-url").value),status=form.querySelector("[role=status]");
   if(!id){status.textContent="Enter a valid YouTube video link or 11-character video ID.";return;}
   const content="const project = "+JSON.stringify({...project,video:"https://youtu.be/"+id},null,2)+";\n";
   const a=document.createElement("a");
   a.href=URL.createObjectURL(new Blob([content],{type:"text/javascript"}));
   a.download="config.js";a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
   renderVideo(id);
   status.textContent="Replace config.js in your website folder with the downloaded file, then publish the folder contents. Test playback on the hosted site.";
  };
 }
}
if($("sources")){
 $("sources").innerHTML=sources.map(([a,t,u,d],i)=>`<article id="s${i+1}"><small>[${i+1}] ${a}</small><h3><a href="${u}">${t} ↗</a></h3>${d}</article>`).join("");
 $("credit").textContent=project.contribution;
 $("verify").textContent=project.verification;
}
if($("rules")){
 $("terms").innerHTML=metrics.map(([m,d])=>`<p><b>${m}</b> · ${d}</p>`).join("");
 $("rules").innerHTML=rules.map(ruleLine).join("");
 if(location.hash)$(location.hash.slice(1))?.scrollIntoView();
}
if($("controls")){
 let state=[...presets["Mixed policy"]],saved=null;
 const buttons=Object.keys(presets);
 $("presets").innerHTML=buttons.map(n=>`<button>${n}</button>`).join("");
 $("controls").innerHTML=choices.map(([title,...opts],i)=>`<fieldset><legend>0${i+1} &nbsp; ${title}</legend><div class="opts">${opts.map(([name],j)=>`<label><input type="radio" name="q${i}" value="${j}"><span>${name}</span></label>`).join("")}</div></fieldset>`).join("");
 const examples={
 '4ps':['4Ps','Pantawid Pamilyang Pilipino Program','Eligible families receive conditional grants linked to health, nutrition and education. Families can raise concerns through the 4Ps Grievance Redress System.',[7,8],4,'If Liza spots an outdated address, how can she challenge the decision?',()=>state[4]?(state[0]?'An assisted desk and an appeal route let a household report an error without its own device. The office must still act before the cutoff.':'The portal accepts appeals, but Ben still needs internet access. I1 reduces accountability by five points.'):'A status notice alone gives Liza no internal route to challenge the record.'],
 aics:['AICS','Assistance to Individuals in Crisis Situations','A social worker considers the person’s circumstances and evidence of need. An endorsement alone does not decide the case.',[9],3,'Who can recognize an urgent need that a standard form misses?',()=>state[3]?'An officer can consider extra evidence before a denial. This takes time. '+(state[4]?'Review notes also support a later appeal (I3).':'There is still no separate internal appeal.'):'An automatic denial skips individual review. '+(state[1]?'An AI ranking error may go unchecked (I5).':'Published criteria help explain the order but cannot capture every unusual need.')],
 ect:['ECT','Emergency Cash Transfer','DSWD provides unconditional cash support to disaster-affected families needing intervention during relief and early recovery. This is the closest parallel to the fictional flood case.',[10],5,'If shelter is due tonight, can a family wait until the next payment run?',()=> (state[5]?'On-demand payment helps a family pay tonight, at a higher computing cost.':'Nightly processing saves computing work but can delay a family’s shelter payment.')+(state[2]?' With linked records, the scheduling choice also changes repeated verification work (I4).':' Application-only checks avoid the additional linked-record penalty.')]
 };
 const requested=new URLSearchParams(location.search).get('case');
 let example=Object.hasOwn(examples,requested)?requested:'ect';
 const picks=document.querySelector('.picks');
 picks.innerHTML=Object.entries(examples).map(([k,v])=>'<button data-key="'+k+'">'+v[0]+'</button>').join('');
 picks.onclick=e=>{if(e.target.dataset.key){example=e.target.dataset.key;paint()}};
 $('trial').onclick=()=>{saved=[...state];state[examples[example][4]]^=1;paint();$('presets').scrollIntoView({block:'start'})};
 function compareProgram(){
  const [short,title,what,ids,k,q,response]=examples[example];
  for(const b of picks.children)b.setAttribute('aria-pressed',String(b.dataset.key===example));
  const alternate=[...state];alternate[k]^=1;
  const before=score(state).values,after=score(alternate).values;
  const diff=after.map((v,j)=>v===before[j]?'':'<span class="pill">'+metrics[j][0]+' '+signed(v-before[j])+'</span>').join('');
  const next=choices[k][alternate[k]+1][0];
  $('context').innerHTML='<h3>'+title+'</h3><p>'+what+' '+refs(ids)+'</p><p class="note">The 500 applications, 300 grants, AI decisions and scores are fictional. These comparisons describe design questions only.</p><b>'+q+'</b><p>'+response()+'</p>';
  $('trial').textContent='Pin current & try '+next;
  $('programResult').innerHTML='<small>'+short+' / Fictional comparison</small><h3>'+q+'</h3><p>'+response()+'</p><b>Switching only to '+next+' would change these scores</b><p>'+diff+'</p><a href="#cases">Choose another program ↑</a>';
 }
 function paint(){
 compareProgram();
 document.querySelectorAll("input").forEach(e=>e.checked=state[+e.name.slice(1)]===+e.value);
 document.querySelectorAll("#presets button").forEach(e=>e.setAttribute("aria-pressed",String(presets[e.textContent].join()==state.join())));
 const {active,values,raw}=score(state);
 const old=saved&&score(saved).values;
 $("bars").innerHTML=metrics.map(([m,d],i)=>`<div class="metric"><div class="line"><b>${m}</b><strong>${values[i]}${old?` <em>Δ ${signed(values[i]-old[i])}</em>`:""}</strong></div><div class="track"><div style="width:${values[i]}%"></div></div><div class="note">${d}</div></div>`).join("");
 $("comparison").textContent=saved?"Compared with "+saved.map((x,i)=>choices[i][x+1][0]).join(" · "):"Pin a policy, then change any decision to see point differences.";
 $("clear").hidden=!saved;
 $("impact").innerHTML=`<h2>Who gains, who loses?</h2><p>${state[0]?"A resident sharing a phone can ask for help, but must share details with a clerk.":"A connected resident can apply immediately. A family without internet may never enter the queue."} ${state[5]?"A household with a bill due today benefits from speed at the expense of extra processing.":"The office saves processing work while an approved family may have to wait overnight."} ${state[3]?"Officers take on extra work to protect applicants from errors.":"Staff clear the queue faster but applicants bear more risk of an incorrect first decision."}</p><h3>Combined effects · ${active.length-6} active</h3>`+(active.slice(6).map(r=>`<p><a href="model.html#${r[0]}">${r[0]} · ${r[1]}</a> ${effect(r)}<br>${r[3]}</p>`).join("")||"No interaction applies. Try linked records with on-demand payments.");
 $("trace").innerHTML=metrics.map(([m],i)=>`<p><b>${m}</b><br>50 ${active.filter(r=>r[2][i]).map(r=>signed(r[2][i])+" ("+r[0]+")").join(" ")} = ${raw[i]}${raw[i]===values[i]?"":" → capped at "+values[i]}</p>`).join("");
 $("why").innerHTML=active.slice(0,6).map(r=>`<p><a href="model.html#${r[0]}">${r[0]} · ${r[1]}</a> ${effect(r)}<br>${r[3]}</p>`).join("");
 }
 $("controls").onchange=e=>{state[+e.target.name.slice(1)]=+e.target.value;paint()};
 $("presets").onclick=e=>{if(e.target.tagName==="BUTTON"){state=[...presets[e.target.textContent]];paint()}};
 $("pin").onclick=()=>{saved=[...state];paint()};
 $("clear").onclick=()=>{saved=null;paint()};
 $("reset").onclick=()=>{state=[...presets["Mixed policy"]];saved=null;paint()};
 paint();
}
