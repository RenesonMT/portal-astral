/* Optional join preflight. No credentials are read; watchdog always restores the native page. */
(function(){
 if(!document.body?.classList.contains("join"))return;
 var html=document.documentElement,style=document.createElement("style");
 style.id="portal-astral-preflight-style";
 style.textContent="html.astral-login-preflight{background:#08070a!important}html.astral-login-preflight body.join{visibility:hidden!important;background:#08070a!important}";
 document.head.append(style);html.classList.add("astral-login-preflight");
 var active=true,timer=0;
 var state={expired:false,release:function(){if(!active)return;active=false;clearTimeout(timer);html.classList.remove("astral-login-preflight");style.remove()}};
 globalThis.PortalAstralJoinPreflight=state;
 timer=setTimeout(function(){state.expired=true;state.release()},5000);
})();

