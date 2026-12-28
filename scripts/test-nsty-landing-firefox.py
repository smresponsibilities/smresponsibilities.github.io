"""Exercise installed Firefox on the Portfolio sandbox landing route.

Use built dist by default. --source-fixture isolates the exact Astro control markup and
public engine when build dependencies are unavailable; it does not certify built SEO or CSS.
"""
import argparse
from hashlib import sha256
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import json
import os
from pathlib import Path
import re
from threading import Thread

from selenium import webdriver
from selenium.webdriver.common.actions.action_builder import ActionBuilder
from selenium.webdriver.common.actions.pointer_input import PointerInput
from selenium.webdriver.common.by import By
from selenium.webdriver.common.keys import Keys
from selenium.webdriver.firefox.options import Options
from selenium.webdriver.firefox.service import Service
from selenium.webdriver.support.ui import WebDriverWait

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("--source-fixture", action="store_true")
args = parser.parse_args()
route = "/no-such-thing-yet/"
engine_url = route + "engine-v002.js"
project = Path(__file__).resolve().parents[1]
if args.source_fixture:
    template = (project / "src/pages/no-such-thing-yet.astro").read_text()
    content = re.search(r'<EditorialShell[^\n]*>\n(.*?)\n\s*<h2>How it works</h2>', template, re.S)[1]
    assert f'<script is:inline src="{engine_url}" defer></script>' in template
    following = re.search(r'<a href="https://github.com/smresponsibilities/no-such-thing-yet">[^<]+</a>',template)[0]
    landing = f"""<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1">
    <title>Sandbox source controls fixture</title><main>{content}{following}</main><script src="{engine_url}" defer></script>""".encode()
    script = (project / "public" / engine_url.lstrip("/")).read_bytes()
    mode = "exact-source-controls-and-public-engine"
else:
    base = project / "dist"
    landing = (base / route.lstrip("/") / "index.html").read_bytes()
    script = (base / engine_url.lstrip("/")).read_bytes()
    assert b'<link rel="canonical" href="https://shivammahajan.com/no-such-thing-yet/"' in landing
    mode = "actual-built-portfolio-landing"
engine_sha = sha256(script).hexdigest()


class Handler(BaseHTTPRequestHandler):
    broken = False

    def do_GET(self):
        path = self.path.split("?", 1)[0]
        if path == "/mobile-check":
            data = ('<!doctype html><title>320px viewport</title><iframe title="Portfolio landing under test" '
                    'width="320" height="880" style="border:0" src="' + route + '"></iframe>').encode()
            mime = "text/html"
        elif path == route:
            data, mime = landing, "text/html"
        elif path == engine_url and not self.broken:
            data, mime = script, "text/javascript"
        elif not args.source_fixture and path.startswith("/_astro/"):
            root = (project / "dist/_astro").resolve()
            path_on_disk = (project / "dist" / path.lstrip("/")).resolve()
            if not path_on_disk.is_relative_to(root) or not path_on_disk.is_file():
                self.send_error(404)
                return
            data = path_on_disk.read_bytes()
            mime = "text/css" if path_on_disk.suffix == ".css" else "text/javascript"
        else:
            self.send_error(404)
            return
        self.send_response(200)
        self.send_header("Content-Type", mime + "; charset=utf-8")
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(data)

    def log_message(self, *_):
        pass


opts = Options()
opts.binary_location = os.environ["FIREFOX_BINARY"]
opts.add_argument("-headless")
opts.set_preference("network.proxy.type", 1)
opts.set_preference("network.proxy.no_proxies_on", "127.0.0.1")
for scheme in ("http", "ssl"):
    opts.set_preference(f"network.proxy.{scheme}", "127.0.0.1")
    opts.set_preference(f"network.proxy.{scheme}_port", 1)


