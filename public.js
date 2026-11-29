/* Eco-Guide scripts
   1. Center Finder   2. Eco-Points   3. Events   4. Quiz
   5. Pickup Request  6. Report a Problem */

/* ---------- helpers ---------- */

const $ = id => document.getElementById(id);

// Save and load data in the browser
function load(key) {
  try { return JSON.parse(localStorage.getItem(key)) || null; } catch (e) { return null; }
}
function save(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) {}
}

// Make user text safe before putting it in HTML
function esc(text) {
  const d = document.createElement('div');
  d.textContent = text;
  return d.innerHTML;
}

// Show or clear an error message under a field
function setError(id, message) {
  $(id).textContent = message || '';
  return !message;
}


/* =====================================================================
   1. CENTER FINDER
   ===================================================================== */

const CENTERS = [
  {
    id: 'mrf', name: 'Municipal Corporation MRF Plant, Hadiabad', type: 'Material Recovery Facility',
    area: 'Phagwara', address: 'Hadiabad, Phagwara, Punjab',
    materials: ['Segregated dry waste'], tags: ['dry'], phone: '',
    note: 'Run by the Phagwara Municipal Corporation. Ask them before bringing waste.',
    source: 'The Tribune', url: 'https://www.tribuneindia.com/news/jalandhar/mc-commissioner-launches-cleanliness-drive-in-phagwara-631360',
    lat: 31.2290, lng: 75.7560
  },
  {
    id: 'bk', name: 'B.K Trading Company', type: 'Scrap dealer',
    area: 'Phagwara', address: 'Sarai Road, Phagwara Sharki, Phagwara, Punjab 144401',
    materials: ['Battery scrap'], tags: ['battery', 'scrap'], phone: '',
    note: 'Other scrap types are not confirmed.',
    source: 'Justdial', url: 'https://www.justdial.com/Phagwara/Scrap-Dealers/nct-10423452',
    lat: 31.2215, lng: 75.7725
  },
  {
    id: 'scrapcare', name: 'Scrap Care India', type: 'Doorstep pickup service',
    area: 'Phagwara', address: 'Phagwara (service area, no fixed address)',
    materials: ['E-waste', 'Paper', 'Household scrap'], tags: ['ewaste', 'scrap'],
    phone: '+91 93114 98997', email: 'info@scrapcareindia.com',
    note: 'Collects from homes. It is a pickup service, not a drop-off point.',
    source: 'Scrap Care India', url: 'https://www.scrapcareindia.com/scrap-dealer-phagwara.php',
    lat: null, lng: null
  },
  {
    id: 'kj', name: 'K.J Recyclers', type: 'E-waste recycler',
    area: 'Jalandhar', address: 'C 38, S Canal St, Sanjay Gandhi Nagar, Dada Colony, Jalandhar, Punjab',
    materials: ['E-waste'], tags: ['ewaste'],
    phone: '0181 229 0056', email: 'info@kjrecyclers.com', website: 'https://www.kjrecyclers.com/',
    note: 'About 20 km from Phagwara.',
    source: 'Earth5R directory', url: 'https://earth5r.org/punjab-sustainability-environmental-services-directory/',
    lat: 31.3260, lng: 75.5762
  },
  {
    id: 'cosmos', name: 'Cosmos Recycling', type: 'Recycling center',
    area: 'Ludhiana', address: '4 5, 727/3A, New Punjab Mata Nagar Rd, Panjab Mata Nagar, Ludhiana, Punjab 141001',
    materials: ['Call to confirm'], tags: [],
    phone: '098888 00966', email: 'info@cosmosrecycling.com', website: 'https://cosmosrecycling.com/',
    note: 'Roughly 45 km from Phagwara.',
    source: 'Earth5R directory', url: 'https://earth5r.org/punjab-sustainability-environmental-services-directory/',
    lat: 30.9010, lng: 75.8573
  },
  {
    id: 'greenbird', name: 'Green Bird Recycling', type: 'Recycling center',
    area: 'Ludhiana', address: '1st floor, Balaji Complex, RK Rd, Cheema Chowk, Transport Nagar, Industrial Area-A, Ludhiana, Punjab 141003',
    materials: ['Call to confirm'], tags: [],
    phone: '084698 10000', email: 'info@greenbirdrecycling.in', website: 'https://greenbirdrecycling.in/',
    note: 'Roughly 45 km from Phagwara.',
    source: 'Earth5R directory', url: 'https://earth5r.org/punjab-sustainability-environmental-services-directory/',
    lat: 30.9100, lng: 75.8900
  }
];

