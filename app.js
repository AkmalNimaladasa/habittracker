// -------------------- Tabs --------------------
const tabs = document.querySelectorAll('.bottom-nav button');
const tabSections = document.querySelectorAll('.tab');
tabs.forEach(tab => {
  tab.addEventListener('click', () => {
    tabSections.forEach(s => s.classList.remove('active'));
    document.getElementById(`${tab.dataset.tab}-tab`).classList.add('active');
    if(tab.dataset.tab === "habits") document.querySelector('header h1').innerText = "Start small, think big";
    else document.querySelector('header h1').innerText = tab.innerText;
  });
});

// -------------------- Dark Mode --------------------
const toggleTheme = document.getElementById('toggle-theme');
toggleTheme.addEventListener('click', () => {
  document.body.dataset.theme = document.body.dataset.theme === 'dark' ? '' : 'dark';
});

// -------------------- Habits --------------------
const habitsDiv = document.getElementById('habits');
const newHabitInput = document.getElementById('newHabit');
const addHabitBtn = document.getElementById('addHabitBtn');

const habitColors = ["#ff4d6d","#ff9a76","#ffcd3c","#6bf178","#4dc9ff","#d86bff"];
let habits = JSON.parse(localStorage.getItem('habits')) || [];

function renderHabits() {
  habitsDiv.innerHTML = '';
  habits.forEach((habit, index) => {
    if(!habit.color) habit.color = habitColors[index % habitColors.length];

    const completedPercent = Math.round((Object.keys(habit.history).length / 30) * 100);
    const div = document.createElement('div');
    div.className = 'habit';
    div.innerHTML = `
      <div class="habit-left">
        <span>${habit.name}</span>
        <div class="progress-wrapper">
          <div class="progress" style="width:${completedPercent}%; background:${habit.color};"></div>
        </div>
      </div>
      <div class="habit-right">
        <span>Streak: ${Object.keys(habit.history).length}</span>
        <button onclick="completeHabit(${index})">✔</button>
        <button onclick="deleteHabit(${index})">🗑</button>
      </div>
    `;
    habitsDiv.appendChild(div);
  });
  updateCalendar();
  updateStats();
}

function addHabit() {
  const name = newHabitInput.value.trim();
  if(!name) return;
  habits.push({ name, completed: 0, history: {}, color: habitColors[habits.length % habitColors.length] });
  saveHabits();
  newHabitInput.value = '';
  renderHabits();
}

function completeHabit(index) {
  const today = new Date().toISOString().slice(0,10);
  habits[index].completed++;
  habits[index].history[today] = true;
  saveHabits();
  playCelebration();
  animateHabitCompletion(index);
  renderHabits();
}

function deleteHabit(index) {
  habits.splice(index,1);
  saveHabits();
  renderHabits();
}

function saveHabits() {
  localStorage.setItem('habits', JSON.stringify(habits));
}

addHabitBtn.addEventListener('click', addHabit);
renderHabits();

// -------------------- Celebration --------------------
function playCelebration() {
  const audio = document.getElementById('celebrate-sound');
  audio.currentTime = 0;
  audio.play();
}

function animateHabitCompletion(index) {
  const card = habitsDiv.children[index];
  card.style.transform = "scale(1.05)";
  setTimeout(() => card.style.transform = "scale(1)", 150);
}

// -------------------- Stats --------------------
const statsDiv = document.getElementById('stats');
function updateStats() {
  statsDiv.innerHTML = '';
  const totalHabits = habits.length;
  const totalCompleted = habits.reduce((a,b)=>a+Object.keys(b.history).length,0);
  const streaks = habits.map(h => Object.keys(h.history).length);
  const maxStreak = streaks.length ? Math.max(...streaks) : 0;

  habits.forEach(habit=>{
    const percent = Math.round((Object.keys(habit.history).length / 30) * 100);
    const statCard = document.createElement('div');
    statCard.innerHTML = `
      <p>${habit.name} - Completion: ${percent}%</p>
      <div class="progress-wrapper">
        <div class="progress" style="width:${percent}%; background:${habit.color};"></div>
      </div>
    `;
    statsDiv.appendChild(statCard);
  });

  const summary = document.createElement('div');
  summary.innerHTML = `<p>Total Habits: ${totalHabits} | Total Completed: ${totalCompleted} | Longest Streak: ${maxStreak}</p>`;
  statsDiv.prepend(summary);
}

// -------------------- Vision --------------------
const visionText = document.getElementById('visionText');
const saveVision = document.getElementById('saveVision');
visionText.value = localStorage.getItem('vision') || '';
saveVision.addEventListener('click', () => {
  localStorage.setItem('vision', visionText.value);
  alert('Goals saved!');
});

// -------------------- Calendar --------------------
const calendarDiv = document.getElementById('calendar');
function updateCalendar() {
  calendarDiv.innerHTML = '';
  const today = new Date();
  const year = today.getFullYear();
  const month = today.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  for(let i=1; i<=daysInMonth; i++) {
    const day = document.createElement('div');
    day.className = 'calendar-day';
    const dateStr = new Date(year, month, i).toISOString().slice(0,10);

    // Multiple dots for habits completed today
    habits.forEach(h => {
      if(h.history[dateStr]) {
        const dot = document.createElement('span');
        dot.className = 'calendar-dot';
        dot.style.background = h.color;
        day.appendChild(dot);
      }
    });

    day.innerHTML = `<span>${i}</span>` + day.innerHTML;
    calendarDiv.appendChild(day);
  }
}
updateCalendar();

// -------------------- Service Worker --------------------
if('serviceWorker' in navigator) {
  navigator.serviceWorker.register('service-worker.js').then(()=>console.log('Service Worker registered'));
}
