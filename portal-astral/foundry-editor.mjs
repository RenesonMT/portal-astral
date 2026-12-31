import {buildEditor,publishLogin,ID} from "./editor.mjs";
import {preset,validateTheme,createThemeFrame} from "./theme-core.mjs";
let activeFrame=null,activeRoot=null;
function getTheme(kind){try{const t=game.settings.get(ID,kind+"Theme");return t?validateTheme(t,kind):null}catch{return null}}
function notify(message){globalThis.ui?.notifications?.info(message)}
Hooks.once("init",()=>{
 for(const kind of ["login","pause"])game.settings.register(ID,kind+"Theme",{scope:"world",config:false,type:Object,default:{},requiresReload:false});
 const Base=globalThis.foundry?.applications?.api?.ApplicationV2;if(!Base)return;
 class PortalAstralEditor extends Base {
  static DEFAULT_OPTIONS={id:"portal-astral-editor",tag:"section",window:{title:"Portal Astral — Editor Universal",resizable:true},position:{width:1040,height:710}};
  async _renderHTML(){const container=document.createElement("div");if(!game.user?.isGM){container.textContent="Apenas o Mestre pode abrir o editor.";return container}this._editor?.dispose();this._editor=buildEditor(container,{load:kind=>getTheme(kind)||(kind==="pause"&&game.settings.get(ID,"enabled")?preset("pause"):null),worldTitle:game.world.title,notify,save:async(kind,t)=>{if(!game.user.isGM)throw Error("Apenas o Mestre pode salvar.");await game.settings.set(ID,kind+"Theme",validateTheme(t,kind));if(kind==="pause"){applyPause(true);if(globalThis.ui?.pause?.render)await ui.pause.render({force:true})}},publish:game.user.isGM?async(t)=>{if(!game.user?.isGM)throw Error("Apenas o Mestre pode publicar.");const picker=globalThis.CONFIG?.ux?.FilePicker??foundry.applications.apps?.FilePicker?.implementation??globalThis.FilePicker?.implementation;if(!picker?.upload)throw Error("FilePicker indisponível nesta versão.");return publishLogin(t,{worldId:game.world.id,route:p=>foundry.utils.getRoute(p),upload:(...a)=>picker.upload(...a)})}:null});return container}
  _replaceHTML(result,content){content.replaceChildren(result)}
  async close(options){this._editor?.dispose();return super.close(options)}
 }
 game.settings.registerMenu(ID,"visualEditor",{name:"Editor universal de temas",label:"Abrir editor",hint:"Edite HTML, CSS e comandos JS sanitizados, mídia e prévia da entrada e da pausa.",icon:"fa-solid fa-stars",type:PortalAstralEditor,restricted:true});
});
function applyPause(force=false){
 const root=document.querySelector("#pause");const theme=getTheme("pause");
 if(!root||!theme?.enabled){activeFrame?.dispose();activeFrame=null;activeRoot?.classList.remove("astral-custom-pause");activeRoot=null;return}
 if(activeRoot===root&&activeFrame?.frame.isConnected&&!force)return;
 activeFrame?.dispose();activeRoot?.classList.remove("astral-custom-pause");activeRoot=root;
 const original=root.querySelector(":scope > figcaption")?.textContent.trim()||"Jogo pausado";
 try{const instance=createThemeFrame(theme,{pauseLabel:original,onReady:()=>{if(activeFrame===instance&&instance.frame.isConnected)root.classList.add("astral-custom-pause")}});activeFrame=instance;instance.frame.className="astral-pause-frame";instance.frame.setAttribute("aria-hidden","true");instance.frame.tabIndex=-1;instance.frame.style.cssText="border:0;display:block;width:min(620px,95vw);height:250px;background:transparent;color-scheme:dark;pointer-events:none";root.append(instance.frame)}catch{activeFrame=null}
}
Hooks.on("renderGamePause",()=>applyPause());
Hooks.on("pauseGame",()=>requestAnimationFrame(()=>applyPause()));
Hooks.once("ready",()=>{applyPause();if(!document.getElementById("astral-custom-pause-style")){const style=document.createElement("style");style.id="astral-custom-pause-style";style.textContent="#pause.astral-custom-pause{height:260px;background:transparent!important;animation:none!important;pointer-events:none;color-scheme:dark}#pause.astral-custom-pause>.astral-pause-frame{background:transparent!important;color-scheme:dark}#pause.astral-custom-pause>img,#pause.astral-custom-pause>figcaption{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}#pause:not(.astral-custom-pause)>.astral-pause-frame{position:absolute;visibility:hidden;pointer-events:none}";document.head.append(style)}});