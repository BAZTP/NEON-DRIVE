function gameImage(path) {
  return typeof offlineImages === 'undefined' ? path : offlineImages[path];
}
const portrait = document.getElementById('portrait');
const photo = new Image();
let paintIndex, modelIndex;
function showGarage(index, name, paint) {
  if (index === modelIndex && paint === paintIndex) return;
  paintIndex = paint;
  document.getElementById('modelName').textContent = name;
  document.getElementById('bay').textContent = 'NIGHT CITY   /   0' + (index+1) + ' — 05';
  if (modelIndex !== index) {
    modelIndex = index;
    photo.src = gameImage(index ? 'car-' + (index-1) + '.webp' : 'volt.webp');
  } else if (photo.complete) drawPaint();
}
photo.onload = drawPaint;
function drawPaint() {
  const ctx = portrait.getContext('2d');
  portrait.width = photo.naturalWidth;
  portrait.height = photo.naturalHeight;
  portrait.style.filter = '';
  ctx.drawImage(photo,0,0);
  if (!paintIndex) return;
  let frame;
  try {
    frame = ctx.getImageData(0,0,portrait.width,portrait.height);
  } catch (error) {
    // Some browsers isolate file:// images.
    if (error.name !== 'SecurityError') throw error;
    portrait.style.filter = 'hue-rotate('+[0,165,310,215,100][paintIndex]+'deg)';
    return;
  }
  // Isolate warm paint and floor reflections while preserving white highlights.
  const tint = [null,[0,.91,1],[1,.12,.54],[.62,.69,1],[.28,1,.39]][paintIndex];
  const d = frame.data;
  for (let i=0; i<d.length; i+=4) {
    const r=d[i], g=d[i+1], b=d[i+2];
    if (r<=g || r<=b) continue;
    const base=Math.max(b,g-(r-g)*.6);
    const weight=Math.min(1,(r-g)/20);
    for(let j=0;j<3;j++) d[i+j]+=weight*(base+(r-base)*tint[j]-d[i+j]);
  }
  ctx.putImageData(frame,0,0);
}
const pages = document.querySelectorAll('#menu [data-page]');
function switchPage(active) {
  for (const button of pages) {
    button.setAttribute('aria-pressed', button === active);
    document.getElementById(button.dataset.page).hidden = button !== active;
  }
}
for (const button of pages) button.onclick = () => switchPage(button);
switchPage(pages[0]);
