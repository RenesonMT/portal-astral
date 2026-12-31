const ID="portal-astral";
let observer=null,observed=null;const shapes={
 A:["3,33 13,3 23,33","7,23 19,23"],B:["4,33 4,3 18,3 24,9 24,14 18,18 4,18","18,18 24,23 24,28 18,33 4,33"],C:["24,7 18,3 10,3 4,10 4,26 10,33 18,33 24,29"],D:["4,3 4,33 15,33 24,25 24,11 15,3 4,3"],E:["24,3 4,3 4,33 24,33","4,18 20,18"],F:["24,3 4,3 4,33","4,18 20,18"],G:["22,7 17,3 9,3 4,10 4,26 10,33 19,33 24,27 24,19 15,19"],H:["4,3 4,33","24,3 24,33","4,18 24,18"],I:["4,3 24,3","14,3 14,33","4,33 24,33"],J:["3,3 22,3 22,28 18,33 9,33 4,27"],K:["4,3 4,33","24,3 4,19 24,33"],L:["4,3 4,33 24,33"],M:["4,33 4,3 14,18 24,3 24,33"],N:["4,33 4,3 24,33 24,3"],O:["10,3 18,3 24,10 24,25 18,33 10,33 4,25 4,10 10,3"],P:["4,33 4,3 18,3 24,9 24,15 18,21 4,21"],Q:["10,3 18,3 24,10 24,25 18,33 10,33 4,25 4,10 10,3","16,25 28,36"],R:["4,33 4,3 18,3 24,9 24,15 18,21 4,21","14,21 24,33"],S:["24,7 18,3 10,3 4,9 4,14 10,18 18,18 24,24 24,28 18,33 10,33 4,29"],T:["3,3 25,3","14,3 14,33"],U:["4,3 4,25 10,33 18,33 24,25 24,3"],V:["3,3 14,33 25,3"],W:["3,3 8,33 14,20 20,33 25,3"],X:["3,3 25,33","25,3 3,33"],Y:["3,3 14,18 25,3","14,18 14,33"],Z:["4,3 24,3 4,33 24,33"]
};
function constellation(text){
 const chars=Array.from(text.toUpperCase().normalize("NFD"));
 if(chars.some(c=>c!==" "&&!shapes[c]&&!/\p{M}/u.test(c)))return null;
 const ns="http://www.w3.org/2000/svg",svg=document.createElementNS(ns,"svg");svg.classList.add("zenite-constelacao");svg.setAttribute("aria-hidden","true");
 const make=(tag,attrs)=>{const e=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);return e};
 let x=6,previous=null,ordinal=0;
 for(const c of chars){if(c===" "){x+=18;continue}if(/\p{M}/u.test(c)){if(previous){const marks={"\u0301":"13,-1 19,-6","\u0300":"9,-6 15,-1","\u0302":"8,-1 14,-6 20,-1","\u0303":"7,-3 11,-6 17,-1 21,-4","\u0308":"10,-4 18,-4","\u0327":"14,34 11,39 17,39"};if(marks[c])previous.append(make("polyline",{points:marks[c],stroke:"#9cd8ff","stroke-width":".9",fill:"none"}));}continue}
 const seed=++ordinal;const wave=(n)=>Math.sin(seed*12.91+n*6.283);const tilt=wave(1)*6.2,dy=wave(2.3)*3.5;const group=make("g",{transform:"translate("+x+","+(13+dy).toFixed(2)+") rotate("+tilt.toFixed(2)+" 14 18)"}),points=new Set();const jitter=p=>{const [a,b]=p.split(",").map(Number);const dx=Math.sin(seed*8.27+a*3.19+b*.81)*1.35;const dy=Math.cos(seed*4.3+a*.72+b*3.47)*1.15;return (a+dx).toFixed(2)+","+(b+dy).toFixed(2)};
 for(const path of shapes[c]){const dots=path.split(" ").map(jitter);group.append(make("polyline",{points:dots.join(" "),fill:"none",stroke:"#a9d6f5","stroke-opacity":(.72+.19*Math.abs(wave(3.2))).toFixed(2),"stroke-width":"1.15","stroke-linejoin":"round","stroke-linecap":"round"}));dots.forEach(p=>points.add(p))}
 let idx=0;for(const p of points){const [cx,cy]=p.split(",");const scale=1.05+Math.abs(wave(++idx*.73))*.85,bright=.78+Math.abs(wave(idx*1.17))*.22;group.append(make("circle",{cx,cy,r:(scale*2.25).toFixed(2),fill:"#6aaee8",opacity:".28"}),make("circle",{cx,cy,r:scale.toFixed(2),fill:idx%4===0?"#ffffff":"#d5edff",opacity:bright.toFixed(2)}));if(idx%7===0)group.append(make("path",{d:"M"+(Number(cx)-2.5)+" "+cy+"h5M"+cx+" "+(Number(cy)-2.5)+"v5",stroke:"#dff3ff","stroke-width":".4",opacity:".6"}))}
 svg.append(group);previous=group;x+=29+Math.abs(wave(4.4))*4;
 }
 svg.setAttribute("viewBox","0 0 "+(x+3)+" 55");return svg;
}
function validate(caption,image){try{const rect=image.getBoundingClientRect(),box=image.getBBox();if(rect.width>0&&box.width>0&&box.height>0)caption.classList.add("zenite-svg-ready")}catch{} }
function setting(name,fallback){try{return game.settings.get(ID,name)??fallback}catch{return fallback}}
function active(){return !!globalThis.game?.world&&setting("enabled",false)&&setting("pauseTheme",null)?.version!==1}
function apply(root=document.querySelector("#pause")){
 if(!(root instanceof HTMLElement)||root.id!=="pause")return;if(!active()){if(root.classList.contains("zenite-pausa-astral")){root.classList.remove("zenite-pausa-astral");for(const key of ["--portal-pause-seconds","--portal-pause-hue","--portal-pause-size"])root.style.removeProperty(key);const i=root.querySelector(":scope > img.zenite-galaxia");if(i){i.src=i.dataset.astralOriginalSrc||"ui/pause.svg";i.classList.remove("zenite-galaxia");i.classList.toggle("fa-spin",i.dataset.astralOriginalSpin==="true");delete i.dataset.astralOriginalSrc;delete i.dataset.astralOriginalSpin}const c=root.querySelector(":scope > figcaption"),label=c?.querySelector(".zenite-pausa-label");if(label){c.textContent=label.textContent;c.classList.remove("zenite-svg-ready")}}return;}
 const icon=root.querySelector(":scope > img"),caption=root.querySelector(":scope > figcaption");if(!icon||!caption)return;
 root.classList.add("zenite-pausa-astral");root.style.setProperty("--portal-pause-seconds",Math.max(5,Math.min(120,Number(setting("speed",18))||18))+"s");root.style.setProperty("--portal-pause-hue",Math.max(-180,Math.min(180,Number(setting("hue",0))||0))+"deg");root.style.setProperty("--portal-pause-size",Math.max(90,Math.min(250,Number(setting("size",188))||188))+"px");
 if(observed!==root){observer?.disconnect();observed=root;observer=new MutationObserver(()=>apply(root));observer.observe(root,{childList:true,subtree:true})}
 const route=globalThis.foundry?.utils?.getRoute??(p=>p);
 if(!icon.classList.contains("zenite-galaxia")){
  icon.dataset.astralOriginalSrc=icon.getAttribute("src")||"ui/pause.svg";icon.dataset.astralOriginalSpin=String(icon.classList.contains("fa-spin"));icon.src=route("modules/"+ID+"/galaxia.svg");icon.alt="";icon.classList.remove("fa-spin");icon.classList.add("zenite-galaxia");
 }
 if(setting("constellation",true)&&!caption.querySelector(".zenite-constelacao")){
  const original=caption.textContent.trim()||"Jogo pausado";
  const label=document.createElement("span");label.className="zenite-pausa-label";label.textContent=original;
  caption.classList.remove("zenite-svg-ready");try{const image=constellation(original);if(image){caption.replaceChildren(label,image);validate(caption,image)}}catch(error){caption.textContent=original;}
 }
 const generated=caption.querySelector(".zenite-constelacao");if(generated&&!caption.classList.contains("zenite-svg-ready"))validate(caption,generated);
}
Hooks.once("init",()=>{
 const setting=(name,options)=>game.settings.register(ID,name,{scope:"world",config:true,requiresReload:true,...options});
 setting("enabled",{name:"Preset astral legado (v1.0)",hint:"Mantém a pausa astral antiga somente se escolhida; o editor universal tem prioridade.",type:Boolean,default:false});
 setting("speed",{name:"Rotação (segundos por volta)",hint:"5 = rápida; 120 = muito lenta.",type:Number,range:{min:5,max:120,step:1},default:18});
 setting("hue",{name:"Tonalidade (graus)",hint:"0 mantém azul-prata; ajuste a cor do ícone e da constelação.",type:Number,range:{min:-180,max:180,step:5},default:0});
 setting("size",{name:"Tamanho máximo do ícone (px)",hint:"Ajusta a galáxia sem alterar o estado de pausa.",type:Number,range:{min:90,max:250,step:2},default:188});
 setting("constellation",{name:"Legenda constelar",hint:"Estiliza a legenda nativa, preservando o idioma e texto.",type:Boolean,default:true});
});
Hooks.on("renderGamePause",(_app,element)=>{apply(element instanceof HTMLElement?element:document.querySelector("#pause"))});
Hooks.on("pauseGame",()=>{requestAnimationFrame(()=>apply())});
Hooks.once("ready",()=>{
 if(!active())return;
 apply();
});