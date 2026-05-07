/* =====================================================
   CURSOR — custom cursor dot and ring behaviour
   ===================================================== */

const cDot  = document.getElementById('cursorDot');
const cRing = document.getElementById('cursorRing');
let mx = innerWidth / 2, my = innerHeight / 2;
let rx = mx, ry = my;

window.addEventListener('mousemove', e => {
  mx = e.clientX; my = e.clientY;
  cDot.style.transform = `translate(${mx}px, ${my}px) translate(-50%, -50%)`;
});

function followCursor() {
  rx += (mx - rx) * 0.18;
  ry += (my - ry) * 0.18;
  cRing.style.transform = `translate(${rx}px, ${ry}px) translate(-50%, -50%)`;
  requestAnimationFrame(followCursor);
}
followCursor();

document.querySelectorAll('a, button, .eco-card, .f-card, .hud-card').forEach(el => {
  el.addEventListener('mouseenter', () => {
    cRing.style.width  = '60px';
    cRing.style.height = '60px';
    cRing.style.borderColor = 'rgba(0,229,255,1)';
  });
  el.addEventListener('mouseleave', () => {
    cRing.style.width  = '38px';
    cRing.style.height = '38px';
    cRing.style.borderColor = 'rgba(0,229,255,.5)';
  });
});
