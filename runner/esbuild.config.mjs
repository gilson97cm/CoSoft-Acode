import * as esbuild from 'esbuild';
import { execFileSync } from 'node:child_process';
const options = {
  entryPoints:['src/main.js'], bundle:true, minify:true, logLevel:'info', outdir:'dist',
  plugins:[{name:'zip-plugin',setup(build){
    build.onEnd(result=>{
      if (!result.errors.length)
        execFileSync(process.execPath,['pack-zip.js'],{stdio:'inherit'});
    });
  }}]
};
if(process.argv.includes('--serve')){
  const ctx=await esbuild.context(options);
  await ctx.watch();
  await ctx.serve({servedir:'.',port:3000});
}else await esbuild.build(options);
