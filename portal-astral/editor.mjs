import {preset,nativeTheme,validateTheme,createThemeFrame,MAX_BYTES} from "./theme-core.mjs";
export const ID="portal-astral";
const DEMO_USERS=[{id:"d1",name:"Mestre",color:"#e5cb92"},{id:"d2",name:"Jogadora",color:"#9fd2ff"},{id:"d3",name:"Jogador",color:"#c7a8ee"}];
function element(tag,props={},text=""){const e=document.createElement(tag);for(const [k,v] of Object.entries(props)){if(k==="className")e.className=v;else if(k==="type")e.type=v;else e.setAttribute(k,String(v))}if(text)e.textContent=text;return e}
export function buildEditor(container,{load=()=>null,save=async()=>{},publish=null,worldTitle="Portal de Aventuras",notify=()=>{}}={}){
 if(globalThis.game?.user&&!globalThis.game.user.isGM)throw Error("Apenas o Mestre pode abrir o editor.");
 const themes={login:null,pause:null};for(const kind of ["login","pause"]){try{themes[kind]=validateTheme(load(kind)||nativeTheme(kind),kind)}catch{themes[kind]=nativeTheme(kind)}}
 let kind="login",tab="html",instance=null,previewTimer=0;
 const root=element("div",{className:"pa-editor"}),style=element("style");
 style.textContent=".pa-editor{display:grid;grid-template-columns:minmax(280px,1fr) minmax(300px,1fr);gap:14px;padding:10px;height:100%;min-height:520px;color:inherit;font:13px system-ui}.pa-editor .pa-col{min-width:0;display:flex;flex-direction:column;gap:8px}.pa-editor .pa-row{display:flex;flex-wrap:wrap;align-items:center;gap:6px}.pa-editor button{padding:6px 10px;min-height:32px;cursor:pointer}.pa-editor button[aria-pressed=true]{background:#41668d;color:#fff}.pa-editor textarea{font:12px ui-monospace,Consolas,monospace;min-height:220px;width:100%;flex:1;box-sizing:border-box;white-space:pre-wrap;overflow-wrap:anywhere;resize:vertical}.pa-editor .pa-preview{height:450px;background:#121419;border:1px solid #687b8e;overflow:hidden}.pa-editor .pa-status{min-height:20px;font-size:12px;overflow-wrap:anywhere}.pa-editor .pa-error{color:#f89c9c}.pa-editor input[type=file]{max-width:100%}.pa-editor .pa-help{font-size:11px;opacity:.8;line-height:1.45}.pa-editor .pa-media{max-height:95px;overflow:auto}.pa-editor .pa-media button{font-size:11px}@media(max-width:780px){.pa-editor{grid-template-columns:1fr}.pa-editor .pa-preview{height:380px}}";
 root.append(style);const left=element("section",{className:"pa-col"}),right=element("section",{className:"pa-col"});root.append(left,right);container.replaceChildren(root);
 const kindRow=element("div",{className:"pa-row"}),tabs=element("div",{className:"pa-row"}),actions=element("div",{className:"pa-row"}),mediaRow=element("div",{className:"pa-row"}),mediaList=element("div",{className:"pa-media"}),status=element("div",{className:"pa-status",role:"status","aria-live":"polite"});
 const title=element("h2",{},"Editor Universal");const name=element("input",{type:"text",maxlength:80,"aria-label":"Nome do tema"});const enabled=element("input",{type:"checkbox","aria-label":"Tema ativo"});const enableLabel=element("label",{}," Habilitar personalização");enableLabel.prepend(enabled);const area=element("textarea",{spellcheck:"false","aria-label":"Código do tema"});const help=element("p",{className:"pa-help"});
 const kButtons={},tButtons={};for(const k of ["login","pause"]){const b=element("button",{type:"button","aria-pressed":false},k==="login"?"Tela de entrada":"Pausa");b.onclick=()=>{capture();kind=k;sync()};kButtons[k]=b;kindRow.append(b)}
 for(const t of ["html","css","javascript"]){const b=element("button",{type:"button","aria-pressed":false},t==="javascript"?"JavaScript restrito":t.toUpperCase());b.onclick=()=>{capture();tab=t;sync()};tButtons[t]=b;tabs.append(b)}
 const fileImport=element("input",{type:"file",accept:"application/json,.json","aria-label":"Importar tema JSON"});fileImport.hidden=true;const mediaInput=element("input",{type:"file",accept:"image/png,image/jpeg,image/webp,image/gif","aria-label":"Adicionar imagem"});mediaInput.hidden=true;
 const button=(label,fn)=>{const b=element("button",{type:"button"},label);b.onclick=fn;return b};
 const saveBtn=button("Salvar no mundo",async()=>{try{capture();const validated=validateTheme(themes[kind],kind);await save(kind,validated);show("Tema salvo.");notify("Tema salvo.")}catch(e){show(e.message,true)}});
 const pubBtn=button("Publicar tema do mundo",async()=>{try{
  capture();if(!publish)return;const login=validateTheme(themes.login,"login"),pause=validateTheme(themes.pause,"pause");
  pubBtn.disabled=true;saveBtn.disabled=true;
  await publish({login,pause});show("Entrada e pausa publicadas neste mundo. Atualize a pagina de entrada para conferir.");notify("Temas de entrada e pausa publicados neste mundo.")
 }catch(e){show(e.message,true)}finally{pubBtn.disabled=false;saveBtn.disabled=false}});pubBtn.hidden=!publish;
 actions.append(saveBtn,pubBtn,button("Exportar JSON",()=>{try{capture();const theme=validateTheme(themes[kind],kind);const url=URL.createObjectURL(new Blob([JSON.stringify(theme,null,2)],{type:"application/json"}));const a=element("a",{href:url,download:"portal-astral-"+kind+".json"});a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}catch(e){show(e.message,true)}}),button("Importar JSON",()=>fileImport.click()),button("Preset Portal Astral",()=>{themes[kind]=preset(kind);sync()}),button("Restaurar padrão nativo",()=>{themes[kind]=nativeTheme(kind);sync()}));
 mediaRow.append(button("Adicionar imagem",()=>mediaInput.click()),mediaInput);left.append(title,kindRow,name,enableLabel,tabs,help,area,mediaRow,mediaList,actions,fileImport,status);
 const previewHeading=element("h3",{},"Prévia em tempo real (isolada)");const previewBox=element("div",{className:"pa-preview"}),previewHint=element("p",{className:"pa-help"},"Prévia fictícia: nenhum login real, senha ou ficha é acessado.");right.append(previewHeading,previewBox,previewHint);
 function capture(){themes[kind][tab]=area.value;themes[kind].name=name.value;themes[kind].enabled=enabled.checked}
 function show(msg,error=false){status.textContent=msg;status.classList.toggle("pa-error",error)}
 function sync(){for(const k of Object.keys(kButtons))kButtons[k].setAttribute("aria-pressed",String(k===kind));for(const t of Object.keys(tButtons))tButtons[t].setAttribute("aria-pressed",String(t===tab));name.value=themes[kind].name;enabled.checked=themes[kind].enabled;area.value=themes[kind][tab];help.textContent=tab==="html"?"HTML permitido: elementos de apresentação, data-users, data-galaxy, data-pause-label e imagens com data-media. Fora do frame não há acesso.":tab==="css"?"CSS somente visual; URLs externas, @import e fontes externas são bloqueadas.":"JavaScript limitado, sem eval/DOM/rede. Use theme.text(\"#titulo\", \"Texto\"); theme.class(\".painel\", \"classe\"); theme.setVar(\"--accent\", \"#b6d9ff\");";mediaList.replaceChildren();for(const k of Object.keys(themes[kind].media)){const row=element("div",{className:"pa-row"});row.append(element("code",{},'<img data-media="'+k+'">'),button("Remover",()=>{delete themes[kind].media[k];sync()}));mediaList.append(row)}refresh()}
 function refresh(){clearTimeout(previewTimer);previewTimer=setTimeout(()=>{try{capture();const t=validateTheme(themes[kind],kind);instance?.dispose();instance=null;if(!t.enabled){const native=element("div",{className:"pa-native-preview"});native.append(element("h3",{},"Tema nativo do Foundry"),element("p",{},kind==="login"?"A seleção de usuário e o formulário originais ficam intactos.":"O ícone e a legenda originais de pausa ficam intactos."),element("p",{},"Nenhuma personalização ativa. Escolha um preset ou crie seu tema e habilite a personalização."));native.style.cssText="padding:28px;text-align:center;display:grid;align-content:center;height:100%;color:#cdd9e5;background:#20242d";previewBox.replaceChildren(native);show("Tema nativo: nenhuma personalização aplicada.");return}instance=createThemeFrame(t,{users:DEMO_USERS,title:worldTitle,pauseLabel:"Jogo pausado",onSelect:()=>show("Estrela selecionada na simulação."),onReady:()=>show("Prévia atualizada.")});previewBox.replaceChildren(instance.frame);instance.frame.style.height="450px"}catch(e){show(e.message,true)}},180)}
 for(const x of [area,name,enabled])x.addEventListener("input",refresh);
 fileImport.onchange=async()=>{const f=fileImport.files?.[0];if(!f)return;try{if(f.size>MAX_BYTES)throw Error("Arquivo acima de 2,8 MB.");const t=validateTheme(JSON.parse(await f.text()));themes[t.kind]=t;kind=t.kind;sync();show("Tema importado; revise antes de salvar.")}catch(e){show(e.message,true)}fileImport.value=""};
 mediaInput.onchange=async()=>{const f=mediaInput.files?.[0];if(!f)return;try{if(f.size>700000||!/^image\/(png|jpeg|webp|gif)$/.test(f.type))throw Error("Use PNG/JPEG/WebP/GIF até 700 KB.");const data=await new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=reject;r.readAsDataURL(f)});const key="imagem"+(Object.keys(themes[kind].media).length+1);const candidate={...themes[kind],media:{...themes[kind].media,[key]:data}};themes[kind]=validateTheme(candidate,kind);sync()}catch(e){show(e.message,true)}mediaInput.value=""};
 sync();return {dispose(){clearTimeout(previewTimer);instance?.dispose();root.remove()},getTheme(k=kind){capture();return validateTheme(themes[k],k)},selectKind(k){capture();kind=k;sync()},setTheme(t){t=validateTheme(t);themes[t.kind]=t;kind=t.kind;sync()}};
}
export async function publishLogin(theme,{worldId,upload,route=p=>p,fetcher=fetch}){
 if(globalThis.game?.user&&!globalThis.game.user.isGM)throw Error("Apenas o Mestre pode publicar.");
 const data=validateTheme(theme,"login");if(!/^[A-Za-z0-9_-]+$/.test(worldId))throw Error("ID de mundo inválido.");
 const path="worlds/"+worldId,filename="portal-astral-login.json",file=new File([JSON.stringify(data)],filename,{type:"application/json"});
 const result=await upload("data",path,file,{}, {notify:false});
 if(!result?.path||result.path.replace(/^\/+/, "")!==path+"/"+filename)throw Error("Upload não confirmado no caminho esperado. Use a exportação JSON se necessário.");
 const response=await fetcher(route(path+"/"+filename)+"?v="+Date.now(),{cache:"no-store",credentials:"same-origin"});
 if(!response.ok)throw Error("Arquivo enviado, mas leitura pública não confirmada.");
 const check=validateTheme(await response.json(),"login");if(JSON.stringify(check)!==JSON.stringify(data))throw Error("Conteúdo publicado diverge; revise a publicação.");
 return result.path;
}
/** Validate both surfaces before writing to the current world. No other world is touched. */
export async function publishWorldThemes(themes,{worldId,save,upload,route=p=>p,fetcher=fetch}){
 if(globalThis.game?.user&&!globalThis.game.user.isGM)throw Error("Apenas o Mestre pode publicar.");
 if(!/^[A-Za-z0-9_-]+$/.test(worldId))throw Error("ID de mundo invalido.");
 const login=validateTheme(themes.login,"login"),pause=validateTheme(themes.pause,"pause");
 // Publish and verify login file first; a failed upload must not apply a new pause.
 const path=await publishLogin(login,{worldId,upload,route,fetcher});
 try{
  await save("login",login);
  await save("pause",pause);
 }catch(e){throw Error("O arquivo de login foi publicado, mas nem todas as configuracoes foram salvas. Tente publicar novamente. "+e.message)}
 return {path,worldId};
}