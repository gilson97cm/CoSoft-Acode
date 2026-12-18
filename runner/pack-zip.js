const fs = require('node:fs');
const JSZip = require('jszip');
async function main() {
  const entries = {
    'plugin.json':'plugin.json',
    'main.js':'dist/main.js',
    'icon.png':'icon.png',
    'readme.md':'readme.md',
    'changelogs.md':'changelogs.md',
    'LICENSE':'LICENSE',
    'NOTICE.md':'NOTICE.md'
  };
  const zip = new JSZip();
  for (const [name, file] of Object.entries(entries)) {
    zip.file(name, fs.readFileSync(file), {date:new Date('2026-12-17T00:00:00Z')});
  }
  const data = await zip.generateAsync({type:'nodebuffer',compression:'DEFLATE'});
  fs.writeFileSync('plugin.zip.tmp',data);
  fs.renameSync('plugin.zip.tmp','plugin.zip');
  console.log('Plugin plugin.zip written.');
}
main().catch(e=>{console.error(e);process.exitCode=1;});
