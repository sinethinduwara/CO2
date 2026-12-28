const colors = ['#ff4f6d', '#ffc02e', '#35c78a', '#8b6cff', '#ff8a3d', '#2f9bff'];

const ageInput = document.getElementById('age');
const guessInput = document.getElementById('guess');
const errEl = document.getElementById('err');
const startScreen = document.getElementById('start-screen');
const resultScreen = document.getElementById('result-screen'); 

function makeBalloonSvg(color, width) {
  return `
    <svg width="${width}" viewBox="0 0 60 78" style="display:block; margin:auto;">
      <ellipse cx="30" cy="34" rx="28" ry="33" fill="${color}" />
      <path d="M30 65l-6 11h12z" fill="${color}" />
      <ellipse cx="19" cy="21" rx="6" ry="11" fill="#fff" opacity="0.45" transform="rotate(30 19 21)" />
      <circle cx="21" cy="37" r="3" fill="#12355b" />
      <circle cx="39" cy="37" r="3" fill="#12355b" />
      <path d="M22 46q8 8 16 0" stroke="#12355b" stroke-width="3" fill="none" stroke-linecap="round" />
    </svg>
  `;
}
document.querySelectorAll('.top-balloon').forEach(el => {
  el.innerHTML = makeBalloonSvg(el.dataset.color, 78);
});

function animateNumber(el, target, decimals = 0, suffix = '') {
  const start = performance.now();
  const duration = 1200;

  function tick(now) {
    const progress = Math.min(1, (now - start) / duration);
    const eased = 1 - Math.pow(1 - progress, 3);
    const val = target * eased;

    if (decimals > 0) {
      el.textContent = val.toFixed(decimals) + suffix;
    } else {
      el.textContent = Math.round(val).toLocaleString('en-US') + suffix;
    }

    if (progress < 1) {
      requestAnimationFrame(tick);
    }
  }

  requestAnimationFrame(tick);
}

function launchBalloons() {
  for (let i = 0; i < 28; i++) {
    const div = document.createElement('div');
    div.className = 'fly';
    div.innerHTML = makeBalloonSvg(colors[i % colors.length], 34 + Math.random() * 34);
    div.style.left = (Math.random() * 92) + 'vw';
    div.style.setProperty('--dx', (Math.random() * 120 - 60) + 'px');
    div.style.animationDuration = (3 + Math.random() * 2.5) + 's';
    div.style.animationDelay = Math.random() + 's';
    div.addEventListener('animationend', () => div.remove());
    document.body.appendChild(div);
  }
}
function getDailyCO2(age) {
  if (age <= 1) return 200;
  if (age <= 10) return 450;
  if (age <= 18) return 825;
  if (age <= 60) return 1000;
  return 775;
}

function getAgeMessage(age) {
  if (age <= 5) return "A tiny one! Even your little balloons are super cute.";
  if (age <= 12) return "Don't run around too much, or the house will fill up with balloons!";
  if (age <= 19) return "With all that teen energy, you could decorate a whole party.";
  if (age < 60) return "With your daily CO2, you could start a balloon factory.";
  return "Still young at heart! Your breath can still fill plenty of balloons.";
}

 function calculate() {
  const rawAge = ageInput.value;
  const rawGuess = guessInput.value;

  if (rawAge === '' || Number(rawAge) < 0 || Number(rawAge) > 120) {
    errEl.textContent = "Please enter an age from 0 to 120.";
    return;
  }

  if (rawGuess === '' || Number(rawGuess) < 0) {
    errEl.textContent = "Take a guess first. It's fine to be wrong.";
    return;
  }

  errEl.textContent = '';

  const age = Math.floor(Number(rawAge));
  const guess = Math.round(Number(rawGuess));
  const dayCO2 = getDailyCO2(age);
  const yearCO2 = dayCO2 * 365;

  document.getElementById('age-msg').textContent = getAgeMessage(age);
  animateNumber(document.getElementById('co2-day'), dayCO2, 0, ' g');
  document.getElementById('co2-day-kg').textContent = `(${dayCO2 / 1000} kg)`;
  animateNumber(document.getElementById('co2-year'), yearCO2 / 1000, 1, ' kg');

  const sizes = [
    { name: 'Small balloons (9")', color: '#35c78a', width: 36, grams: 12 },
    { name: 'Normal balloons (11-12")', color: '#2f9bff', width: 48, grams: 22.5 },
    { name: 'Big balloons (16")', color: '#8b6cff', width: 62, grams: 64 }
  ];

  const cardsContainer = document.getElementById('balloon-cards');
  cardsContainer.innerHTML = '';

  sizes.forEach((item, idx) => {
    const perDay = Math.floor(dayCO2 / item.grams);
    const perYear = Math.floor(yearCO2 / item.grams);

    const card = document.createElement('div');
    card.className = 'glass pop';
    card.style.animationDelay = (idx * 0.1) + 's';
    card.innerHTML = `
      ${makeBalloonSvg(item.color, item.width)}
      <h3 style="margin-top: 8px; font-weight: 600;">${item.name}</h3>
      <div style="margin-top: 6px;"><span class="num" id="b-day-${idx}">0</span>per day</div>
      <div style="margin-top: 8px;"><span class="num" id="b-year-${idx}">0</span>per year</div>
    `;
    cardsContainer.appendChild(card);

    animateNumber(document.getElementById(`b-day-${idx}`), perDay);
    animateNumber(document.getElementById(`b-year-${idx}`), perYear);
  });

  const actualNormal = Math.floor(dayCO2 / 22.5);
  let verdict = "Oops, a bit too high! Love the confidence.";
  if (Math.abs(guess - actualNormal) <= actualNormal * 0.2) {
    verdict = "Wow, almost spot on! Are you a balloon scientist?";
  } else if (guess < actualNormal) {
    verdict = "Way more than you thought! Super lungs.";
  }

  document.getElementById('compare-msg').textContent =
    `Your guess: ${guess.toLocaleString('en-US')} | Actual (normal balloons):
     ${actualNormal.toLocaleString('en-US')} — ${verdict}`;

  document.getElementById('work-out').textContent =
    `Your numbers: ${dayCO2} g x 365 = ${yearCO2.toLocaleString('en-US')} g per year. 
    ${dayCO2} / 22.5 = ${actualNormal} normal balloons per day.`;

  startScreen.classList.add('hidden');
  resultScreen.classList.remove('hidden');
  window.scrollTo({ top: 0, behavior: 'smooth' });
  launchBalloons();
}
document.getElementById('calc-btn').addEventListener('click', calculate);
ageInput.addEventListener('keydown', e => { if (e.key === 'Enter') calculate(); });
guessInput.addEventListener('keydown', e => { if (e.key === 'Enter') calculate(); });

document.getElementById('again-btn').addEventListener('click', () => {
  resultScreen.classList.add('hidden');
  startScreen.classList.remove('hidden');
  ageInput.value = '';
  guessInput.value = '';
  document.getElementById('work-out').textContent = '';
  ageInput.focus();
});
