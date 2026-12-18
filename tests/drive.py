"""Integration check for the bundled game. Requires Playwright and Chromium."""
from pathlib import Path
import shutil
import sys

from playwright.sync_api import sync_playwright

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from package_game import package

# Only the test page gets this clock and driver. Use the game's own physics,
# traffic and keyboard state, with no teleports or changes to score or position.
DRIVER = """
window.driveTest = {
  state:()=>({point,finish,elapsed,driftScore,mode,x:car.x,z:car.z,health,credits:profile.credits,
    rep:profile.rep,missions:profile.missions.slice(),waypoint,active:profile.active}),
  drive(){
    const turns=[];
    for(let tick=0;tick<18000 && !finish;tick++){
      const [x,z]=checkpoints[point];
      const distance=Math.hypot(x-car.x,z-car.z);
      const heading=Math.atan2(x-car.x,z-car.z)-car.a;
      const angle=Math.atan2(Math.sin(heading),Math.cos(heading));
      const target=Math.abs(angle)>.22?7:Math.min(21,7+Math.max(0,distance-17)*.55);
      keys={up:car.v<target,down:car.v>target+1,
        left:angle-.1*steerSmooth>.013,right:angle-.1*steerSmooth<-.013};
      const before=point;
      update(1/60);
      if(blocked(car.x,car.z))throw Error('Driver left the road');
      if(point!==before)turns.push(point);
    }
    keys={};
    for(let i=0;i<120;i++)update(1/60);
    hud();
    return {turns,...driveTest.state()};
  }
};
"""


def main():
    html = package()
    marker = 'requestAnimationFrame(frame);\n})();'
    assert marker in html
    html = html.replace(marker, DRIVER + marker)
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=shutil.which('chromium'))
        page = browser.new_page(viewport={'width': 844, 'height': 390}, has_touch=True)
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.route('http://localhost/test', lambda route: route.fulfill(
            content_type='text/html; charset=utf-8', body=html))
        page.add_init_script("""const context=HTMLCanvasElement.prototype.getContext;
          HTMLCanvasElement.prototype.getContext=function(k,...a){
            return k==='webgl'?null:context.call(this,k,...a);
          };
          const raf=window.requestAnimationFrame;
          window.requestAnimationFrame=fn=>fn.name==='frame'?(window.stepFrame=fn):raf.call(window,fn);
        """)
        page.goto('http://localhost/test')
        assert not errors, errors
        page.locator('[data-page=events]').tap()
        page.locator('#aurora').tap()
        page.evaluate('stepFrame(performance.now()+100)')
        assert page.locator('#modeLabel').inner_text() == 'CIRCUITO AURORA'
        page.locator('#openMap').tap(timeout=5000)
        assert page.locator('#atlas').is_visible()
        before = page.evaluate('driveTest.state()')
        page.keyboard.down('ArrowUp')
        page.evaluate('stepFrame(performance.now()+300)')
        page.keyboard.up('ArrowUp')
        assert before == page.evaluate('driveTest.state()')
        page.keyboard.press('Escape')
        page.wait_for_selector('#atlas', state='hidden')
        assert not page.locator('#paused').is_visible()
        for run in range(2):
            if run:
                page.keyboard.press('r')
            result = page.evaluate('driveTest.drive()')
            print(result)
            bonus = min(200, int(result['driftScore'] / 5))
            assert result['finish'] and result['turns'] == list(range(1, 10)), result
            assert result['missions'].count('aurora') == 1
            if run:
                assert result['credits']-first['credits'] == 750+bonus, result
                assert result['rep'] == first['rep']
            else:
                first = result
                assert first['credits'] == 250+750+300+200+bonus, first
        page.reload()
        assert page.evaluate('driveTest.state().credits') == result['credits']
        # Navigate by touch, including a tap over water that should leave
        # the current destination untouched. The phone is in landscape.
        page.locator('#free').tap()
        page.evaluate('stepFrame(performance.now()+100)')
        page.locator('#openMap').tap()
        page.locator('#bayGPS').tap()
        assert '472 m' in page.locator('#mapGoal').inner_text()
        assert page.evaluate('driveTest.state().waypoint') == [0,444]
        bounds = page.locator('#atlasMap').bounding_box()
        def tap_map(x,z):
            page.touchscreen.tap(bounds['x']+bounds['width']*(380-x)/760,
                                 bounds['y']+bounds['height']*(586-z)/954)
        tap_map(74,370)
        assert 'tierra firme' in page.locator('#mapHint').inner_text()
        assert page.evaluate('driveTest.state().waypoint') == [0,444]
        tap_map(-222,518)
        assert page.evaluate('driveTest.state().waypoint') == [-222,518]
        page.locator('#clearGPS').tap()
        assert page.evaluate('driveTest.state().waypoint') is None, page.evaluate('driveTest.state()')
        page.locator('#shopGPS').tap()
        assert page.evaluate('driveTest.state().waypoint') == [0,0]
        page.locator('#closeMap').tap()
        page.wait_for_selector('#atlas',state='hidden')
        page.keyboard.down('w')
        page.evaluate("""() => {
          const now=performance.now();
          for(let i=1;i<=19;i++) stepFrame(now+i*100);
        }""")
        page.keyboard.up('w')
        assert page.evaluate('driveTest.state().waypoint') is None, page.evaluate('driveTest.state()')
        assert page.locator('#msg').inner_text() == 'HAS LLEGADO AL DESTINO'
        print('GPS selection, rejection, clear and arrival passed')

        # Exercise the actual localStorage loader, including invalid JSON.
        for value in ['{broken','{"active":3,"credits":-5,"owned":[0,0,42]}']:
            page.evaluate("value=>localStorage.setItem('neonGarageV1',value)",value)
            page.reload()
            state=page.evaluate('driveTest.state()')
            assert state['active']==0 and state['credits']==250
        page.evaluate("NightCity.routes.aurora[0]=[74,370]")
        page.locator('[data-page=events]').tap()
        page.locator('#aurora').tap()
        assert page.locator('#routeError').is_visible()
        assert page.locator('#menu').is_visible()
        page.reload()
        for mode in ['race','versus','long','sprint','aurora','free','drift','pursuit']:
            button = {'long':'longrace','drift':'driftTrial'}.get(mode,mode)
            if mode not in ['free','race']:
                page.locator('[data-page=events]').tap()
            page.locator('#'+button).tap()
            assert page.evaluate('driveTest.state().mode')==mode
            assert page.locator('#menu').is_hidden()
            page.keyboard.press('Escape')
            page.locator('#mainmenu').tap()
        print('Invalid saves, inaccessible gate and launch of all 8 modes passed')
        assert not errors, errors
        browser.close()


if __name__ == '__main__':
    main()
