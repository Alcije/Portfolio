"""Refresh integrity hashes after intentional local script or stylesheet edits."""
from pathlib import Path
import hashlib, base64, re
ROOT=Path(__file__).resolve().parents[1]
for p in ROOT.glob('*.html'):
    def replace(m):
        digest=base64.b64encode(hashlib.sha384((ROOT/m[2]).read_bytes()).digest()).decode()
        return m[1]+'sha384-'+digest+'"'
    old=p.read_text()
    new=re.sub(r'((?:src|href)="([\w.-]+\.(?:js|css))(?:\?[^"\s]*)?" integrity=")sha384-[^"]+"',replace,old)
    if old!=new: p.write_text(new)
print('Integrity hashes refreshed.')