const CHIPS = [
  { key: 'all', label: 'All' },
  { key: 'dry', label: 'Dry waste' },
  { key: 'ewaste', label: 'E-waste' },
  { key: 'battery', label: 'Batteries' },
  { key: 'scrap', label: 'Scrap & paper' }
];

let map = null;
let markers = {};
let activeChip = 'all';

function mapsLink(c) {
  return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(c.address);
}

function directionsLink(c) {
  return 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(c.address);
}

// Does this center match the search box, area and chip?
function matches(c) {
  const area = $('ft-area').value;
  const text = $('ft-search').value.trim().toLowerCase();
  const words = (c.name + ' ' + c.type + ' ' + c.area + ' ' + c.address + ' ' + c.materials.join(' ')).toLowerCase();

  if (area !== 'all' && c.area !== area) return false;
  if (activeChip !== 'all' && !c.tags.includes(activeChip)) return false;
  return words.includes(text);
}

function setupMap() {
  if (typeof L === 'undefined') {
    $('ft-map').style.display = 'none';
    $('ft-map-fallback').style.display = 'block';
    return;
  }

  map = L.map('ft-map').setView([31.2240, 75.7739], 11);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 18,
    attribution: '&copy; OpenStreetMap contributors'
  }).addTo(map);

  CENTERS.filter(c => c.lat).forEach(c => {
    const icon = L.divIcon({ className: '', html: '<div class="ft-pin">♻️</div>', iconSize: [32, 32], iconAnchor: [16, 16], popupAnchor: [0, -14] });
    const popup = `<b>${c.name}</b><p>${c.address}</p><a class="ft-btn small" href="${mapsLink(c)}" target="_blank">Open in Google Maps</a>`;
    markers[c.id] = L.marker([c.lat, c.lng], { icon }).bindPopup(popup);
  });
}

