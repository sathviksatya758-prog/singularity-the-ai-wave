/* =====================================================
   LOADER — boot screen sequence
   heroIntro() is defined in animations.js and is
   available by the time the 'load' event fires.
   ===================================================== */

const bootBar    = document.getElementById('boot-bar');
const bootStatus = document.getElementById('boot-status');
const loader     = document.getElementById('loader');

const bootMessages = [
  ['Initializing neural core',     8],
  ['Loading synaptic mesh',       22],
  ['Calibrating quantum tensors', 41],
  ['Syncing temporal archive',    63],
  ['Compiling vision channels',   81],
  ['Awakening',                   95],
  ['Online',                     100],
];

let bootIdx = 0;

function bootStep() {
  if (bootIdx >= bootMessages.length) {
    setTimeout(() => {
      loader.classList.add('hide');
      heroIntro(); // defined in animations.js
    }, 500);
    return;
  }
  const [msg, pct] = bootMessages[bootIdx++];
  bootBar.style.width = pct + '%';
  bootStatus.innerHTML = `${msg} <span>${pct}%</span>`;
  setTimeout(bootStep, 380 + Math.random() * 250);
}

window.addEventListener('load', () => setTimeout(bootStep, 200));
