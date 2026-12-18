import plugin from '../plugin.json';
import LanguageRunners from './languageRunners';

const languageRunners = new LanguageRunners();

class RunnerPlugin {

  async init() {
    try {
      languageRunners.init();
      this.setupPlayButton();
    this.setupRunnerActions();
    } catch (error) {
      console.error('Error initializing runner plugin:', error);
    }
  }

  setupPlayButton() {
    // Create play button element
    this.$runBtn = document.createElement("span");
    this.$runBtn.className = "icon play_arrow";
    this.$runBtn.setAttribute("action", "run");
    this.$runBtn.onclick = this.run.bind(this);
    this.$runBtn.title = "CoSoft Runner";
    
    // Check and show button for runnable files
    this.checkRunnable();
    
    // Listen for file switches and renames
    this.onFileChange = this.checkRunnable.bind(this);
    editorManager.on('switch-file', this.onFileChange);
    editorManager.on('rename-file', this.onFileChange);
  }

  checkRunnable() {
    const file = editorManager.activeFile;
    
    // Remove button if it exists
    if (this.$runBtn.isConnected) {
      this.$runBtn.remove();
    }
    
    // Check if current file is runnable
    if (file && file.type === 'editor' && languageRunners.canRun(file.filename)) {
      const $header = document.querySelector("#root")?.querySelector('header');
      if ($header) {
        // Insert before the last child
        $header.insertBefore(this.$runBtn, $header.lastChild);
      }
    }
  }

  async run() {
    const file = editorManager.activeFile;
    
    if (file && file.type === 'editor' && languageRunners.canRun(file.filename)) {
      await languageRunners.runFile(file, this.runnerPrefs().scope, this.runnerPrefs().play);
    }
  }

