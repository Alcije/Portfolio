"""Optional Chromium integration checks; requires Python Playwright and Chromium."""
from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
from threading import Thread
from playwright.sync_api import sync_playwright
import os, shutil
ROOT=Path(__file__).resolve().parents[1]
class Handler(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=str(ROOT)))
Thread(target=server.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{server.server_port}'
try:
    with sync_playwright() as pw:
        exe=os.environ.get('CHROMIUM_PATH') or shutil.which('chromium')
        browser=pw.chromium.launch(executable_path=exe,headless=True,args=['--no-sandbox'] if os.getuid()==0 else [])
        page=browser.new_page(accept_downloads=True)
        errors=[]; page.on('pageerror',lambda e: errors.append(str(e)))
        for path in ['index','about','projects','business','markets','feedback','teams','inventory']:
            page.goto(f'{base}/{path}.html'); page.wait_for_load_state('load')
            assert page.locator('footer').count()==1,path
            assert page.evaluate('typeof PortfolioSecurity.isAllowedLink')=='function',path
            assert page.locator('a:not([href])').count()==0,path
        page.goto(base+'/feedback.html')
        payload='<img src=x onerror=alert(1)>'
        page.locator('#feedback-input').fill('en | '+payload+'\nfr | ＝1+1')
        page.locator('#feedback-analyse').click()
        assert payload in page.locator('#feedback-table').inner_text()
        assert page.locator('#feedback-table img').count()==0
        with page.expect_download() as d: page.locator('#feedback-export').click()
        assert "'＝1+1" in Path(d.value.path()).read_text(encoding='utf-8-sig')
        page.locator('#feedback-input').evaluate('(e)=>{e.value="x".repeat(100201)}')
        page.locator('#feedback-analyse').click()
        assert 'Limit exceeded' in page.locator('#feedback-message').inner_text()
        page.goto(base+'/teams.html'); page.locator('#task-name').fill(payload); page.locator('#task-add').click()
        assert payload in page.locator('#task-table').inner_text()
        assert page.locator('#task-table img').count()==0
        page.locator('#task-name').evaluate('(e)=>{e.value="x".repeat(101)}');page.locator('#task-add').click()
        assert page.locator('#task-table tr').count()==1
        page.goto(base+'/inventory.html'); page.locator('#inv-0-stock').fill('-1');page.locator('#inv-run').click()
        assert 'Check the input ranges' in page.locator('#inv-message').inner_text()
        assert page.locator('#inv-export').is_disabled()
        page.locator('#inv-reset').click(); assert not page.locator('#inv-export').is_disabled()
        page.goto(base+'/markets.html'); assert page.locator('#market-table tr').count()==3
        with page.expect_download() as d: page.locator('#market-export').click()
        assert 'France' in Path(d.value.path()).read_text(encoding='utf-8-sig')
        assert page.evaluate("async()=>{try{await fetch('/index.html');return false}catch{return true}}")
        assert page.evaluate("()=>{try{document.body.innerHTML='<p>unsafe</p>';return false}catch{return true}}")
        # Framing fallback (host without frame-ancestors response header).
        page.route(base+'/frame-test',lambda r:r.fulfill(content_type='text/html',body='<iframe src="/index.html"></iframe>'))
        page.goto(base+'/frame-test'); page.wait_for_load_state('load')
        assert page.frames[1].locator('body').count()==0
        assert not errors,errors
        browser.close()
    print('Chromium checks passed: all pages, literal input rendering, limits, CSV downloads, CSP and frame fallback.')
finally: server.shutdown()
