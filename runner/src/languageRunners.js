import {localPath, command, cliGuard, selectionSnapshotCommand} from './cliAdapter';
const extensions = new Set(['c','cpp','cc','cxx','py','js','ts','go','rs','php','sh','java','kt','cs','lua','rb','zig']);
export default class LanguageRunners {
  busy = false;
  terminalId = null;
  pending = null;
  init() {}
  canRun(filename) { return typeof filename === 'string' && filename.includes('.') && extensions.has(filename.split('.').pop().toLowerCase()); }
  async runFile(file, mode = 'file', action = 'br') {
    if (this.busy) {
      if (this.query) throw Error('Terminal ocupada; reintenta al finalizar');
      return;
    }
    this.busy = true;
    try {
      const path = ['list','lang'].includes(mode) ? '' : localPath(file);
      if (mode === 'file' && !this.canRun(path)) throw Error('Extensión no admitida');
      const api = acode.require('terminal');
      let terminal = [...api.getAll()].map(([id,t])=>t).find(t=>String(t.id) === String(this.terminalId));
      if (!terminal) {
        this.pending = null;
        this.subscription?.dispose();
        this.subscription = null;
        terminal = await api.createServer({name:'CoSoft Runner'});
        if (!terminal || terminal.id == null) throw Error('Terminal no disponible');
        this.terminalId = terminal.id;
        if (!this.query) terminal.file.makeActive();

      }
      const c = terminal.component;
      const x = c?.terminal;
      if (!c || c.processExited || !x?.parser?.registerOscHandler) throw Error('Terminal no conectada o parser no disponible; reintenta cuando Alpine esté listo');
      if (this.pending) throw Error('Terminal ocupada; acción pendiente');
      const query = this.query;
      const checkCancelled = () => {
        if (query?.cancelled) {
          const error = Error('Consulta cancelada antes de enviar comandos');
          error.code = 'STARTUP_CANCELLED';
          throw error;
        }
      };
      // Allow a previously used prompt a short time to settle after OSC completion.
      if (query && this.subscription) {
        const until = Date.now() + 3000;
        while (!runnerShellReady(c) && !c.processExited && !c.disconnected && Date.now() < until)
          await new Promise(resolve => setTimeout(resolve, 25));
      }
      if (!runnerShellReady(c)) {
        if (c.processExited || c.disconnected)
          throw Error('Terminal desconectada; abre Alpine y reintenta');
        if (!query && this.subscription)
          throw Error('Terminal ocupada o prompt no reconocido');
        // Show the genuine terminal BEFORE waiting for an interactive startup.
        // Never read, request, store or inject SSH credentials.
        query?.lifecycle.onInteraction?.(() => { query.cancelled = true; });
        checkCancelled();
        terminal.file.makeActive();
        window.toast('CoSoft Runner: completa el inicio de Alpine; desbloquea SSH si se solicita');
        const deadline = Date.now() + 120000;
        while (!runnerShellReady(c)) {
          checkCancelled();
          if (c.processExited || c.disconnected || Date.now() >= deadline)
            throw Error('Alpine no está listo; completa su inicio y vuelve a consultar');
          await new Promise(resolve => setTimeout(resolve, 250));
        }
        checkCancelled();
        query?.lifecycle.onReady?.();
      }
      if (!this.subscription) {
        this.subscription = x.parser.registerOscHandler(6973, data => {
          if (this.query && data.startsWith(this.query.token+':')) { this.query.resolve(data.slice(this.query.token.length+1)); return true; }
          if (this.pending && data === this.pending) { this.pending = null; return true; }
          return false;
        });
      }
      checkCancelled();
      if (!runnerShellReady(c)) throw Error('Terminal ocupada o prompt no reconocido');
      const token = Date.now().toString(36)+Math.random().toString(36).slice(2);
      const title = mode === 'lang' ? 'Lenguajes' : mode === 'list' ? 'Listar proyectos' : {b:'Compilar',r:'Ejecutar',br:'Compilar y ejecutar',cl:'Limpiar',d:'Dependencias'}[action];
      const body = mode === 'lang' && this.query ? this.query.body : mode === 'lang' ? languageCommand(action) : command(path, mode, action);
      const line = String.raw`printf '\033[3J\033[2J\033[H'; printf '%s\n' '[CoSoft Runner] ${title}'; ${body}; printf '\033]6973;%s\007' '${token}'`;
      if (!this.query) terminal.file.makeActive();
      this.pending = token;
      await api.write(terminal.id,line+'\r');
    } catch(e) {
      if (this.query) throw e;
      window.toast('CoSoft Runner: '+(e?.message || String(e ?? 'Error de API sin detalle')));
    }
    finally { this.busy = false; }
  }
  async queryLanguage(command, lifecycle = {}) {
    if(this.busy || this.pending || this.query) throw Error('Terminal ocupada; reintenta al finalizar');
    const token='q'+Date.now().toString(36)+Math.random().toString(36).slice(2);
    let timer;
    const result=new Promise(resolve=>{
      const body=String.raw`out=$( { ${cliGuard}${command}; } 2>&1); rc=$?; printf '\033]6973;%s:%s\007' '${token}' "$(printf '%s\n%s' "$rc" "$out" | base64 | tr -d '\n')"`;
      this.query={token,body,resolve,lifecycle,cancelled:false};
    });
    try {
      // The existing runner owns terminal startup, prompt checks and completion.
      await this.runFile(null,'lang','doctor-selected');
      // Startup has its own deadline. Start the response timer only after dispatch.
      const timeout=new Promise((_,reject)=>{
        timer=setTimeout(()=>reject(Error('Alpine no respondió después de enviar la consulta; comprueba la terminal')),135000);
      });
      const encoded=await Promise.race([result,timeout]);
      const deadline=Date.now()+3000;while((this.pending||this.busy)&&Date.now()<deadline)await new Promise(r=>setTimeout(r,25));
      if(this.pending||this.busy)throw Error('Finalización no verificada');
      const raw=new TextDecoder().decode(Uint8Array.from(atob(encoded),c=>c.charCodeAt(0)));
      const split=raw.indexOf('\n');if(split<0)throw Error('Respuesta incompleta');
      return {rc:Number(raw.slice(0,split)),text:raw.slice(split+1)};
    }finally{clearTimeout(timer);this.query=null;}
  }
  async languageSnapshot(lifecycle) {
    const r=await this.queryLanguage(selectionSnapshotCommand,lifecycle);
    if(![0,1].includes(r.rc))throw Error(r.text || 'Inventario no verificable');
    return parseLanguageSnapshot(r.text);
  }
  async languageApply(op,id,lifecycle) {
    if(!['install','remove'].includes(op)||!languageIds.includes(id))throw Error('Operación inválida');
    const r=await this.queryLanguage('cos lang '+op+' --apply '+id,lifecycle);
    if(r.rc!==0)throw Error(r.text || 'No se pudo cambiar el lenguaje; actualiza el diagnóstico');
  }
  async languagePreview(op,id,lifecycle) {
    if(!['install','remove'].includes(op)||!languageIds.includes(id))throw Error('Operación inválida');
    const r=await this.queryLanguage('cos lang '+op+' --dry-run '+id,lifecycle);
    if(r.rc!==0)throw Error(r.text||'Simulación fallida');return r.text;
  }
  destroy() { this.subscription?.dispose(); }
}

