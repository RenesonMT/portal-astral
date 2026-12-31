/* Optional pre-login companion. Only host handles native selection; sandbox has no authentication access. */
import {CONFIG} from "./portal-astral.config.mjs";
const SAFE_ID=/^[A-Za-z0-9_-]+$/;
export function mountLogin({theme,createFrame,users,findNative,title}){
 const host=document.createElement("section");host.id="portal-astral-editor-login";host.style.cssText="position:fixed;inset:0;z-index:10000;background:#020203;visibility:hidden;pointer-events:none";
 const classic=document.createElement("button");classic.type="button";classic.textContent="Entrada clássica";classic.style.cssText="position:absolute;right:12px;top:12px;z-index:1;padding:7px 12px";
 const frameSlot=document.createElement("div");frameSlot.style.cssText="position:absolute;inset:0";host.append(frameSlot,classic);document.body.append(host);
 const style=document.createElement("style");style.textContent="form.astral-editor-native:popover-open{position:fixed!important;inset:auto!important;left:50%!important;bottom:5vh!important;transform:translateX(-50%)!important;margin:0!important;width:min(390px,90vw)!important;padding:13px!important;background:#101216ee!important;border:1px solid #8ba7c3!important;border-radius:10px!important;color:#edf4ff!important;box-shadow:0 0 26px #0009!important}form.astral-editor-native:popover-open>h2,form.astral-editor-native:popover-open .form-group:has(select[name=userId]){display:none!important}form.astral-editor-native:popover-open::backdrop{background:transparent!important;pointer-events:none!important}form.astral-editor-native:popover-open footer{display:flex!important;gap:8px!important}body:has(#portal-astral-editor-login:not([hidden])) #notifications{z-index:20000!important}";document.head.append(style);
 let instance=null,selected=null,activeForm=null,priorPopover=null,cancel=null,accountLabel=null,signature="",timer=0,observer=null,disposed=false;
 function detach(){if(!activeForm)return;try{if(activeForm.matches(":popover-open"))activeForm.hidePopover()}catch{}cancel?.remove();accountLabel?.remove();accountLabel=null;activeForm.classList.remove("astral-editor-native");if(priorPopover===null)activeForm.removeAttribute("popover");else activeForm.setAttribute("popover",priorPopover);activeForm=null;cancel=null}
 function back(){detach();selected=null;host.hidden=true;findNative()?.querySelector("select[name=userId]")?.focus({preventScroll:true})}
 function dispose(){if(disposed)return;disposed=true;clearTimeout(timer);observer?.disconnect();detach();instance?.dispose();host.remove();style.remove()}
 function choose(id){
  const f=findNative(),s=f?.querySelector("select[name=userId]"),submit=f?.querySelector("button[type=submit]"),footer=submit?.closest("footer");
  if(!s||!submit||!footer||!Array.from(s.options).some(o=>o.value===id&&!o.disabled))return;
  detach();selected=id;s.value=id;s.dispatchEvent(new Event("change",{bubbles:true}));
  if(typeof f.showPopover!=="function"){back();return}
  priorPopover=f.getAttribute("popover");activeForm=f;accountLabel=document.createElement("p");accountLabel.textContent="Entrar como "+Array.from(s.options).find(o=>o.value===id).textContent.trim();accountLabel.style.cssText="font-weight:700;text-align:center;margin:0 0 8px;color:#edf4ff";f.prepend(accountLabel);f.classList.add("astral-editor-native");f.setAttribute("popover","manual");
  cancel=document.createElement("button");cancel.type="button";cancel.textContent="Voltar";cancel.addEventListener("click",()=>{detach();selected=null});footer.insertBefore(cancel,submit);
  try{f.showPopover();submit.focus({preventScroll:true})}catch{back()}
 }
 function redraw(force=false){
  if(disposed)return;const list=users(),sig=JSON.stringify(list);if(!force&&sig===signature)return;signature=sig;
  if(selected&&!list.some(u=>u.id===selected)){detach();selected=null}
  if(!list.length){back();return}
  clearTimeout(timer);instance?.dispose();
  instance=createFrame(theme,{users:list,title,onSelect:id=>{if(!host.hidden&&host.style.visibility==="visible")choose(id)},onReady:()=>{if(!disposed){clearTimeout(timer);host.hidden=false;host.style.visibility="visible";host.style.pointerEvents="auto"}}});frameSlot.replaceChildren(instance.frame);
  timer=setTimeout(()=>{if(!instance.ready)dispose()},4000);
 }
 classic.addEventListener("click",()=>{back();dispose()});
 observer=new MutationObserver(()=>{if(disposed)return;if(selected&&activeForm&&!activeForm.isConnected){const id=selected;detach();choose(id)}redraw()});
 observer.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:["disabled"]});
 redraw(true);return {dispose,host,get selected(){return selected}};
}
async function init(){
 if(!document.body?.classList.contains("join"))return;
 let game=null,form=null;for(let i=0;i<100;i++){game=globalThis.game;form=document.querySelector("form#join-game-form, form[name=join]");if(game?.world?.id&&form)break;await new Promise(r=>setTimeout(r,200))}
 const id=game?.world?.id;if(!SAFE_ID.test(id||"")||(CONFIG.worldId!=="all"&&CONFIG.worldId!==id)||!form)return;
 try{
  const route=p=>globalThis.foundry?.utils?.getRoute?.(p)??p;
  const core=await import(new URL(route("modules/portal-astral/theme-core.mjs"),location.href).href);
  const response=await fetch(route("worlds/"+id+"/portal-astral-login.json"),{cache:"no-store",credentials:"omit"});
  if(!response.ok||Number(response.headers.get("content-length"))>core.MAX_BYTES)return;
  const text=await response.text();if(new TextEncoder().encode(text).length>core.MAX_BYTES)return;
  const theme=core.validateTheme(JSON.parse(text),"login");if(!theme.enabled)return;
  const findNative=()=>document.querySelector("form#join-game-form, form[name=join]");
  const users=()=>[...(findNative()?.querySelector("select[name=userId]")?.options??[])].filter(o=>o.value&&!o.disabled).map(o=>{const u=game.users?.get(o.value);return {id:o.value,name:o.textContent.trim(),color:String(u?.color??"")}});
  mountLogin({theme,createFrame:core.createThemeFrame,users,findNative,title:CONFIG.title||game.world.title});
 }catch{ /* Native login survives missing, invalid, inaccessible, incompatible config. */ }
}
init();