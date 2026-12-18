"""Render the unbundled city in Chromium with a reproducible animation clock."""
from pathlib import Path
import shutil
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
ORIGIN = "http://localhost/"


def main():
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=shutil.which("chromium"),
            args=["--enable-unsafe-swiftshader", "--use-angle=swiftshader"])
        page = browser.new_page(viewport={"width": 800, "height": 450})
        errors, textures = [], set()

        def serve(route):
            url = route.request.url
            path = (ROOT / url.removeprefix(ORIGIN)).resolve()
            if not url.startswith(ORIGIN) or ROOT not in path.parents or not path.is_file():
                errors.append(url)
                route.abort()
                return
            if path.parent.name == "assets":
                textures.add(path.name)
            route.fulfill(path=path)

        page.route("**/*", serve)
        page.on("pageerror", lambda err: errors.append(str(err)))
        page.on("console", lambda m: errors.append(m.text) if m.type in ("error", "warning") else None)
        page.add_init_script("""
          const raf=window.requestAnimationFrame;
          window.requestAnimationFrame=fn=>fn.name==='frame'?(window.tick=fn):raf.call(window,fn);
        """)
        page.goto(ORIGIN+"aurora.html")
        assert not errors, errors
        assert textures == {"towers.webp", "shops.webp", "signs.webp", "road.webp"}
        page.locator("[data-page=events]").click()
        page.locator("#aurora").click()
        page.keyboard.down("ArrowUp")
        # Read the WebGL canvas in the same task, before the compositor clears it.
        result = page.evaluate("""() => {
          const canvas=document.querySelector('#view');
          const gl=canvas.getContext('webgl'), start=performance.now();
          for(let i=1;i<=6;i++)tick(start+100*i);
          const image=document.createElement('canvas');
          image.width=64; image.height=36;
          const ctx=image.getContext('2d');
          ctx.drawImage(canvas,0,0,64,36);
          const data=ctx.getImageData(0,0,64,36).data;
          let bright=0,dark=0;
          for(let i=0;i<data.length;i+=4){
            if(data[i+3]<200)continue;
            const peak=Math.max(data[i],data[i+1],data[i+2]);
            if(peak>160)bright++;
            if(peak<70)dark++;
          }
          return {bright,dark,error:gl.getError()};
        }""")
        page.keyboard.up("ArrowUp")
        assert result["error"] == 0 and min(result["bright"],result["dark"]) > 30, result
        assert int(page.locator("#speed").inner_text()) > 0
        page.keyboard.press("m")
        assert page.locator("#atlas").is_visible()
        assert page.locator("#mapGoal").inner_text() == "Punto 1 de 9"
        assert not errors, errors
        print("WebGL bridge, acceleration and map passed", result)
        browser.close()


if __name__ == "__main__":
    main()
