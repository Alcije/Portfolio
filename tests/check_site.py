"""Dependency-free checks for the static website. Not a vulnerability scanner."""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit
import hashlib, base64, re, subprocess, json
ROOT=Path(__file__).resolve().parents[1]
class Page(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True); self.tags=[]; self.ids=set()
    def handle_starttag(self,tag,attrs):
        a=dict(attrs); self.tags.append((tag,a));
        if 'id' in a:
            assert a['id'] not in self.ids, f'duplicate ID {a["id"]}'
            self.ids.add(a['id'])
    handle_startendtag=handle_starttag
pages={p.name:Page() for p in ROOT.glob('*.html')}
assert len(pages)==8
for name,page in pages.items(): page.feed((ROOT/name).read_text())
links=[]
for name,page in pages.items():
    metas=[a['content'] for t,a in page.tags if t=='meta' and a.get('http-equiv','').lower()=='content-security-policy']
    assert len(metas)==1, name
    policy={x.split()[0]:x.split()[1:] for x in metas[0].split(';') if x.strip()}
    for key in ['default-src','connect-src','object-src','frame-src','base-uri','form-action','script-src-attr','style-src-attr','trusted-types']: assert policy.get(key)==["'none'"],(name,key)
    for key in ['script-src','style-src']: assert policy.get(key)==["'self'"],(name,key)
    assert policy.get('require-trusted-types-for')==["'script'"]
    csp_index=next(i for i,(t,a) in enumerate(page.tags) if t=='meta' and a.get('http-equiv','').lower()=='content-security-policy')
    for i,(tag,a) in enumerate(page.tags):
        assert not any(k.startswith('on') or k=='style' or k=='srcdoc' for k in a), (name,tag,a)
        assert tag not in {'base','iframe','object','embed','form','style'}, (name,tag)
        assert not (tag=='meta' and a.get('http-equiv','').lower()=='refresh')
        if tag in {'script','link'}:
            assert i>csp_index
            key='src' if tag=='script' else 'href'; u=urlsplit(a[key]); assert not u.scheme and not u.netloc and '/' not in u.path
            p=ROOT/u.path; assert p.is_file()
            expected='sha384-'+base64.b64encode(hashlib.sha384(p.read_bytes()).digest()).decode()
            assert a.get('integrity')==expected,(name,p.name,'integrity mismatch')
            if tag=='script': assert 'defer' in a
        if tag=='a' and 'href' in a:
            href=a['href']; links.append(href); u=urlsplit(href)
            if u.scheme: assert u.scheme=='https';
            else:
                assert not u.netloc and (u.path or name) in pages,(name,href)
                if u.fragment: assert u.fragment in pages[u.path or name].ids,(name,href)
            if a.get('target')=='_blank': assert {'noopener','noreferrer'}<=set(a.get('rel','').split())
        if 'src' in a and tag!='script': raise AssertionError((name,'unexpected resource'))
    assert any(t=='meta' and a.get('name')=='referrer' and a.get('content')=='no-referrer' for t,a in page.tags)
subprocess.run(['node','-e',"const S=require('./security.js');for(const url of JSON.parse(process.argv[1]))if(!S.isAllowedLink(url))throw Error('Unsafe URL: '+url)",json.dumps(links)],cwd=ROOT,check=True)
for p in ROOT.glob('*.js'):
    subprocess.run(['node','--check',str(p)],check=True)
    s=p.read_text(); assert not re.search(r'\b(?:innerHTML|outerHTML|insertAdjacentHTML|eval|document\.write)\b|\bnew\s+Function\s*\(',s),p.name
    assert not re.search(r'\b(?:fetch|XMLHttpRequest|WebSocket|EventSource|sendBeacon)\s*\(',s),p.name
# Basic secret-pattern checks; not comprehensive secret detection.
for p in ROOT.rglob('*'):
    if not p.is_file() or p.suffix not in {'.js','.html','.css','.md','.yml','.yaml'}: continue
    assert not re.search(r'-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----|\bgh[pousr]_[A-Za-z0-9]{30,}\b|\bgithub_pat_[A-Za-z0-9_]{40,}\b|\bAKIA[A-Z0-9]{16}\b',p.read_text()),p.name
assert "frame-ancestors 'none'" in (ROOT/'_headers').read_text()
print(f'Checked {len(pages)} HTML pages, {len(links)} navigation links, resource integrity, CSP, JavaScript syntax and basic unsafe-pattern checks.')
