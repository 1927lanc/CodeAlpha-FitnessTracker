// ═══════════════════════════════════════
// 1. STATE
// ═══════════════════════════════════════

let workouts = JSON.parse(localStorage.getItem('fittrack')) || [
  {
    id: Date.now() - 3000,
    name: 'Push-ups',
    category: 'Strength',
    sets: 3, reps: 15, duration: 20, weight: 0,
    notes: 'Warm up session',
    date: new Date().toLocaleDateString('en-IN')
  },
  {
    id: Date.now() - 2000,
    name: 'Running',
    category: 'Cardio',
    sets: 1, reps: 0, duration: 30, weight: 0,
    notes: '5km run',
    date: new Date().toLocaleDateString('en-IN')
  }
];


// ═══════════════════════════════════════
// 2. DOM REFERENCES
// ═══════════════════════════════════════

const exName     = document.getElementById('exName');
const exCategory = document.getElementById('exCategory');
const exSets     = document.getElementById('exSets');
const exReps     = document.getElementById('exReps');
const exDuration = document.getElementById('exDuration');
const exWeight   = document.getElementById('exWeight');
const exNotes    = document.getElementById('exNotes');
const logBtn     = document.getElementById('logBtn');
const filterCat  = document.getElementById('filterCat');
const workoutList = document.getElementById('workoutList');
const toastEl    = document.getElementById('toast');

const totalWorkoutsEl = document.getElementById('totalWorkouts');
const todayWorkoutsEl = document.getElementById('todayWorkouts');
const totalMinsEl     = document.getElementById('totalMins');


// ═══════════════════════════════════════
// 3. SAVE
// ═══════════════════════════════════════

function saveToStorage() {
  localStorage.setItem('fittrack', JSON.stringify(workouts));
}


// ═══════════════════════════════════════
// 4. RENDER
// ═══════════════════════════════════════

function render() {
  updateStats();

  const filter = filterCat.value;
  const filtered = filter === 'All'
    ? workouts
    : workouts.filter(w => w.category === filter);

  if (filtered.length === 0) {
    workoutList.innerHTML = '<p class="empty-msg">No workouts logged yet. Add one above!</p>';
    return;
  }

  // Show newest first
  const sorted = [...filtered].reverse();

  workoutList.innerHTML = sorted.map(w => `
    <div class="workout-item" data-id="${w.id}">
      <div class="workout-left">
        <div class="workout-name">${escapeHtml(w.name)}</div>
        <div class="workout-meta">
          <span class="badge badge-cat">${w.category}</span>
          ${w.sets  ? `<span class="badge badge-sets">${w.sets} sets × ${w.reps} reps</span>` : ''}
          ${w.duration ? `<span class="badge badge-time">${w.duration} mins</span>` : ''}
          ${w.weight ? `<span class="badge badge-sets">${w.weight} kg</span>` : ''}
          <span class="badge badge-date">${w.date}</span>
        </div>
        ${w.notes ? `<div class="workout-notes">${escapeHtml(w.notes)}</div>` : ''}
      </div>
      <button class="btn btn-delete" onclick="deleteWorkout(${w.id})">✕ Delete</button>
    </div>
  `).join('');
}

function updateStats() {
  const today = new Date().toLocaleDateString('en-IN');
  const todayCount = workouts.filter(w => w.date === today).length;
  const totalMins  = workouts.reduce((sum, w) => sum + (w.duration || 0), 0);

  totalWorkoutsEl.textContent = workouts.length;
  todayWorkoutsEl.textContent = todayCount;
  totalMinsEl.textContent     = totalMins;
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}


// ═══════════════════════════════════════
// 5. LOG WORKOUT
// ═══════════════════════════════════════

logBtn.addEventListener('click', function () {
  const name = exName.value.trim();

  if (!name) {
    showToast('⚠ Please enter an exercise name.');
    exName.focus();
    return;
  }

  const workout = {
    id:       Date.now(),
    name:     name,
    category: exCategory.value,
    sets:     parseInt(exSets.value)     || 0,
    reps:     parseInt(exReps.value)     || 0,
    duration: parseInt(exDuration.value) || 0,
    weight:   parseFloat(exWeight.value) || 0,
    notes:    exNotes.value.trim(),
    date:     new Date().toLocaleDateString('en-IN')
  };

  workouts.push(workout);
  saveToStorage();
  render();
  clearForm();
  showToast('✓ Workout logged!');
});


// ═══════════════════════════════════════
// 6. DELETE WORKOUT
// ═══════════════════════════════════════

function deleteWorkout(id) {
  if (!confirm('Delete this workout?')) return;
  workouts = workouts.filter(w => w.id !== id);
  saveToStorage();
  render();
  showToast('Workout deleted.');
}


// ═══════════════════════════════════════
// 7. FILTER
// ═══════════════════════════════════════

filterCat.addEventListener('change', render);


// ═══════════════════════════════════════
// 8. CLEAR FORM
// ═══════════════════════════════════════

function clearForm() {
  exName.value     = '';
  exSets.value     = '';
  exReps.value     = '';
  exDuration.value = '';
  exWeight.value   = '';
  exNotes.value    = '';
  exCategory.value = 'Strength';
}


// ═══════════════════════════════════════
// 9. TOAST
// ═══════════════════════════════════════

let toastTimer;

function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2400);
}


// ═══════════════════════════════════════
// 10. BOOT
// ═══════════════════════════════════════

render();