  runnerPrefs() {
    try { const p=JSON.parse(localStorage.getItem('com.cosoft.runner.preferences') || '{}'); return {scope:p?.scope==='project'?'project':'file',play:p?.play==='r'?'r':'br'}; }
    catch { return {scope:'file',play:'br'}; }
  }
  setupRunnerActions() {
    const play=this.$runBtn;
    const panel=document.createElement('div');
    panel.setAttribute('aria-label','CoSoft Runner');
    Object.assign(panel.style,{position:'fixed',right:'12px',top:'60px',zIndex:'10000',display:'flex',gap:'0px',background:'var(--primary-color, #252932)',color:'var(--primary-text-color, #fff)',border:'1px solid #777',borderRadius:'8px',padding:'0px'});
    const runnerIcon=(label)=>{
      const ns='http://www.w3.org/2000/svg';
      const svg=document.createElementNS(ns,'svg');
      for(const [k,v] of Object.entries({viewBox:'0 0 24 24',width:'24',height:'24',fill:'none',stroke:'currentColor','stroke-width':'2.4','stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true'}))svg.setAttribute(k,v);
      Object.assign(svg.style,{display:'block',flexShrink:'0',pointerEvents:'none'});
      const add=(tag,attrs)=>{const el=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);svg.append(el);};
      if(label==='›'||label==='‹')add('path',{d:label==='›'?'M9 4 L17 12 L9 20':'M15 4 L7 12 L15 20'});
      else if(label==='▶')add('path',{d:'M5 3.5 L20 12 L5 20.5 Z',fill:'currentColor',stroke:'none'});
      else if(label==='⋮')for(const cy of [5,12,19])add('circle',{cx:'12',cy:String(cy),r:'1.8',fill:'currentColor',stroke:'none'});
      else if(label==='⚒')add('path',{d:'M14 4 L20 10 L17 13 L14 10 L5 20 L3 18 L12 8 L9 5 L12 2 Z'});
      return svg;
    };
    const make=(label,title,fn)=>{const b=document.createElement('button');b.type='button';b.append(runnerIcon(label));b.title=title;b.setAttribute('aria-label',title);Object.assign(b.style,{background:'transparent',color:'inherit',border:'0',fontSize:'23px',width:'36px',height:'44px',flex:'0 0 36px',margin:'0',lineHeight:'1',minWidth:'0',padding:'0',display:'inline-flex',alignItems:'center',justifyContent:'center',boxSizing:'border-box'});b.onclick=async e=>{e.stopPropagation();try{await fn();}catch(err){acode.require('alert')('CoSoft Runner',String(err?.message||err));}};panel.append(b);return b;};
    let collapsed=false;try{collapsed=localStorage.getItem('com.cosoft.runner.collapsed')==='1';}catch{}
    const toggle=make('›','Contraer',()=>{collapsed=!collapsed;try{localStorage.setItem('com.cosoft.runner.collapsed',collapsed?'1':'0');}catch{}render();});
    const build=make('⚒','Compilar',async()=>{const f=editorManager.activeFile;if(f?.type==='editor')await languageRunners.runFile(f,this.runnerPrefs().scope,'b');});
    const execute=make('▶','Play',async()=>{const f=editorManager.activeFile;if(f?.type==='editor')await languageRunners.runFile(f,this.runnerPrefs().scope,this.runnerPrefs().play);});
    execute.style.color='#4ade80';
    toggle.style.width='36px';
    const settings=make('⋮','CoSoft Runner',()=>this.openRunnerPage());
    const render=()=>{for(const b of [build,execute,settings])b.style.display=collapsed?'none':'inline-flex';build.style.display=!collapsed&&this.runnerPrefs().play==='r'?'inline-flex':'none';toggle.replaceChildren(runnerIcon(collapsed?'‹':'›'));toggle.setAttribute('aria-label',collapsed?'Expandir':'Contraer');toggle.setAttribute('aria-expanded',String(!collapsed));panel.style.opacity=collapsed?'0.28':'1';panel.style.background=collapsed?'transparent':'var(--primary-color, #252932)';};
    const oldDisplay=play?.style.getPropertyValue('display'),oldPriority=play?.style.getPropertyPriority('display');
    this.restoreRunnerPlay=()=>{if(play){if(oldDisplay)play.style.setProperty('display',oldDisplay,oldPriority);else play.style.removeProperty('display');}};
    document.body.append(panel);this.runnerButtons=[panel];
    const sync=()=>{const visibility=!collapsed&&this.runnerPrefs().play==='r'?'inline-flex':'none';if(build.style.display!==visibility)build.style.display=visibility;const f=editorManager.activeFile;panel.style.display=f?.type==='editor'?'flex':'none';if(play&&(play.style.getPropertyValue('display')!=='none'||play.style.getPropertyPriority('display')!=='important'))play.style.setProperty('display','none','important');};
    this.runnerObserver=new MutationObserver(sync);if(play)this.runnerObserver.observe(play,{attributes:true,attributeFilter:['style','class','hidden']});
    this.runnerTimer=setInterval(sync,350);render();sync();
  }
  openRunnerPage() {
    this.actionMenu?.remove();
    const file=editorManager.activeFile;
    const page=document.createElement('section'); this.actionMenu=page;
    Object.assign(page.style,{position:'fixed',inset:'0',zIndex:'99999',background:'var(--primary-color, #252932)',color:'var(--primary-text-color, #fff)',overflowY:'auto',padding:'16px',boxSizing:'border-box'});
    const close=()=>{page.remove();this.actionMenu=null;};
    page.className='cosoft-md';
    const style=document.createElement('style');
    style.textContent=`.cosoft-md{--surface:var(--secondary-color,#292e39);--ink:var(--primary-text-color,#fff);font-family:inherit}.cosoft-md *{box-sizing:border-box}.cosoft-md details{background:var(--surface);border:1px solid color-mix(in srgb,currentColor 12%,transparent);border-radius:18px;margin:12px 0;padding:12px;box-shadow:0 2px 6px #0002}.cosoft-md summary{display:flex;align-items:center;gap:12px;list-style:none;cursor:pointer;min-height:48px}.cosoft-md summary::-webkit-details-marker{display:none}.cosoft-md summary .chev{margin-left:auto;transition:transform .15s}.cosoft-md details[open] summary .chev{transform:rotate(180deg)}.cosoft-md .content{display:grid;gap:8px;padding-top:12px}.cosoft-md .tiles{grid-template-columns:repeat(2,minmax(0,1fr))}.cosoft-md button{display:flex;align-items:center;justify-content:flex-start;gap:10px;min-height:48px;padding:12px;border:0;border-radius:12px;background:color-mix(in srgb,var(--surface) 88%,currentColor 12%);color:inherit;font:inherit;text-align:left;white-space:normal}.cosoft-md button:active{opacity:.7}.cosoft-md .tiles button{flex-direction:row;justify-content:center;text-align:center;min-height:44px;padding:8px;font-size:14px}.cosoft-md button.primary{background:#24523b;color:#b9f6ce;grid-column:1/-1}.cosoft-md button.danger{color:var(--ink);border:1px solid #c86c6c}.cosoft-md svg{width:22px;height:22px;flex:none}.cosoft-md .symbol{display:grid;place-items:center;width:42px;height:42px;border-radius:14px;background:color-mix(in srgb,var(--surface) 75%,#7198ce 25%)}.cosoft-md small{display:block;font-size:12px;opacity:.75;margin-top:4px;font-weight:normal}.cosoft-md select{width:100%;min-height:48px;border-radius:10px;border:1px solid color-mix(in srgb,currentColor 35%,transparent);background:var(--surface);color:inherit;padding:10px;font:inherit}.cosoft-md label{display:grid;gap:6px;margin:4px 0}.cosoft-md .reset{background:transparent;justify-content:center}.cosoft-md h2{font-size:22px;margin:16px 0 4px}`;
    page.append(style);
    const paths={back:'M19 12H5m7-7-7 7 7 7',bolt:'M13 2 3 14h8l-1 8 11-12h-8z',file:'M6 3h8l4 4v14H6z M10 10l-2 3 2 3m4-6 2 3-2 3',folder:'M3 6h7l2 2h9v12H3z',code:'M8 6 2 12l6 6m8-12 6 6-6 6m-3-14-2 16',chev:'m6 9 6 6 6-6',build:'m14 5 5 5-3 3-5-5z M12 11 4 19l2 2 8-8',play:'M7 4v16l14-8z',trash:'M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 10v7m4-7v7',list:'M8 6h13M8 12h13M8 18h13M3 6h1m-1 6h1m-1 6h1',check:'m4 12 5 5L20 6',reset:'M3 12a9 9 0 1 1 3 7M3 4v8h8',package:'M3 7 12 2l9 5v10l-9 5-9-5z M3 7l9 5 9-5m-9 5v10'};
    const icon=(key)=>{const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),path=document.createElementNS(ns,'path');svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');path.setAttribute('d',paths[key]||paths.list);path.setAttribute('fill',key==='play'?'currentColor':'none');path.setAttribute('stroke','currentColor');path.setAttribute('stroke-width','1.8');path.setAttribute('stroke-linecap','round');path.setAttribute('stroke-linejoin','round');svg.append(path);return svg;};
    let target=page;
    const sections={'Acciones rápidas':['bolt','Personaliza los controles del editor'],'Archivo actual':['file','Compilación y ejecución individual'],'Proyecto actual':['folder','Compilación y dependencias'],'Proyectos':['folder','Consultar proyectos'],'Lenguajes':['code','Instalación, estado y diagnóstico']};
    const heading=t=>{if(t==='CoSoft Runner'){const h=document.createElement('h2');h.textContent=t;page.append(h);const sub=document.createElement('small');sub.textContent='Configuración global y acciones del editor';page.append(sub);return;}const d=document.createElement('details'),h=document.createElement('summary'),symbol=document.createElement('span'),label=document.createElement('span'),strong=document.createElement('strong'),sub=document.createElement('small'),content=document.createElement('div');symbol.className='symbol';symbol.append(icon(sections[t][0]));strong.textContent=t;sub.textContent=sections[t][1];label.append(strong,sub);const chevron=icon('chev');chevron.classList.add('chev');h.append(symbol,label,chevron);content.className='content'+(['Archivo actual','Proyecto actual'].includes(t)?' tiles':'');d.append(h,content);d.open=t==='Acciones rápidas';page.append(d);target=content;};
    const button=(t,fn)=>{const b=document.createElement('button');b.type='button';const key=t.includes('Volver')?'back':t.startsWith('Restaurar')?'reset':t==='Compilar'?'build':t.includes('ejecutar')||t==='Ejecutar'?'play':t==='Limpiar'?'trash':t.includes('Dependencias')||t.includes('Instalar')?'package':t.includes('Doctor')||t.includes('Verificar')?'check':'list';b.append(icon(key),document.createTextNode(t.replace('← ','')));if(t==='Compilar y ejecutar')b.className='primary';if(t==='Limpiar'||t==='Deseleccionar')b.className='danger';if(t.startsWith('Restaurar'))b.className='reset';b.onclick=async()=>{try{await fn();}catch(err){acode.require('alert')('CoSoft Runner',String(err?.message||err));}};target.append(b);};
    const run=async(mode,action)=>{if(['cl','d'].includes(action)&&!await acode.require('confirm')('CoSoft Runner',action==='cl'?'¿Limpiar artefactos?':'¿Instalar dependencias?'))return;close();await languageRunners.runFile(file,mode,action);};
    const prefs=this.runnerPrefs();
    const save=()=>{try{localStorage.setItem('com.cosoft.runner.preferences',JSON.stringify(prefs));}catch{window.toast('CoSoft Runner: no se pudo guardar la configuración');}};
    const select=(label,key,options)=>{const l=document.createElement('label');l.textContent=label;const s=document.createElement('select');for(const [v,t] of options){const o=document.createElement('option');o.value=v;o.textContent=t;s.append(o);}s.value=prefs[key];s.onchange=()=>{prefs[key]=s.value;save();};l.append(s);target.append(l);};
    const back=document.createElement('button');back.append(icon('back'));back.setAttribute('aria-label','Volver');back.style.cssText='min-height:40px;width:44px;padding:8px;background:transparent';back.onclick=close;page.append(back);heading('CoSoft Runner');heading('Acciones rápidas');
    select('Ámbito de los botones','scope',[['file','Archivo actual'],['project','Proyecto actual']]);
    select('Acción de Play','play',[['br','Compilar y ejecutar'],['r','Solo ejecutar']]);
    button('Restaurar valores predeterminados',async()=>{if(!await acode.require('confirm')('CoSoft Runner','¿Restaurar ámbito y acción de Play?'))return;prefs.scope='file';prefs.play='br';save();close();this.openRunnerPage();});
    for(const [mode,label] of [['file','Archivo actual'],['project','Proyecto actual']]){heading(label);for(const [a,t] of [['br','Compilar y ejecutar'],['b','Compilar'],['r','Ejecutar'],['cl','Limpiar'],...(mode==='project'?[['d','Dependencias']]:[])])button(t,()=>run(mode,a));}
    heading('Lenguajes');
    const list=target, info=document.createElement('small'), rows=document.createElement('div');
    const names={c:'C',cpp:'C++',python:'Python',node:'JavaScript / Node.js',go:'Go',rust:'Rust',typescript:'TypeScript',php:'PHP',bash:'Bash',java:'Java',kotlin:'Kotlin',csharp:'C#',lua:'Lua',ruby:'Ruby',zig:'Zig'};
    info.textContent='Consultando selección y proveedores…';list.append(info,rows);

    let loading=false, tab='all', inventory=[], selected=new Set(), verified=false;
    const tabs=document.createElement('div'), tools=document.createElement('div'), message=document.createElement('div'), header=document.createElement('div'), meter=document.createElement('div');
    const make=(text,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=text;b.onclick=fn;return b;};
    const refreshButton=make('',()=>refresh());refreshButton.append(icon('reset'));refreshButton.setAttribute('aria-label','Actualizar diagnóstico');refreshButton.style.cssText='min-height:40px;width:40px;padding:8px;justify-content:center;background:transparent';
    header.style.cssText='display:flex;align-items:center;justify-content:space-between';header.append(info,refreshButton);list.insertBefore(header,rows);meter.style.cssText='height:4px;border-radius:4px;background:#8884;overflow:hidden';list.insertBefore(meter,rows);list.insertBefore(tabs,rows);list.append(message);message.setAttribute('role','status');message.style.cssText='font-size:13px;white-space:pre-wrap';
    tabs.style.cssText='display:flex;gap:2px;padding:3px;border:1px solid #8885;border-radius:22px';
    tools.style.cssText='position:fixed;bottom:12px;left:16px;right:16px;z-index:2;padding:10px;background:var(--primary-color, #29313d);border:1px solid #8885;border-radius:16px;box-shadow:0 4px 18px #0005;display:flex;align-items:center;gap:8px';page.append(tools);
    const lock=on=>{loading=on;for(const el of page.querySelectorAll('button,input,select,summary')){if(el.closest('.cr-modal'))continue;if(on){if(!el.hasAttribute('data-cr-lock')){el.setAttribute('data-cr-lock',el.disabled?'1':'0');el.style.opacity='.4';el.style.pointerEvents='none';el.disabled=true;}}else if(el.hasAttribute('data-cr-lock')){el.disabled=el.getAttribute('data-cr-lock')==='1';el.removeAttribute('data-cr-lock');el.style.opacity='';el.style.pointerEvents='';}}};
    const visible=()=>verified?inventory.filter(x=>tab==='all'||x.selected===(tab==='on')):[];
    const render=()=>{
      tabs.replaceChildren();rows.replaceChildren();tools.replaceChildren();meter.replaceChildren();
      const count=inventory.filter(x=>x.selected).length;info.textContent=verified?count+' de '+inventory.length+' habilitados':'Inventario pendiente de verificar';const fill=document.createElement('div');fill.style.cssText='height:100%;background:#55a786;width:'+(verified&&inventory.length?100*count/inventory.length:0)+'%';meter.append(fill);
      for(const [id,title] of [['all','Todos'],['on','Habilitados'],['off','Deshabilitados']]){const b=make(title,()=>{if(loading)return;tab=id;selected.clear();if(verified)message.textContent='';render();});b.style.cssText='flex:1;min-width:0;min-height:36px;padding:5px 1px;font-size:11px;justify-content:center;text-align:center;border-radius:20px;background:'+(tab===id?'#49617b':'transparent');b.setAttribute('aria-pressed',String(tab===id));tabs.append(b);}
      const items=visible();
      if(tab!=='all'&&verified&&items.length){const bar=document.createElement('div');bar.style.cssText='display:flex;align-items:center;justify-content:space-between';const count=document.createElement('small');count.textContent=selected.size+' seleccionados';const all=make(selected.size===items.length?'Deseleccionar':'Seleccionar todos',()=>{if(loading)return;selected=selected.size===items.length?new Set():new Set(items.map(x=>x.id));render();});all.style.cssText='background:transparent;min-height:36px;padding:4px;font-size:12px';bar.append(count,all);rows.append(bar);}
      for(const item of items){const row=document.createElement('div');row.style.cssText='display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid #8883';const label=document.createElement('div');label.style.flex='1';const name=document.createElement('strong'),status=document.createElement('small');name.textContent=names[item.id]||item.id;status.textContent=item.selected?(item.state==='PASS'?(item.id==='typescript'?'Compilador por proyecto':'Disponible'):'Requiere revisión'):'Deshabilitado';status.style.color=item.selected&&item.state==='PASS'?'#79b89f':'inherit';label.append(name,status);row.append(icon('code'),label);if(tab!=='all'){const checked=selected.has(item.id),c=make('',()=>{if(loading||!verified)return;checked?selected.delete(item.id):selected.add(item.id);render();});c.setAttribute('role','checkbox');c.setAttribute('aria-checked',String(checked));c.setAttribute('aria-label',name.textContent);c.disabled=!verified;c.style.cssText='min-height:40px;width:40px;padding:9px;justify-content:center;background:transparent';const mark=document.createElement('span');mark.style.cssText='width:20px;height:20px;border:2px solid '+(checked?'#55a786':'#929ca9')+';border-radius:4px;display:grid;place-items:center;background:'+(checked?'#55a786':'transparent');if(checked){const tick=icon('check');tick.style.cssText='width:15px;height:15px;color:white';mark.append(tick);}c.append(mark);row.append(c);}else{const state=icon(item.selected&&item.state==='PASS'?'check':'code');state.style.color=item.selected&&item.state==='PASS'?'#79b89f':'#929ca9';row.append(state);}rows.append(row);}
      if(!items.length&&verified){const empty=document.createElement('small');empty.textContent='No hay lenguajes en esta categoría';empty.style.cssText='padding:16px;text-align:center';rows.append(empty);}
      tools.style.display=tab!=='all'&&selected.size&&verified?'flex':'none';page.style.paddingBottom=tools.style.display==='flex'?'100px':'16px';if(tools.style.display==='flex'){const n=document.createElement('small');n.textContent=selected.size+' seleccionados';n.style.flex='1';const b=make((tab==='on'?'Deshabilitar':'Habilitar')+' ('+selected.size+')',batch);b.style.cssText='justify-content:center;min-height:42px;background:'+(tab==='on'?'#704348':'#24583e');tools.append(n,b);}
      if(loading)lock(true);
    };
    let startupBanner=null;
    const hideStartup=()=>{startupBanner?.remove();startupBanner=null;if(page.isConnected)page.style.visibility='visible';};
    const startupUI={
      onInteraction(cancel){
        if(!page.isConnected){cancel();return;}
        hideStartup();
        message.textContent='Esperando inicio de Alpine…';
        page.style.visibility='hidden';
        const banner=document.createElement('div');
        banner.setAttribute('role','status');
        banner.style.cssText='position:fixed;top:8px;left:8px;right:8px;z-index:100000;padding:10px;border:1px solid #8888;border-radius:12px;background:var(--primary-color,#252932);color:var(--primary-text-color,#fff);box-shadow:0 3px 12px #0005;display:flex;align-items:center;gap:8px';
        const notice=document.createElement('span');notice.style.cssText='flex:1;font-size:13px';notice.textContent='Completa el inicio de Alpine en la terminal. Si SSH solicita una contraseña, introdúcela allí. El panel volverá automáticamente.';
        const abort=make('Cancelar',()=>{abort.disabled=true;cancel();});abort.style.cssText='padding:8px;border-radius:8px;color:inherit;background:transparent;border:1px solid #8888';
        banner.append(notice,abort);document.body.append(banner);startupBanner=banner;
      },
      onReady(){hideStartup();message.textContent='Consultando Alpine…';}
    };
    const refresh=async()=>{if(loading||!page.isConnected)return;lock(true);message.textContent='Consultando Alpine…';try{inventory=await languageRunners.languageSnapshot(startupUI);verified=true;selected.clear();message.textContent='';}catch(e){verified=false;message.textContent=e.code==='STARTUP_CANCELLED'?'Consulta cancelada. Puedes volver a verificar.':'Estado no verificable: '+String(e.message||e);}finally{hideStartup();lock(false);render();}};
    const batch=async()=>{if(loading||!verified||!selected.size)return;const ids=visible().filter(x=>selected.has(x.id)).map(x=>x.id),op=tab==='on'?'remove':'install';if(!ids.length)return;lock(true);
      const overlay=document.createElement('div');overlay.className='cr-modal';overlay.style.cssText='position:fixed;inset:0;z-index:10;background:#0009;display:grid;place-items:center;padding:20px';const panel=document.createElement('div');panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');panel.style.cssText='width:100%;max-width:360px;max-height:80vh;overflow:auto;background:var(--primary-color, #29313d);border:1px solid #8885;border-radius:24px;padding:20px;display:grid;gap:12px;box-shadow:0 8px 32px #0006';overlay.append(panel);page.append(overlay);
      const title=document.createElement('strong'),desc=document.createElement('div'),actions=document.createElement('div');title.style.fontSize='19px';desc.style.cssText='font-size:14px;white-space:pre-wrap';actions.style.cssText='display:flex;justify-content:flex-end;gap:8px';title.textContent=(op==='remove'?'Deshabilitar ':'Habilitar ')+ids.length+' lenguajes';desc.textContent=ids.map(id=>names[id]).join(', ')+'\n\n'+(op==='remove'?'Los paquetes instalados se conservarán.':'Se instalarán las herramientas necesarias si faltan.');const no=make('Cancelar',()=>{}),yes=make('Confirmar',()=>{});no.style.background='transparent';yes.style.background=op==='remove'?'#704348':'#24583e';actions.append(no,yes);panel.append(title,desc,actions);
      try{const accepted=await new Promise(resolve=>{yes.onclick=()=>resolve(true);no.onclick=()=>resolve(false);});if(!accepted)return;actions.remove();title.textContent=op==='remove'?'Deshabilitando lenguajes':'Habilitando lenguajes';const progress=document.createElement('progress');progress.max=ids.length;progress.value=0;progress.style.cssText='width:100%;accent-color:#55a786';const results=document.createElement('div');results.style.cssText='display:grid;gap:6px;font-size:13px';panel.append(progress,results);const errors=[];let startupCancelled=false;for(let i=0;i<ids.length;i++){const id=ids[i];desc.textContent=(i+1)+'/'+ids.length+' · '+names[id];const line=document.createElement('div');line.textContent=names[id]+' · Procesando…';results.append(line);try{await languageRunners.languagePreview(op,id,startupUI);await languageRunners.languageApply(op,id,startupUI);line.textContent=names[id]+' · Completado';line.style.color='#79b89f';}catch(e){line.textContent=names[id]+' · Error';errors.push(names[id]+': '+String(e.message||e));hideStartup();if(e.code==='STARTUP_CANCELLED'){startupCancelled=true;break;}if(languageRunners.pending||languageRunners.busy){errors.push('Resto no procesado: terminal ocupada');break;}}progress.value=i+1;}
      desc.textContent='Verificando inventario…';if(startupCancelled){verified=false;errors.push('Actualiza el inventario manualmente.');}else{try{inventory=await languageRunners.languageSnapshot(startupUI);verified=true;}catch(e){verified=false;errors.push('Inventario no verificable: '+String(e.message||e));}finally{hideStartup();}}selected.clear();title.textContent=errors.length?'Operación con incidencias':'Operación completada';desc.textContent=errors.length?errors.join('\n'):'Inventario actualizado';const done=make('Cerrar',()=>{});done.style.cssText='justify-content:center;min-height:40px';panel.append(done);await new Promise(resolve=>{done.onclick=resolve;});message.textContent=errors.join('\n');
      }finally{hideStartup();overlay.remove();lock(false);render();}};

    document.body.append(page);render();const section=list.parentElement;section.addEventListener('toggle',()=>{if(section.open&&!rows.childElementCount)refresh();});

  }
  async destroy() {
    clearInterval(this.runnerTimer);
    this.runnerObserver?.disconnect();
    this.restoreRunnerPlay?.();
    this.runnerButtons?.forEach(b=>b.remove());
    if (this.actionMenu) this.actionMenu.remove();
    // Remove play button
    if (this.$runBtn) {
      this.$runBtn.onclick = null;
      this.$runBtn.remove();
    }

    if (this.onFileChange) editorManager.off('switch-file', this.onFileChange);
    if (this.onFileChange) editorManager.off('rename-file', this.onFileChange);
    
    // Cleanup language runners
    languageRunners.destroy();
  }
}

if (window.acode) {
  const acodePlugin = new RunnerPlugin();
  acode.setPluginInit(plugin.id, async (baseUrl, $page, { cacheFileUrl, cacheFile }) => {
    if (!baseUrl.endsWith('/')) {
      baseUrl += '/';
    }
    acodePlugin.baseUrl = baseUrl;
    await acodePlugin.init($page, cacheFile, cacheFileUrl);
  });
  acode.setPluginUnmount(plugin.id, () => {
    acodePlugin.destroy();
  });
}