with ThreadingHTTPServer(("127.0.0.1", 0), Handler) as server:
    Thread(target=server.serve_forever, daemon=True).start()
    with webdriver.Firefox(options=opts, service=Service(
        executable_path=os.environ["GECKODRIVER"],
    )) as driver:
        wait = WebDriverWait(driver, 10)
        origin = f"http://127.0.0.1:{server.server_port}"
        driver.get(origin + "/mobile-check")
        driver.switch_to.frame(driver.find_element(By.TAG_NAME, "iframe"))

        def element(id_):
            return driver.find_element(By.ID, id_)

        def status_has(text):
            wait.until(lambda _: text in element("status").text)

        def spawn(prompt, count):
            element("prompt").send_keys(prompt, Keys.ENTER)
            wait.until(lambda d: d.execute_script(
                "return window.__nsty?.world.objs.length === arguments[0]", count))

        def position():
            return driver.execute_script("return window.__nsty.world.objs[0].x")

        status_has("Ready to play.")
        game = element("game")
        geometry = driver.execute_script("""
          const game = document.getElementById('game'), rect=game.getBoundingClientRect();
          return [innerWidth,rect.right,rect.width,getComputedStyle(game).touchAction];
        """)
        assert geometry[0] == 320 and geometry[1] <= 320 and geometry[2] > 200 and geometry[3] == "none"
        assert game.get_attribute("aria-describedby") == "sandbox-controls"

        spawn("giant anvil", 1)
        spawn("tiny duck", 2)
        element("clear").send_keys(Keys.TAB)
        assert driver.switch_to.active_element.get_attribute("id") == "game", "Tab did not reach the sandbox"
        game.send_keys(Keys.SPACE)
        status_has("Holding duck.")
        game.send_keys(Keys.PAGE_UP)
        status_has("Holding anvil.")
        before = position()
        game.send_keys(Keys.ARROW_RIGHT)
        assert position() >= before + 10, "Arrow did not move the selected anvil"
        game.send_keys(Keys.ESCAPE)
        status_has("Released anvil.")
        game.send_keys(Keys.SPACE)
        status_has("Holding duck.")
        game.send_keys(Keys.TAB)
        assert driver.switch_to.active_element.get_attribute("href") == (
            "https://github.com/smresponsibilities/no-such-thing-yet"
        ), "Keyboard focus must continue to the following source link"
        status_has("Released duck.")

        def press_clear():
            element("clear").click()
            status_has("Cleared.")

        def offset():
            return driver.execute_script("""
              const c = document.getElementById('game'), b=c.getBoundingClientRect(),
                {x,y}=window.__nsty.world.objs[0];
              return [Math.round(c.clientLeft+x*c.clientWidth/c.width-b.width/2),
                      Math.round(c.clientTop+y*c.clientHeight/c.height-b.height/2)];
            """)

        press_clear()
        spawn("anvil", 1)
        driver.execute_script("""
          window.lastFixturePointer=null;
          arguments[0].addEventListener('pointerdown',e=>{
            window.lastFixturePointer={id:e.pointerId,type:e.pointerType,trusted:e.isTrusted};
          });
        """, game)
        x,y=offset()
        before=position()
        touch=ActionBuilder(driver,mouse=PointerInput("touch", "landing-touch"),duration=0)
        touch.pointer_action.move_to(game,x,y);touch.pointer_action.pointer_down()
        touch.pointer_action.move_to(game,x+25,y-6);touch.pointer_action.pointer_up()
        touch.perform()
        actual=driver.execute_script("return window.lastFixturePointer")
        assert actual["type"] == "touch" and actual["trusted"] is True, actual
        assert position() > before+24, "A real touch pointer did not move the anvil at CSS scale"

        press_clear()
        spawn("anvil", 1)
        x,y=offset()
        mouse=ActionBuilder(driver,mouse=PointerInput("mouse", "landing-mouse"),duration=0)
        mouse.pointer_action.move_to(game,x,y);mouse.pointer_action.pointer_down();mouse.perform()
        active=driver.execute_script("return window.lastFixturePointer")
        assert active["type"]=="mouse" and active["trusted"] is True
        driver.execute_script("""
          // Another contact's release must not affect the real held pointer.
          arguments[0].dispatchEvent(new PointerEvent('pointerup',{pointerId:arguments[1]+99}));
        """, game, active["id"])
        before=position()
        mouse.pointer_action.move_to(game,x+17,y-2);mouse.perform()
        assert position()>before+20, "An unrelated pointerup ended the owned drag"
        stopped=driver.execute_script("""
          arguments[0].dispatchEvent(new PointerEvent('pointercancel',{pointerId:arguments[1]}));
          const body=window.__nsty.world.objs[0];
          body.vx=0; // isolate ownership from momentum of the preceding real move
          return body.x;
        """,game,active["id"])
        mouse.pointer_action.move_to(game,x+60,y-2);mouse.pointer_action.pointer_up();mouse.perform()
        assert abs(position()-stopped)<2, "Cancelled pointer still held the anvil"

        Handler.broken=True
        driver.switch_to.default_content()
        driver.get(origin+route+"?blocked-engine")
        status_has("The sandbox starts when its local script loads.")
        assert not element("prompt").is_enabled() and not element("spawn").is_enabled()
        assert not element("clear").is_enabled() and driver.execute_script("return !window.__nsty")

        print(json.dumps({
            "result":"PASS","mode":mode,"browserVersion":driver.capabilities["browserVersion"],
            "engineSha256":engine_sha,"viewportWidth":geometry[0],"playAreaRight":geometry[1],
            "keyboardSelectSwitchMoveRelease":True,"keyboardLeavesCanvas":True,"nativeTouchDrag":True,
            "foreignReleaseIgnored":True,"syntheticCancelEndsOwnedDrag":True,"missingScriptControlsDisabled":True,
        },sort_keys=True))