function showFinder() {
  const shown = CENTERS.filter(matches);

  // List of cards
  $('ft-list').innerHTML = shown.length ? shown.map(c => `
    <div class="ft-center" data-id="${c.id}">
      <h4>${c.name}</h4>
      <span class="ft-pill">${c.type}</span><span class="ft-pill ok">${c.area}</span>
      <div class="row"><b>Address:</b> ${c.address}</div>
      <div class="row"><b>Accepts:</b> ${c.materials.join(', ')}</div>
      <div class="row"><b>Phone:</b> ${c.phone ? `<a href="tel:${c.phone.replace(/[^+\d]/g, '')}">${c.phone}</a>` : 'Not available'}</div>
      ${c.email ? `<div class="row"><b>Email:</b> <a href="mailto:${c.email}">${c.email}</a></div>` : ''}
      ${c.website ? `<div class="row"><b>Website:</b> <a href="${c.website}" target="_blank">${c.website.replace(/^https?:\/\//, '')}</a></div>` : ''}
      <div class="row"><b>Source:</b> <a href="${c.url}" target="_blank">${c.source}</a></div>
      <p class="ft-muted">${c.note}</p>
      <div class="actions">
        <a class="ft-btn small" href="${mapsLink(c)}" target="_blank">Open in Google Maps</a>
        <a class="ft-btn small ghost" href="${directionsLink(c)}" target="_blank">Get directions</a>
      </div>
    </div>`).join('') : '<div class="ft-empty">No facilities match your search.</div>';

  // Map pins
  if (!map) return;
  const points = [];
  Object.keys(markers).forEach(id => {
    if (shown.some(c => c.id === id)) {
      markers[id].addTo(map);
      points.push(markers[id].getLatLng());
    } else {
      map.removeLayer(markers[id]);
    }
  });
  if (points.length) map.fitBounds(L.latLngBounds(points).pad(0.3), { maxZoom: 13 });
}

function setupFinder() {
  // Filter chips
  $('ft-chips').innerHTML = CHIPS.map(c =>
    `<button type="button" class="ft-chip ${c.key === 'all' ? 'active' : ''}" data-key="${c.key}">${c.label}</button>`).join('');

  $('ft-chips').addEventListener('click', e => {
    if (!e.target.dataset.key) return;
    activeChip = e.target.dataset.key;
    document.querySelectorAll('.ft-chip').forEach(b => b.classList.toggle('active', b === e.target));
    showFinder();
  });

  // Clicking a card shows its pin on the map
  $('ft-list').addEventListener('click', e => {
    const card = e.target.closest('.ft-center');
    if (!card || e.target.closest('a')) return;
    document.querySelectorAll('.ft-center').forEach(c => c.classList.toggle('focus', c === card));
    const marker = markers[card.dataset.id];
    if (map && marker) {
      map.setView(marker.getLatLng(), 13);
      marker.openPopup();
    }
  });

  $('ft-search').addEventListener('input', showFinder);
  $('ft-area').addEventListener('change', showFinder);

  setupMap();
  showFinder();
}


/* =====================================================================
   2. ECO-POINTS & REWARDS
   ===================================================================== */

const GOAL = 100;

const CHALLENGES = [
  { id: 'c1', text: 'Rinse and recycle 5 plastic bottles', pts: 20, type: 'plastic' },
  { id: 'c2', text: 'Use a refillable bottle for a whole day', pts: 10, type: 'plastic' },
  { id: 'c3', text: 'Carry a cloth bag instead of plastic bags', pts: 15, type: 'plastic' },
  { id: 'c4', text: 'Separate wet and dry waste at home', pts: 15, type: 'sort' },
  { id: 'c5', text: 'Hand old newspapers and cardboard to a recycler', pts: 15, type: 'paper' },
  { id: 'c6', text: 'Take used batteries to a proper collection point', pts: 30, type: 'ewaste' },
  { id: 'c7', text: 'Give old electronics to an authorised e-waste recycler', pts: 40, type: 'ewaste' }
];

const BADGES = [
  { icon: '🌱', name: 'First Step', desc: 'Finish 1 challenge', earned: s => s.count >= 1 },
  { icon: '🧴', name: 'Plastic Saver', desc: 'Finish 2 plastic challenges', earned: s => s.plastic >= 2 },
  { icon: '🔋', name: 'E-Waste Hero', desc: 'Finish an e-waste challenge', earned: s => s.ewaste >= 1 },
  { icon: '🏆', name: 'Eco Champion', desc: 'Reach the weekly goal', earned: s => s.points >= GOAL }
];

const BOARD = [
  { name: 'Simran K.', pts: 120 },
  { name: 'Harpreet S.', pts: 95 },
  { name: 'Aman V.', pts: 80 },
  { name: 'Kiran B.', pts: 55 },
  { name: 'Jaspreet M.', pts: 35 }
];

let done = {};

function showEco() {
  // Count points and finished challenges
  const s = { points: 0, count: 0, plastic: 0, ewaste: 0 };
  CHALLENGES.forEach(c => {
    if (!done[c.id]) return;
    s.points += c.pts;
    s.count++;
    if (c.type === 'plastic') s.plastic++;
    if (c.type === 'ewaste') s.ewaste++;
  });

  // Points and progress bar
  $('ft-points').textContent = s.points;
  $('ft-bar-fill').style.width = Math.min(100, s.points / GOAL * 100) + '%';
  $('ft-goal-text').textContent = Math.min(s.points, GOAL) + ' / ' + GOAL + (s.points >= GOAL ? ' 🎉' : '');

  // Badges
  $('ft-badges').innerHTML = BADGES.map(b => {
    const on = b.earned(s);
    return `<div class="ft-badge ${on ? 'earned' : ''}">
      <span class="ic">${b.icon}</span><span class="nm">${b.name}</span><span class="ds">${on ? 'Earned!' : b.desc}</span>
    </div>`;
  }).join('');

  // Challenges
  $('ft-challenges').innerHTML = CHALLENGES.map(c => `
    <div class="ft-challenge ${done[c.id] ? 'done' : ''}">
      <div>${c.text} <b>+${c.pts}</b></div>
      <button class="ft-btn small" data-id="${c.id}" ${done[c.id] ? 'disabled' : ''}>${done[c.id] ? 'Done ✓' : 'Complete'}</button>
    </div>`).join('');

  // Leaderboard (you are added and sorted with the others)
  const rows = BOARD.concat({ name: 'You', pts: s.points, me: true });
  rows.sort((a, b) => b.pts - a.pts || (a.me ? 1 : -1));
  $('ft-board').innerHTML = rows.map((r, i) =>
    `<li class="${r.me ? 'me' : ''}"><span>${i + 1}. ${r.name}</span><span>${r.pts} pts</span></li>`).join('');
}

function setupEco() {
  done = load('ecoDone') || {};

  $('ft-challenges').addEventListener('click', e => {
    if (!e.target.dataset.id) return;
    done[e.target.dataset.id] = true;
    save('ecoDone', done);
    showEco();
  });

  $('ft-points-reset').addEventListener('click', () => {
    done = {};
    save('ecoDone', done);
    showEco();
  });

  showEco();
}


/* =====================================================================
   3. COMMUNITY EVENTS (dates are always counted from today)
   ===================================================================== */

const EVENTS = [
  { id: 'e1', icon: '🌳', title: 'Park Clean-Up Drive', kind: 'Clean-up drive', days: 6, time: '8:00 AM', place: 'A local park, Phagwara', joined: 18 },
  { id: 'e2', icon: '🔌', title: 'E-Waste Collection Day', kind: 'E-waste campaign', days: 12, time: '10:00 AM', place: 'Community hall, Phagwara', joined: 24 },
  { id: 'e3', icon: '🎓', title: 'Inter-College Recycling Challenge', kind: 'College competition', days: 19, time: '11:00 AM', place: 'College campus, Phagwara', joined: 41 },
  { id: 'e4', icon: '📣', title: 'Zero-Waste Awareness Walk', kind: 'Awareness event', days: 26, time: '9:00 AM', place: 'City centre, Phagwara', joined: 33 }
];

let joined = {};

function eventDate(daysFromNow) {
  const d = new Date();
  d.setDate(d.getDate() + daysFromNow);
  return d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
}

function showEvents() {
  $('ft-events').innerHTML = EVENTS.map(e => `
    <div class="ft-event">
      <div><span class="ft-pill">${e.kind}</span></div>
      <h4>${e.icon} ${e.title}</h4>
      <div class="meta">📅 ${eventDate(e.days)}, ${e.time}</div>
      <div class="meta">📍 ${e.place}</div>
      <div class="btnrow">
        <span class="ft-muted">${e.joined + (joined[e.id] ? 1 : 0)} joined</span>
        <button class="ft-btn small" data-id="${e.id}">${joined[e.id] ? 'Joined ✓' : 'Join Event'}</button>
      </div>
    </div>`).join('');
}

function setupEvents() {
  joined = load('ecoEvents') || {};

  $('ft-events').addEventListener('click', e => {
    const id = e.target.dataset.id;
    if (!id) return;
    joined[id] = !joined[id];
    save('ecoEvents', joined);
    showEvents();
  });

  showEvents();
}


/* =====================================================================
   4. RECYCLING QUIZ
   ===================================================================== */

const QUIZ = [
  { q: 'Where should used batteries go?', options: ['In the dry-waste bin', 'To a battery or e-waste collection point', 'In the wet-waste bin', 'Down the drain'], answer: 1,
    why: 'Batteries contain metals and chemicals that can leak.' },
  { q: 'Which of these is wet (biodegradable) waste?', options: ['Vegetable peels', 'Plastic wrapper', 'Glass bottle', 'Old phone charger'], answer: 0,
    why: 'Kitchen scraps like vegetable peels can be composted.' },
  { q: 'What should you do with a plastic bottle before recycling it?', options: ['Fill it with food waste', 'Crush it with other trash', 'Empty and rinse it', 'Burn it'], answer: 2,
    why: 'A quick rinse keeps other recyclables clean. Burning plastic releases toxic smoke.' },
  { q: 'Which of these counts as e-waste?', options: ['A banana peel', 'A broken mobile phone', 'A glass jar', 'A newspaper'], answer: 1,
    why: 'Phones, chargers and other electronics need an authorised recycler.' },
  { q: 'In "Reduce, Reuse, Recycle", which step comes first?', options: ['Recycle', 'Reuse', 'Reduce', 'Dispose'], answer: 2,
    why: 'Making less waste in the first place is the best option.' }
];

let questionNo = 0;
let score = 0;

function showQuiz() {
  const box = $('ft-quiz');

  // Finished
  if (questionNo >= QUIZ.length) {
    const message = score === QUIZ.length ? 'Perfect score. You are a true Eco Champion!'
      : score >= 3 ? 'Nice work! A little more practice and you will ace it.'
      : 'Good start. Read the tips and try again.';
    box.innerHTML = `
      <h2>Quiz complete! 🎉</h2>
      <div class="ft-big">${score} / ${QUIZ.length}</div>
      <p style="margin:12px 0">${message}</p>
      <button class="ft-btn" id="quiz-again">Try again</button>`;
    $('quiz-again').onclick = () => { questionNo = 0; score = 0; showQuiz(); };
    return;
  }

  // One question
  const item = QUIZ[questionNo];
  box.innerHTML = `
    <div class="ft-qmeta"><span>Question ${questionNo + 1} of ${QUIZ.length}</span><span>Score: ${score}</span></div>
    <h2>${item.q}</h2>
    <div class="ft-quiz-opts">
      ${item.options.map((o, i) => `<button class="ft-opt" data-i="${i}">${o}</button>`).join('')}
    </div>
    <div class="ft-feedback" id="quiz-feedback"></div>
    <button class="ft-btn" id="quiz-next" style="display:none">${questionNo === QUIZ.length - 1 ? 'See my score' : 'Next question'}</button>`;

  const buttons = box.querySelectorAll('.ft-opt');
  buttons.forEach(btn => {
    btn.onclick = () => {
      const picked = Number(btn.dataset.i);
      buttons.forEach(b => b.disabled = true);
      buttons[item.answer].classList.add('correct');

      if (picked === item.answer) {
        score++;
        $('quiz-feedback').textContent = '✅ Correct! ' + item.why;
      } else {
        btn.classList.add('wrong');
        $('quiz-feedback').textContent = '❌ Not quite. ' + item.why;
      }
      $('quiz-next').style.display = 'inline-block';
    };
  });

  $('quiz-next').onclick = () => { questionNo++; showQuiz(); };
}


/* =====================================================================
   5. PICKUP REQUEST
   ===================================================================== */

function showPickups() {
  const list = load('ecoPickups') || [];

  $('pk-list').innerHTML = list.length ? list.map((p, i) => `
    <li>
      <div>
        <b>${p.id} · ${esc(p.material)}</b> <span class="ft-pill ok">Pending</span><br>
        ${esc(p.qty)} · ${esc(p.date)}, ${esc(p.time)}<br>
        ${esc(p.name)} (${esc(p.phone)}) · ${esc(p.address)}
        ${p.notes ? '<br>Note: ' + esc(p.notes) : ''}
      </div>
      <button class="ft-btn ghost small" data-i="${i}">Cancel</button>
    </li>`).reverse().join('') : '<li>No pickup requests yet.</li>';
}

function setupPickup() {
  // Earliest date you can choose is today
  const today = new Date();
  today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
  $('pk-date').min = today.toISOString().slice(0, 10);

  $('pk-form').addEventListener('submit', e => {
    e.preventDefault();

    const name = $('pk-name').value.trim();
    const phone = $('pk-phone').value.trim();
    const address = $('pk-address').value.trim();
    const material = $('pk-material').value;
    const qty = $('pk-qty').value;
    const date = $('pk-date').value;
    const time = $('pk-time').value;

    // Check every field (all checks run so every error shows)
    const ok = [
      setError('pk-err-name', name ? '' : 'Please enter your name.'),
      setError('pk-err-phone', /^[6-9]\d{9}$/.test(phone) ? '' : 'Enter a valid 10-digit mobile number.'),
      setError('pk-err-address', address.length >= 8 ? '' : 'Please enter the full pickup address.'),
      setError('pk-err-material', material ? '' : 'Please select the waste type.'),
      setError('pk-err-qty', qty ? '' : 'Please select the quantity.'),
      setError('pk-err-date', date && date >= $('pk-date').min ? '' : 'Please choose today or a later date.'),
      setError('pk-err-time', time ? '' : 'Please select a time.')
    ].every(Boolean);

    if (!ok) { $('pk-status').textContent = ''; return; }

    const list = load('ecoPickups') || [];
    const id = 'PK' + String(Date.now()).slice(-5);
    list.push({ id, name, phone, address, material, qty, date, time, notes: $('pk-notes').value.trim() });
    save('ecoPickups', list);

    e.target.reset();
    $('pk-status').textContent = '✅ Pickup requested. Your request ID is ' + id + '.';
    showPickups();
  });

  // Cancel a request
  $('pk-list').addEventListener('click', e => {
    if (e.target.dataset.i === undefined) return;
    const list = load('ecoPickups') || [];
    list.splice(Number(e.target.dataset.i), 1);
    save('ecoPickups', list);
    showPickups();
  });

  showPickups();
}


/* =====================================================================
   6. REPORT A WASTE PROBLEM
   ===================================================================== */

function showReports() {
  const list = load('ecoReports') || [];

  $('rp-list').innerHTML = list.length ? list.map(r => `
    <li><div>
      <b>${esc(r.type)}</b> · ${esc(r.location)} (${r.date})<br>
      ${esc(r.desc)}${r.photo ? ' 📷 ' + esc(r.photo) : ''}
    </div></li>`).reverse().join('') : '<li>No reports yet.</li>';
}

function setupReport() {
  $('rp-form').addEventListener('submit', e => {
    e.preventDefault();

    const location = $('rp-location').value.trim();
    const type = $('rp-type').value;
    const desc = $('rp-desc').value.trim();
    const photo = $('rp-photo').files[0];

    const ok = [
      setError('rp-err-location', location ? '' : 'Please enter the location.'),
      setError('rp-err-type', type ? '' : 'Please select a problem type.'),
      setError('rp-err-desc', desc.length >= 10 ? '' : 'Please add a short description (at least 10 characters).')
    ].every(Boolean);

    if (!ok) { $('rp-status').textContent = ''; return; }

    const list = load('ecoReports') || [];
    list.push({
      location, type, desc,
      photo: photo ? photo.name : '',
      date: new Date().toLocaleDateString('en-IN')
    });
    save('ecoReports', list.slice(-10));

    e.target.reset();
    $('rp-status').textContent = '✅ Thank you! Your report has been submitted.';
    showReports();
  });

  showReports();
}

/* =====================================================================
   7. GAME
   ===================================================================== */

   /* WASTE ITEMS AND RECYCLING GUIDANCE */

const wasteItems = [

    {
        name: "Newspaper",
        emoji: "📰",
        type: "paper",
        hint: "Newspapers are made from paper fibres.",
        guide: "Put clean, dry newspapers in the paper recycling bin."
    },

    {
        name: "Cardboard Box",
        emoji: "📦",
        type: "paper",
        hint: "Cardboard is a paper-based material.",
        guide: "Flatten clean cardboard boxes before recycling."
    },

    {
        name: "Office Paper",
        emoji: "📃",
        type: "paper",
        hint: "Clean writing and printing paper can be recycled.",
        guide: "Keep paper dry and free from food contamination."
    },

    {
        name: "Plastic Bottle",
        emoji: "🧴",
        type: "plastic",
        hint: "This bottle is made from plastic.",
        guide: "Empty and rinse the bottle. Follow local rules for caps and labels."
    },

    {
        name: "Plastic Container",
        emoji: "🥡",
        type: "plastic",
        hint: "This food container is made of plastic.",
        guide: "Empty and clean recyclable plastic containers before sorting."
    },

    {
        name: "Plastic Cup",
        emoji: "🥤",
        type: "plastic",
        hint: "This disposable cup is a plastic item.",
        guide: "Check local recycling rules because not every plastic cup is accepted."
    },

    {
        name: "Glass Bottle",
        emoji: "🍾",
        type: "glass",
        hint: "Glass bottles belong in glass recycling where accepted.",
        guide: "Empty the bottle and place it in the glass recycling stream."
    },

    {
        name: "Glass Jar",
        emoji: "🫙",
        type: "glass",
        hint: "Glass jars can often be recycled.",
        guide: "Empty and rinse the jar. Check local rules for lids."
    },

    {
        name: "Glass Container",
        emoji: "🥛",
        type: "glass",
        hint: "This container is made of glass.",
        guide: "Use the glass recycling stream if your local facility accepts it."
    },

    {
        name: "Aluminium Can",
        emoji: "🥫",
        type: "metal",
        hint: "Aluminium is a recyclable metal.",
        guide: "Empty and rinse the can before recycling."
    },

    {
        name: "Metal Tin",
        emoji: "🛢️",
        type: "metal",
        hint: "Metal tins can be recycled.",
        guide: "Remove leftover food and follow local metal recycling rules."
    },

    {
        name: "Steel Can",
        emoji: "🥫",
        type: "metal",
        hint: "Steel is a type of metal.",
        guide: "Empty and rinse the can before placing it in metal recycling."
    },

    {
        name: "Banana Peel",
        emoji: "🍌",
        type: "organic",
        hint: "Fruit peels are biodegradable organic waste.",
        guide: "Place fruit peels in an approved compost or wet-waste bin."
    },

    {
        name: "Vegetable Scraps",
        emoji: "🥕",
        type: "organic",
        hint: "Vegetable leftovers can decompose naturally.",
        guide: "Collect vegetable scraps for composting or approved organic-waste collection."
    },

    {
        name: "Dry Leaves",
        emoji: "🍂",
        type: "organic",
        hint: "Leaves are natural biodegradable material.",
        guide: "Use dry leaves for composting or garden-waste collection."
    }

];

/* GAME VARIABLES */

let items = [];
let currentIndex = 0;
let gameScore = 0;
let mistakes = 0;
let mistakeList = [];

const wasteItem = document.getElementById("wasteItem");

const bins = document.querySelectorAll(".bin");

/* SHUFFLE ITEMS */

function shuffle(array) {

    return [...array].sort(() => Math.random() - 0.5);

}

/* START GAME */

function startGame() {

    items = shuffle(wasteItems);

    currentIndex = 0;
    score = 0;
    mistakes = 0;
    mistakeList = [];

    document.getElementById("result").style.display = "none";

    wasteItem.style.display = "block";

    updateScore();

    showItem();

}

/* SHOW CURRENT ITEM */

function showItem() {

    if (currentIndex >= items.length) {

        endGame();

        return;

    }

    const item = items[currentIndex];

    document.getElementById("itemName").textContent = item.name;

    document.getElementById("itemEmoji").textContent = item.emoji;

    document.getElementById("remaining").textContent =
        items.length - currentIndex;

    document.getElementById("feedback").innerHTML =
        "👆 Drag <strong>" + item.name +
        "</strong> into the correct bin.";

    document.getElementById("progress").style.width =
        (currentIndex / items.length * 100) + "%";

}

/* UPDATE SCORE */

function updateScore() {

    document.getElementById("score").textContent = score;

    document.getElementById("mistakes").textContent = mistakes;

}

/* SHOW HINT */

function showHint() {

    if (currentIndex >= items.length) return;

    const item = items[currentIndex];

    document.getElementById("feedback").innerHTML =
        "💡 <strong>Hint:</strong> " + item.hint;

}

/* CHECK ANSWER */

function checkAnswer(category) {

    if (currentIndex >= items.length) return;

    const item = items[currentIndex];

    if (category === item.type) {

        score += 10;

        document.getElementById("feedback").innerHTML =
            '<span class="correct">✅ Correct! +10 points</span><br>' +
            item.guide;

    } else {

        mistakes++;

        mistakeList.push({
            name: item.name,
            selected: category,
            correct: item.type,
            guide: item.guide
        });

        document.getElementById("feedback").innerHTML =
            '<span class="wrong">❌ Incorrect placement!</span><br>' +
            "Correct bin: <strong>" + item.type.toUpperCase() +
            "</strong><br>" + item.guide;

    }

    updateScore();

    currentIndex++;

    document.getElementById("remaining").textContent =
        items.length - currentIndex;

    document.getElementById("progress").style.width =
        (currentIndex / items.length * 100) + "%";

    wasteItem.style.opacity = "0";

    setTimeout(() => {

        wasteItem.style.opacity = "1";

        showItem();

    }, 1300);

}

/* DESKTOP DRAG AND DROP */

wasteItem.addEventListener("dragstart", function(event) {

    event.dataTransfer.setData("text/plain", "waste");

});

bins.forEach(bin => {

    bin.addEventListener("dragover", function(event) {

        event.preventDefault();

        bin.classList.add("drag-over");

    });

    bin.addEventListener("dragleave", function() {

        bin.classList.remove("drag-over");

    });

    bin.addEventListener("drop", function(event) {

        event.preventDefault();

        bin.classList.remove("drag-over");

        checkAnswer(bin.dataset.type);

    });

    /* MOBILE CLICK SUPPORT */

    bin.addEventListener("click", function() {

        checkAnswer(bin.dataset.type);

    });

});

/* TOUCH AND MOUSE POINTER DRAG */

let dragging = false;
let pointerStartX = 0;
let pointerStartY = 0;

wasteItem.addEventListener("pointerdown", function(event) {

    if (event.pointerType === "mouse") return;

    dragging = true;

    pointerStartX = event.clientX;
    pointerStartY = event.clientY;

    wasteItem.setPointerCapture(event.pointerId);

});

wasteItem.addEventListener("pointerup", function(event) {

    if (!dragging) return;

    dragging = false;

    const target = document.elementFromPoint(
        event.clientX,
        event.clientY
    );

    const bin = target ? target.closest(".bin") : null;

    if (bin) {

        checkAnswer(bin.dataset.type);

    } else {

        document.getElementById("feedback").innerHTML =
            "👇 Drop the item inside one of the recycling bins.";

    }

});

/* END GAME */

function endGame() {

    wasteItem.style.display = "none";

    document.getElementById("progress").style.width = "100%";

    document.getElementById("remaining").textContent = "0";

    document.getElementById("result").style.display = "block";

    document.getElementById("finalScore").textContent =
        score + " / " + (items.length * 10);

    let percentage = (score / (items.length * 10)) * 100;

    let message = "";

    if (percentage === 100) {

        message = "🏆 Perfect! You are a Recycling Champion!";

    } else if (percentage >= 70) {

        message = "🌟 Excellent work! You understand recycling well.";

    } else if (percentage >= 40) {

        message = "👍 Good effort! Keep learning and improving.";

    } else {

        message = "🌱 Keep practising! Every small step helps the planet.";

    }

    document.getElementById("resultMessage").textContent = message;

    let details = document.getElementById("mistakeDetails");

    if (mistakeList.length === 0) {

        details.innerHTML =
            "<p>🎉 No mistakes! You sorted every item correctly.</p>";

    } else {

        details.innerHTML = mistakeList.map((mistake, index) => {

            return `
                <p>
                <strong>${index + 1}. ${mistake.name}</strong><br>
                Your answer: ${mistake.selected.toUpperCase()}<br>
                Correct answer: ${mistake.correct.toUpperCase()}<br>
                💡 ${mistake.guide}
                </p><br>
            `;

        }).join("");

    }

}

/* RESTART */

function restartGame() {

    startGame();

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

}

/* INITIALIZE */

startGame();



/* ---------- start everything ---------- */

setupFinder();
setupEco();
setupEvents();
showQuiz();
setupPickup();
setupReport();
