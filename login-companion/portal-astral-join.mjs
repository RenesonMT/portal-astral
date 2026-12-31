/* Once-installed bridge. The runtime lives in the module, so subsequent module updates need no administrator privileges. */
import {CONFIG} from "./portal-astral.config.mjs";
if(document.body?.classList.contains("join")){
 try{
  const route=p=>globalThis.foundry?.utils?.getRoute?.(p)??p;
  const runtime=await import(new URL(route("modules/portal-astral/login-runtime.mjs"),location.href).href);
  await runtime.init(CONFIG);
 }catch{globalThis.PortalAstralJoinPreflight?.release()}
}