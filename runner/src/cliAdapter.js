export const cliGuard = String.raw`if ! command -v cos >/dev/null 2>&1; then printf '%s\n' 'CoSoft Runner: instala CoSoft CLI v0.16.x (0.16.1 recomendado). Consulta CoSoft-Acode en GitHub.'; exit 127; fi; if ! version=$(cos --version) || ! [[ "$version" =~ ^CoSoft\ CLI\ v0\.16\.(0|[1-9][0-9]*)$ ]]; then printf '%s\n' 'CoSoft Runner: se requiere CoSoft CLI v0.16.x (0.16.1 recomendado).'; exit 125; fi; `;
export const selectionSnapshotCommand = String.raw`( if cos lang doctor-selected; then exit 0; else rc=$?; fi; if [ "$rc" -eq 3 ]; then if recovery=$(cos lang recover 2>&1); then recovery_rc=0; else recovery_rc=$?; fi; if [ "$recovery_rc" -eq 3 ] && [ "$recovery" = 'PENDING: ownership uncertain; manual reconciliation required' ]; then printf '%s\n' 'CoSoft Runner: transacción de lenguajes pendiente. Detén todas las operaciones de lenguajes y APK. Revisa cos lang recover en la terminal antes de autorizar una recuperación manual.'; elif [ "$recovery_rc" -eq 0 ]; then printf '%s\n' 'CoSoft Runner: inventario no disponible. Verifica la instalación de CoSoft CLI y vuelve a consultar.'; else printf '%s\n' 'CoSoft Runner: estado de recuperación no verificable. Consulta cos lang recover en la terminal.'; fi; elif [ "$rc" -eq 2 ]; then printf '%s\n' 'CoSoft Runner: inventario inválido. Revisa CoSoft CLI en la terminal.'; fi; exit "$rc" )`;
const root = '/sdcard/develop/projects/';
const aliases = ['/storage/emulated/0/develop/projects/', '/public/develop/projects/'];
export function quote(s) { return "'" + s.replace(/'/g, "'\\''") + "'"; }
export function localPath(file) {
  if (!file || file.type !== 'editor' || file.isUnsaved || !file.uri) throw Error('Guarda el archivo local primero');
  let p = file.uri;
  if (p.startsWith('file://')) p = decodeURIComponent(p.slice(7));
  else if (p.startsWith('content://')) {
    // Acode represents SAF children as tree URI + :: + document ID.
    const custom = /^content:\/\/com\.android\.externalstorage\.documents\/tree\/([^/]+?)::(.+)$/.exec(p);
    if (custom) {
      const tree = decodeURIComponent(custom[1]);
      const child = decodeURIComponent(custom[2]);
      if (!tree.startsWith('primary:') || !child.startsWith('primary:')) throw Error('Volumen no admitido');
      p = 'content://com.android.externalstorage.documents/tree/'+encodeURIComponent(tree)+'/document/'+encodeURIComponent(child);
    }
    const m = /^content:\/\/com\.android\.externalstorage\.documents\/(?:tree\/([^/]+)\/)?document\/([^/]+)$/.exec(p);
    if (!m) throw Error('URI no admitida: '+p);
    const doc = decodeURIComponent(m[2]);
    if (!doc.startsWith('primary:')) throw Error('Volumen no admitido');
    if (m[1]) { const tree = decodeURIComponent(m[1]); if (!tree.startsWith('primary:') || !(tree === 'primary:' || doc.startsWith(tree.replace(/\/$/,'')+'/'))) throw Error('Documento fuera del árbol'); }
    p = '/sdcard/'+doc.slice(8);
  }
  for (const alias of aliases) if (p.startsWith(alias)) p = root + p.slice(alias.length);
  if (!p.startsWith(root) || /[\x00-\x1f\x7f]/.test(p)) throw Error('Ruta fuera de projects: '+p);
  const parts = p.slice(root.length).split('/');
  if (parts.length < 2 || parts.some(x => !x || x === '.' || x === '..')) throw Error('Ruta no admitida');
  return p;
}
export function command(p, mode = 'file', action = 'br') {
  if (!['file','project','list'].includes(mode)) throw Error('Ámbito no admitido');
  if (!['b','r','br','cl','d'].includes(action) || (action === 'd' && mode !== 'project') || (mode === 'list' && action !== 'br')) throw Error('Acción no admitida');
  const project = mode === 'project';
  const operation = project ? 'relative=${target#"$root"/}; project=${relative%%/*}; cd -- "$root/$project" && cos '+action : 'cd -- "$(dirname "$target")" && cos '+action+' "$target"';
  const guard = `snapshot=$( { ${selectionSnapshotCommand}; } ); rc=$?; if [ "$rc" -gt 1 ]; then printf '%s\\n' "CoSoft Runner: diagnóstico no disponible" "$snapshot"; exit 1; fi; `;
  const verify = `for id in $ids; do if ! printf '%s\\n' "$snapshot" | grep -qx "$id PASS"; then printf '%s\\n' "CoSoft Runner: $id deshabilitado o no disponible. Revisa Lenguajes en ajustes."; exit 1; fi; done; `;
  const fileIds = `case "\${target,,}" in *.c) ids=c;; *.cpp|*.cc|*.cxx) ids=cpp;; *.py) ids=python;; *.js|*.mjs|*.cjs) ids=node;; *.ts) ids=typescript;; *.go) ids=go;; *.rs) ids=rust;; *.php) ids=php;; *.sh) ids=bash;; *.java) ids=java;; *.kt) ids=kotlin;; *.cs) ids=csharp;; *.lua) ids=lua;; *.rb) ids=ruby;; *.zig) ids=zig;; *) exit 1;; esac; `;
  const projectIds = `relative=\${target#"$root"/}; project=\${relative%%/*}; cd -- "$root/$project" || exit 1; source /public/.local/lib/cosoft/detector.sh || exit 1; detect_languages || exit 1; ids="\${LANGUAGES[*]}"; `;
  const guarded = ['b','r','br','d'].includes(action) ? guard+(project?projectIds:fileIds)+verify+operation : operation;
  const body = mode === 'list' ? 'cos projects' : `if root=$(realpath /sdcard/develop/projects) && target=$(realpath ${quote(p)}) && [ -f "$target" ]; then case "$target" in "$root"/*/*) ${guarded};; *) exit 1;; esac; else printf '%s\\n' 'CoSoft Runner: archivo no disponible'; exit 1; fi`;
  return `( ${cliGuard}${body} ); printf '\\n[CoSoft Runner] exit=%s\\n' "$?"`;
}
