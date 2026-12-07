from playwright.sync_api import sync_playwright
from pathlib import Path
import os
ROOT = Path(__file__).resolve().parent
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'),headless=True,args=['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage'])
 page=b.new_page(viewport={'width':1280,'height':920}); errors=[];page.on('pageerror',lambda e: errors.append(str(e)))
 page.set_content((ROOT / 'Rubik-Kids.html').read_text(),wait_until='load');page.wait_for_timeout(300)
 print('WebGL',page.evaluate('Boolean(depthRenderer)'),flush=True);assert page.evaluate('Boolean(softwareDepthRenderer)')
 for size in [2,3,4]:
  page.evaluate(f"setPuzzle('{size}'); $('speed').value='3'")
  for move in ['R',"U'",'F2',"L'",'D','B2','x','y','z']+(['Rw','3Fw'] if size==4 else []):
   page.evaluate("async m=>{let old=state.slice(),exp=apply(old,n,m);await animateMove(parseMoves(m,n)[0]);if(state.join()!=exp.join())throw Error('animation mismatch '+m);await animateMove(parseMoves(inverse(m),n)[0]);if(state.join()!=old.join())throw Error('inverse mismatch '+m);}",move)
  print('animation/inverse',size,'PASS',flush=True)
 page.evaluate("setPuzzle('3');setMode('scramble');$('scrambleInput').value=\"L2 D' B2 R F U2 L' B D2 R2 F' U B2 L2 D R' F2 U' B L\";$('applyScramble').click();known=false;history=[];renderAll();$('speed').value='3'")
 initial=page.evaluate('state.slice()');page.locator('#solve').click();page.wait_for_function("!$('solution').hidden&&!busy",timeout=30000)
 steps=page.evaluate('steps.slice()');print('scramble ->',len(steps),'moves:', ' '.join(steps),flush=True)
 page.locator('#replay').click();page.wait_for_function('!busy');assert page.evaluate('index')==0 and page.evaluate('state')==initial
 page.locator('#next').click();page.wait_for_timeout(80);page.wait_for_function('!busy');assert page.evaluate('index')==1
 page.locator('#prev').click();page.wait_for_function('!busy');assert page.evaluate('index')==0 and page.evaluate('state')==initial
 for i in range(len(steps)):
  page.locator('#next').click();page.wait_for_function('!busy');assert page.evaluate('index')==i+1
  assert page.evaluate('state.join()===apply(startState,n,steps.slice(0,index).join(" ")).join()')
 assert page.evaluate('isSolved(state,n)');print('3x3 whole solve, replay, undo PASS',flush=True)
 page.evaluate("setPuzzle('2');applySequence(\"R U R' U' F2\");known=false;history=[];$('speed').value='3'");page.locator('#solve').click();page.wait_for_function("!$('solution').hidden&&!busy");page.locator('#auto').click();page.wait_for_function('busy');page.locator('#auto').click();page.wait_for_function('!busy');page.locator('#auto').click();page.wait_for_function('!busy&&!auto&&index===steps.length',timeout=20000);assert page.evaluate('isSolved(state,n)');print('2x2 autoplay pause/resume PASS',flush=True)
 print('JS errors:',errors,flush=True);assert not errors;b.close()
