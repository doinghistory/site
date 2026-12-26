"""Prove representative design violations fail without editing the working tree."""
from pathlib import Path
import subprocess, sys, tempfile, shutil
root = Path(__file__).resolve().parents[1]
cases = [
 ('common.css','.bad{padding:13px}'),
 ('common.css','.bad{border-radius:7px}'),
 ('common.css','.bad{font-size:1.27rem}'),
 ('common.css','.bad{box-shadow:0 8px 14px black}'),
 ('common.css','.bad{text-shadow:1px 2px black}'),
 ('common.css','.bad{filter:drop-shadow(1px 1px black)}'),
 ('common.css','.bad{width:227px}'),
 ('common.css','.bad{--shadow-dialog:none}'),
 ('common.css','.bad{--made-up:13px;padding:var(--made-up)}'),
 ('common.css','.bad{font-size:var(--type-body,17px)}'),
 ('index.html','<span style="border-radius:17px"></span>'),
 ('site-header.js',"el.style.boxShadow='0 3px 4px black'"),
 ('site-header.js',"el.style.setProperty('height','41px')"),
 ('extra.html','<link rel="stylesheet" href="design-tokens.css">')
]
with tempfile.TemporaryDirectory() as directory:
    tmp = Path(directory)
    for path in root.rglob('*'):
        if path.suffix not in {'.html','.css','.js','.py'} or any(s.startswith('.') for s in path.relative_to(root).parts): continue
        dest = tmp / path.relative_to(root)
        dest.parent.mkdir(exist_ok=True,parents=True)
        shutil.copyfile(path,dest)
    def check():
        return subprocess.run([sys.executable, str(tmp/'scripts/check-design.py')],capture_output=True,text=True)
    initial=check()
    if initial.returncode: sys.exit(initial.stderr)
    for path, addition in cases:
        dest=tmp/path
        if path=='extra.html' and dest.exists(): sys.exit('Change the fixture page name')
        original=dest.read_bytes() if dest.exists() else None
        with dest.open('a',encoding='utf-8') as out: print('\n'+addition,file=out)
        result=check()
        if result.returncode!=1 or path+':' not in result.stderr or 'Traceback' in result.stderr:
            sys.exit('Expected violation for '+addition+' '+result.stderr)
        if original is None: dest.unlink()
        else: dest.write_bytes(original)
print('Design guard tests passed:',len(cases))
