/* =====================================================
   HUD — live clock and section tracker
   ===================================================== */

const hudClock   = document.getElementById('hud-clock');
const hudSection = document.getElementById('hud-section');

function tickClock() {
  const d = new Date();
  hudClock.textContent =
    String(d.getUTCHours()).padStart(2, '0')   + ':' +
    String(d.getUTCMinutes()).padStart(2, '0') + ':' +
    String(d.getUTCSeconds()).padStart(2, '0') + ' UTC';
}
tickClock();
setInterval(tickClock, 1000);

document.querySelectorAll('section[data-section]').forEach(sec => {
  ScrollTrigger.create({
    trigger: sec, start: 'top 50%', end: 'bottom 50%',
    onToggle: self => {
      if (self.isActive) hudSection.textContent = 'SECTION · ' + sec.dataset.section;
    }
  });
});