export function languageCommand(action) {
  const allowed = ['list','native-check all','doctor-selected'];
  const ids = 'c cpp python node go rust typescript php bash java kotlin csharp lua ruby zig'.split(' ');
  const parts = action.split(' ');
  const valid = parts.length === 3 && ['install','remove'].includes(parts[0]) && ['--dry-run','--apply'].includes(parts[1]) && ids.includes(parts[2]);
  if (!allowed.includes(action) && !valid && action !== 'status') throw Error('Acción de lenguajes no admitida');
  return `( ${cliGuard}cos lang ${action} ); printf '\n[CoSoft Runner] exit=%s\n' "$?"`;
}

export function runnerShellReady(c) {
  if (!c?.isConnected || c.disconnected || c.processExited) return false;
  const b = c.terminal?.buffer?.active;
  const line = b?.getLine(b.baseY + b.cursorY)?.translateToString(true);
  return typeof line === 'string' && /^root@localhost\s+.*[$#]\s*$/.test(line);
}

const languageIds='c cpp python node go rust typescript php bash java kotlin csharp lua ruby zig'.split(' ');
export function parseLanguageSnapshot(text){
 const states=new Map();for(const line of text.split(/\r?\n/)){const m=/^(\w+) (PASS|FAIL|SKIP)$/.exec(line.trim());if(m&&languageIds.includes(m[1])){if(states.has(m[1]))throw Error('Estado duplicado');states.set(m[1],m[2]);}}
 if(states.size!==languageIds.length)throw Error('Diagnóstico incompleto');return languageIds.map(id=>({id,state:states.get(id),selected:states.get(id)!=='SKIP'}));
}
