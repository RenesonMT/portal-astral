import {buildEditor,publishWorldThemes,ID} from "./editor.mjs";
import {preset,validateTheme,createThemeFrame} from "./theme-core.mjs";
let activeFrame=null,activeHost=null,activeSignature='',failedSignature='',readyTimer=0;
function getTheme(kind){try{const t=game.settings.get(ID,kind+"Theme");return t?validateTheme(t,kind):null}catch{return null}}
function notify(message){globalThis.ui?.notifications?.info(message)}
Hooks.once("init",()=>{
 for(const kind of ["login","pause"])game.settings.register(ID,kind+"Theme",{scope:"world",config:false,type:Object,default:{},requiresReload:false,onChange:()=>{if(kind==="pause"&&game.ready)applyPause()}});
 game.settings.register(ID,"pauseFullscreen",{name:"Pausa em tela inteira",hint:"Expande somente o tema personalizado da pausa para a tela toda. Desativado mantém a área compacta.",scope:"world",config:true,type:Boolean,default:false,requiresReload:false,onChange:()=>{if(game.ready)applyPause()}});
 const Base=globalThis.foundry?.applications?.api?.ApplicationV2;if(!Base)return;
 class PortalAstralEditor extends Base {
  static DEFAULT_OPTIONS={id:"portal-astral-editor",tag:"section",window:{title:"Portal Astral — Editor Universal",resizable:true},position:{width:1040,height:710}};
  async _renderHTML(){const container=document.createElement("div");if(!game.user?.isGM){container.textContent="Apenas o Mestre pode abrir o editor.";return container}this._editor?.dispose();this._editor=buildEditor(container,{load:kind=>getTheme(kind)||(kind==="pause"&&game.settings.get(ID,"enabled")?preset("pause"):null),worldTitle:game.world.title,notify,save:async(kind,t)=>{if(!game.user.isGM)throw Error("Apenas o Mestre pode salvar.");await game.settings.set(ID,kind+"Theme",validateTheme(t,kind));if(kind==="pause")applyPause()},publish:game.user.isGM?async(t)=>{if(!game.user?.isGM)throw Error("Apenas o Mestre pode publicar.");const picker=globalThis.CONFIG?.ux?.FilePicker??foundry.applications.apps?.FilePicker?.implementation??globalThis.FilePicker?.implementation;if(!picker?.upload)throw Error("FilePicker indisponível nesta versão.");return publishWorldThemes(t,{worldId:game.world.id,route:p=>foundry.utils.getRoute(p),upload:(...a)=>picker.upload(...a),save:async(kind,theme)=>{if(!game.user.isGM)throw Error("Apenas o Mestre pode publicar.");await game.settings.set(ID,kind+"Theme",theme);if(kind==="pause")applyPause()}})}:null});return container}
  _replaceHTML(result,content){content.replaceChildren(result)}
  async close(options){this._editor?.dispose();return super.close(options)}
 }
 game.settings.registerMenu(ID,"visualEditor",{name:"Editor universal de temas",label:"Abrir editor",hint:"Edite HTML, CSS e comandos JS sanitizados, mídia e prévia da entrada e da pausa.",icon:"fa-solid fa-stars",type:PortalAstralEditor,restricted:true});
});

/** Keep the sandbox mounted and warm; the native caption is never removed. */
function cleanupPause(){
 clearTimeout(readyTimer);readyTimer=0;activeFrame?.dispose();activeFrame=null;activeHost?.remove();activeHost=null;activeSignature="";
 document.documentElement.classList.remove("astral-pause-suppress");
}
function applyPause(force=false){
 const theme=getTheme("pause");
 if(!theme?.enabled){failedSignature="";cleanupPause();return}
 let full=false;try{full=!!game.settings.get(ID,"pauseFullscreen")}catch{}
 const root=document.querySelector("#pause");
 const original=root?.querySelector(":scope > figcaption")?.textContent?.trim()||game.i18n?.localize?.("GAME.Paused")||"Jogo pausado";
 const sig=JSON.stringify([theme,full,original]);
 const paused=typeof game.paused==="boolean"?game.paused:!!root?.classList.contains("paused");
 if(force)failedSignature="";
 if(failedSignature===sig){cleanupPause();return}
 if(activeHost?.isConnected&&activeFrame?.frame.isConnected&&sig===activeSignature){
   activeHost.classList.toggle("astral-pause-visible",paused&&activeFrame.ready);
   return;
 }
 cleanupPause();
 // Suppress native immediately, before the new frame can paint. On any error, fail open.
 document.documentElement.classList.add("astral-pause-suppress");
 activeSignature=sig;
 let host=null;
 try{
  host=document.createElement("div");host.id="portal-astral-pause-host";host.className=full?"astral-pause-fullscreen":"astral-pause-compact";
  host.setAttribute("aria-hidden","true");
  const instance=createThemeFrame(theme,{pauseLabel:original,onReady:()=>{
   if(activeFrame!==instance||!host.isConnected)return;
   clearTimeout(readyTimer);readyTimer=0;
   host.classList.toggle("astral-pause-visible",typeof game.paused==="boolean"?game.paused:!!document.querySelector("#pause")?.classList.contains("paused"));
  }});
  activeFrame=instance;activeHost=host;
  instance.frame.className="astral-pause-frame";instance.frame.tabIndex=-1;instance.frame.setAttribute("aria-hidden","true");
  instance.frame.style.cssText="border:0;display:block;width:100%;height:100%;background:transparent;color-scheme:dark;pointer-events:none";
  host.append(instance.frame);document.body.append(host);
  readyTimer=setTimeout(()=>{if(activeFrame===instance&&!instance.ready){failedSignature=sig;cleanupPause()}},3200);
 }catch{host?.remove();failedSignature=sig;cleanupPause()}
}
Hooks.on("renderGamePause",()=>applyPause());
Hooks.on("pauseGame",()=>applyPause());
Hooks.once("ready",()=>applyPause());
window.addEventListener("pagehide",cleanupPause,{once:true});

