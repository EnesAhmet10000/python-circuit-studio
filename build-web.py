"""Build the self-contained public simulator after node build.mjs."""
import json
import subprocess
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED

root = Path(__file__).resolve().parent
web = root / 'circuitflow' / 'web'
version = json.loads((root / 'package.json').read_text('utf8'))['version']
output = root / 'dist' / f'Python-Circuit-Web-{version}.zip'
output.parent.mkdir(exist_ok=True)
# Omit the desktop launcher's project endpoint entirely on shared hosting.
studio = (root / 'studio.ts').read_text('utf8')
start = studio.index('    let initial =', studio.index('async function boot()'))
end = studio.index('if (localStorage[saveKey])', start)
studio = studio[:start] + '    ' + studio[end:]
bundle = subprocess.run(['node', '-e', """
const esbuild = require('esbuild');
const input = require('node:fs').readFileSync(0,'utf8');
const result = esbuild.buildSync({
  stdin: { contents:input,loader:'ts',resolveDir:process.cwd(),sourcefile:'studio.ts' },
  bundle:true,minify:true,write:false,target:'es2022',legalComments:'inline'
});
process.stdout.write(result.outputFiles[0].contents);
"""], input=studio.encode(), stdout=subprocess.PIPE, cwd=root, check=True).stdout
assert b'/api/project' not in bundle
# The Python modules are read as text by the web worker, never executed on the host.
worker = (web/'worker.js').read_text('utf8')
assets = {name: (web/name).read_bytes() for name in (
    'index.html','studio.css','logo.svg','amiri-400.woff2','amiri-700.woff2','latin.woff2','THIRD_PARTY.txt',
    'pyodide.js','pyodide.asm.js','pyodide.asm.wasm','pyodide-lock.json','python_stdlib.zip'
)}
for stem in ('api','parse'):
    worker = worker.replace(f"'{stem}.py'", f"'{stem}.txt'")
    assets[stem+'.txt'] = (web/(stem+'.py')).read_bytes()
assets['worker.js'] = worker.encode()
assets['studio.js'] = bundle
with ZipFile(output,'w',compression=ZIP_DEFLATED,compresslevel=9) as archive:
    for name,data in assets.items():
        archive.writestr('circuitflow/'+name, data)
with ZipFile(output) as archive:
    assert archive.testzip() is None
    assert all(archive.read('circuitflow/'+k)==v for k,v in assets.items())
print(output, len(assets), 'files', output.stat().st_size, 'bytes')
