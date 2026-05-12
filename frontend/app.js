/* ============================================
   SMRS — Student Monitoring & Recording System
   app.js — API-connected frontend
   ============================================ */

// ─── API CONFIGURATION ───────────────────────────────────────────────────────

const API_BASE = 'http://127.0.0.1:8000';

async function apiFetch(path, options = {}) {
  const res = await fetch(API_BASE + path, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(err.detail || 'API error');
  }
  if (res.status === 204) return null;
  return res.json();
}

// ─── IN-MEMORY CACHE (replaces localStorage) ─────────────────────────────────

let db = { students: [], deficiencies: [], grades: [], activities: [] };

// ─── PAGE NAVIGATION ───────────────────────────────────────────────────────

function showPage(pageId, linkEl) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  const target = document.getElementById('page-' + pageId);
  if (target) target.classList.add('active');

  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  if (linkEl) linkEl.classList.add('active');

  if (window.innerWidth <= 768) {
    document.getElementById('sidebar').classList.remove('open');
  }
  return false;
}

// ─── SIDEBAR TOGGLE ────────────────────────────────────────────────────────

function toggleSidebar() {
  document.getElementById('sidebar').classList.toggle('open');
}

document.addEventListener('click', function (e) {
  const sidebar = document.getElementById('sidebar');
  const menuBtn = document.querySelector('.menu-btn');
  if (
    window.innerWidth <= 768 &&
    sidebar &&
    sidebar.classList.contains('open') &&
    !sidebar.contains(e.target) &&
    e.target !== menuBtn &&
    !menuBtn.contains(e.target)
  ) {
    sidebar.classList.remove('open');
  }
});

// ─── MODAL MANAGEMENT ──────────────────────────────────────────────────────

function openModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) { modal.classList.add('open'); document.body.style.overflow = 'hidden'; }
}

function closeModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) { modal.classList.remove('open'); document.body.style.overflow = ''; }
}

document.addEventListener('click', function (e) {
  if (e.target.classList.contains('modal-overlay')) closeModal(e.target.id);
});

document.addEventListener('keydown', function (e) {
  if (e.key === 'Escape') {
    document.querySelectorAll('.modal-overlay.open').forEach(m => closeModal(m.id));
  }
});

// ─── MODAL TABS ────────────────────────────────────────────────────────────

function switchTab(tabEl, tabId) {
  const modal = tabEl.closest('.modal');
  modal.querySelectorAll('.modal-tab').forEach(t => t.classList.remove('active'));
  modal.querySelectorAll('.modal-tab-content').forEach(c => c.classList.remove('active'));
  tabEl.classList.add('active');
  const content = document.getElementById('tab-' + tabId);
  if (content) content.classList.add('active');
}

// ─── ACTIVITY LOG (local only, no backend endpoint) ────────────────────────

function addActivity(text, type = 'blue') {
  db.activities.unshift({ text, type, time: new Date().toLocaleString() });
  if (db.activities.length > 10) db.activities.pop();
  renderDashboard();
}

// ─── STUDENTS ──────────────────────────────────────────────────────────────

async function loadStudents() {
  try {
    db.students = await apiFetch('/students/');
    renderStudents();
    renderDashboard();
  } catch (e) {
    console.error('Failed to load students:', e.message);
  }
}

async function saveStudent() {
  const firstName   = document.getElementById('std_first_name').value.trim();
  const lastName    = document.getElementById('std_last_name').value.trim();
  const middleName  = document.getElementById('std_middle_name').value.trim() || null;
  const birthday    = document.getElementById('std_dob').value;
  const gender      = document.getElementById('std_gender').value.toLowerCase();
  const contact     = document.getElementById('std_contact').value.trim();
  const email       = document.getElementById('std_email').value.trim() || null;
  const program     = document.getElementById('std_program').value;
  const yearLevelRaw= document.getElementById('std_year').value;
  const section     = document.getElementById('std_section').value.trim();
  const status      = document.getElementById('std_status').value || 'Regular';
  const address     = document.getElementById('std_address').value.trim();

  if (!lastName || !firstName || !birthday || !program || !section) {
    alert('Please fill in all required fields (Name, Birthday, Program, Section).');
    return;
  }

  // Parse year level: "1st Year" -> 1
  const yearLevel = parseInt(yearLevelRaw) || 1;

  const payload = {
    first_name:     firstName,
    middle_name:    middleName,
    last_name:      lastName,
    birthday:       birthday,
    gender:         gender || 'male',
    address:        address || 'N/A',
    contact_number: contact || 'N/A',
    email:          email,
    year_level:     yearLevel,
    course:         program,
    section:        section,
    status:         status,
  };

  // Ensure birthday is not empty string (Pydantic expects datetime or null)
  if (!payload.birthday) {
    payload.birthday = new Date().toISOString().split('T')[0]; // Default to today if somehow empty
  }

  try {
    const result = await apiFetch('/students/', { method: 'POST', body: JSON.stringify(payload) });
    addActivity(`New student <b>${firstName} ${lastName}</b> enrolled.`, 'blue');
    await loadStudents();
    closeModal('addStudentModal');
    // Clear fields
    ['std_first_name', 'std_last_name', 'std_middle_name', 'std_dob', 'std_gender', 'std_contact', 'std_email', 'std_program', 'std_year', 'std_section', 'std_address']
      .forEach(id => { const el = document.getElementById(id); if (el) el.value = ''; });
  } catch (e) {
    alert('Failed to save student: ' + e.message + '\n\nEnsure the backend server is running and the database is connected.');
  }
}

async function deleteStudent(id) {
  if (!confirm('Are you sure you want to delete this student?')) return;
  try {
    await apiFetch(`/students/${id}`, { method: 'DELETE' });
    addActivity(`Student <b>${id}</b> deleted.`, 'red');
    await loadStudents();
  } catch (e) {
    alert('Failed to delete student: ' + e.message);
  }
}

function renderStudents(list) {
  const data = list || db.students;
  const tbody = document.getElementById('studentTableBody');
  if (!tbody) return;
  tbody.innerHTML = '';

  data.forEach(s => {
    const tr = document.createElement('tr');
    tr.className = 'table-row';
    const initial = (s.first_name?.charAt(0) || '') + (s.last_name?.charAt(0) || '');
    const badgeClass = s.status === 'Regular' ? 'regular' : 'irregular';

    tr.innerHTML = `
      <td class="id-cell">${s.student_id}</td>
      <td class="name-cell">
        <div class="avatar-name">
          <div class="mini-avatar" style="--c:#6366f1">${initial.toUpperCase()}</div>
          ${s.last_name}, ${s.first_name}
        </div>
      </td>
      <td>${s.course} — ${s.section}</td>
      <td><span class="year-badge">${s.year_level}</span></td>
      <td class="gwa good">--</td>
      <td><span class="status-badge ${badgeClass}">${s.status}</span></td>
      <td class="actions-cell" onclick="event.stopPropagation()">
        <button class="icon-btn" title="Delete" onclick="deleteStudent(${s.student_id})">
          <i class="ph ph-trash"></i>
        </button>
      </td>
    `;
    tbody.appendChild(tr);
  });

  const countEl = document.getElementById('tableCount');
  if (countEl) countEl.innerHTML = `Showing <b>${data.length}</b> students`;
}

// ─── DEFICIENCIES ──────────────────────────────────────────────────────────

// Student Name Lookup for Deficiency Form
document.addEventListener('input', function(e) {
  if (e.target.id === 'def_std_id') {
    const id = parseInt(e.target.value);
    const student = db.students.find(s => s.student_id === id);
    const nameInput = document.getElementById('def_std_name');
    if (student && nameInput) {
      nameInput.value = `${student.last_name}, ${student.first_name}`;
    } else if (nameInput) {
      nameInput.value = '';
    }
  }
});

async function loadDeficiencies() {
  try {
    db.deficiencies = await apiFetch('/deficiencies/');
    renderDeficiencies();
    renderDashboard();
  } catch (e) {
    console.error('Failed to load deficiencies:', e.message);
  }
}

async function saveDeficiency() {
  const studentId   = parseInt(document.getElementById('def_std_id').value.trim());
  const subjectCode = document.getElementById('def_subj_code').value.trim();
  const subjectName = document.getElementById('def_subj_name').value.trim();
  const reason      = document.getElementById('def_type').value;
  const semester    = document.getElementById('def_semester').value;
  const deadline    = document.getElementById('def_deadline').value || null;
  const remarks     = document.getElementById('def_remarks').value.trim() || null;

  if (!studentId || !subjectCode) {
    alert('Please fill in Student ID and Subject Code.');
    return;
  }

  // Look up subject_id or create a placeholder if not exists
  let subject = db.subjects?.find(s => s.subject_code === subjectCode);
  
  if (!subject) {
    // If subject doesn't exist, try to create it first
    try {
      subject = await apiFetch('/subjects/', {
        method: 'POST',
        body: JSON.stringify({
          subject_code: subjectCode,
          subject_name: subjectName || subjectCode,
          unit: 3
        })
      });
      await loadSubjects(); // refresh local cache
    } catch (e) {
      alert('Failed to register subject: ' + e.message);
      return;
    }
  }

  const payload = {
    student_id:    studentId,
    subject_id:    subject.subject_id,
    reason:        reason || 'Incomplete',
    status:        'pending',
    semester:      semester,
    deadline:      deadline,
    remarks:       remarks,
    date_recorded: new Date().toISOString().slice(0, 10),
  };

  try {
    await apiFetch('/deficiencies/', { method: 'POST', body: JSON.stringify(payload) });
    addActivity(`Deficiency recorded for <b>${studentId}</b> — ${subjectCode}`, 'orange');
    await loadDeficiencies();
    closeModal('addDeficiencyModal');
    // Clear fields
    ['def_std_id', 'def_std_name', 'def_subj_code', 'def_subj_name', 'def_type', 'def_semester', 'def_deadline', 'def_remarks']
      .forEach(id => { const el = document.getElementById(id); if (el) el.value = ''; });
  } catch (e) {
    alert('Failed to save deficiency: ' + e.message);
  }
}


async function resolveDeficiency(id) {
  const dateResolved = new Date().toISOString().slice(0, 10);
  try {
    await apiFetch(`/deficiencies/${id}/resolve`, {
      method: 'PATCH',
      body: JSON.stringify({ date_resolved: dateResolved }),
    });
    addActivity(`Deficiency <b>#${id}</b> resolved.`, 'green');
    await loadDeficiencies();
  } catch (e) {
    alert('Failed to resolve deficiency: ' + e.message);
  }
}

function renderDeficiencies() {
  const tbody = document.getElementById('deficienciesTableBody');
  if (!tbody) return;
  tbody.innerHTML = '';

  db.deficiencies.forEach(d => {
    const tr = document.createElement('tr');
    tr.className = 'table-row';
    const reasonLabel = d.reason === 'incomplete' ? 'Incomplete' : d.reason === 'failed' ? 'Failed' : 'Missing Req.';
    const typeClass   = d.reason === 'incomplete' ? 'incomplete' : 'failed';
    const statusLabel = d.status === 'resolved' ? 'Resolved' : 'Pending';
    const statusClass = d.status === 'resolved' ? 'regular' : 'deficient';

    tr.innerHTML = `
      <td class="id-cell">${d.student_id}</td>
      <td>${d.student_name || d.student_id}</td>
      <td>${d.subject_code || ''} — ${d.subject_name || ''}</td>
      <td><span class="def-type ${typeClass}">${reasonLabel}</span></td>
      <td>${d.semester || '--'}</td>
      <td class="deadline-cell">${d.deadline || '--'}</td>
      <td><span class="status-badge ${statusClass}">${statusLabel}</span></td>
      <td class="actions-cell">
        ${d.status !== 'resolved' ? `
          <button class="icon-btn" title="Resolve" onclick="resolveDeficiency(${d.deficiency_id})">
            <i class="ph ph-check-circle"></i>
          </button>` : ''}
      </td>
    `;
    tbody.appendChild(tr);
  });
}

// ─── GRADES ────────────────────────────────────────────────────────────────

async function loadGrades() {
  try {
    db.grades = await apiFetch('/grades/');
    renderGrades();
  } catch (e) {
    console.error('Failed to load grades:', e.message);
  }
}

async function saveGrade() {
  const studentId   = parseInt(document.getElementById('gradeStudentId').value.trim());
  const subjectCode = document.getElementById('gradeSubjCode').value.trim();
  const gradeValue  = parseFloat(document.getElementById('gradeValue').value.trim());

  if (!studentId || !subjectCode || isNaN(gradeValue)) {
    alert('Please fill all fields with valid values.');
    return;
  }

  const subject = db.subjects?.find(s => s.subject_code === subjectCode);
  if (!subject) {
    alert(`Subject code "${subjectCode}" not found. Please add it in Subjects first.`);
    return;
  }

  const remarks = gradeValue <= 3.0 ? 'passed' : 'failed';

  const payload = {
    student_id:  studentId,
    subject_id:  subject.subject_id,
    semester:    1,
    school_year: '2025-2026',
    grade:       gradeValue,
    remarks:     remarks,
  };

  try {
    await apiFetch('/grades/', { method: 'POST', body: JSON.stringify(payload) });
    addActivity(`Grade updated for <b>${studentId}</b> — ${subjectCode}`, 'green');
    await loadGrades();
    closeModal('addGradeModal');
    document.getElementById('gradeStudentId').value = '';
    document.getElementById('gradeSubjCode').value  = '';
    document.getElementById('gradeValue').value     = '';
  } catch (e) {
    alert('Failed to save grade: ' + e.message);
  }
}

function renderGrades() {
  const tbody = document.getElementById('gradesTableBody');
  if (!tbody) return;
  tbody.innerHTML = '';

  db.grades.forEach(g => {
    const tr = document.createElement('tr');
    tr.className = 'table-row';
    const gClass = g.grade <= 3.0 ? 'good' : 'bad';
    const remarkLabel = g.remarks === 'passed' ? 'Passed' : g.remarks === 'failed' ? 'Failed' : 'INC';
    const remarkClass = g.remarks === 'passed' ? 'regular' : 'deficient';

    tr.innerHTML = `
      <td class="id-cell">${g.student_id}</td>
      <td>${g.student_name || g.student_id}</td>
      <td>${g.subject_code || '--'}</td>
      <td>${g.subject_name || '--'}</td>
      <td>${g.unit ?? '--'}</td>
      <td>${g.midterm ?? '--'}</td>
      <td>${g.finals ?? '--'}</td>
      <td class="gwa ${gClass}">${g.grade}</td>
      <td><span class="status-badge ${remarkClass}">${remarkLabel}</span></td>
    `;
    tbody.appendChild(tr);
  });
}

// ─── SUBJECTS (cached for lookup) ──────────────────────────────────────────

async function loadSubjects() {
  try {
    db.subjects = await apiFetch('/subjects/');
  } catch (e) {
    db.subjects = [];
    console.error('Failed to load subjects:', e.message);
  }
}

// ─── CURRICULUM ────────────────────────────────────────────────────────────

const COURSE_KEYS = {
  bsit:     'Bachelor of Science in Industrial Technology',
  bsmat:    'Bachelor of Science in Mechatronics and Automation Technology',
  'two-year': 'Two-Year Technical',
  'one-year': 'One-Year Technical',
};

async function switchCurrTab(tabEl, courseKey) {
  document.querySelectorAll('.curr-tab').forEach(t => t.classList.remove('active'));
  tabEl.classList.add('active');

  const container = document.getElementById('currContent');
  if (!container) return;
  container.innerHTML = '<p style="color:var(--text-muted);padding:1rem;">Loading…</p>';

  try {
    const course = COURSE_KEYS[courseKey] || courseKey;
    const data   = await apiFetch(`/curriculum/?course=${encodeURIComponent(course)}`);

    if (!data || data.length === 0) {
      container.innerHTML = '<p style="color:var(--text-muted);padding:1rem;">No curriculum data found for this program.</p>';
      return;
    }

    // Group by year_level + semester
    const grouped = {};
    data.forEach(entry => {
      const key = `${entry.year_level}-${entry.semester}`;
      if (!grouped[key]) grouped[key] = { year_level: entry.year_level, semester: entry.semester, subjects: [] };
      grouped[key].subjects.push(entry);
    });

    const ordinalYear = n => ['1st', '2nd', '3rd', '4th'][n - 1] || `${n}th`;
    const ordinalSem  = n => n === 1 ? '1st Semester' : '2nd Semester';

    container.innerHTML = Object.values(grouped).map(group => `
      <div class="curr-year-card">
        <div class="curr-year-header">${ordinalYear(group.year_level)} Year — ${ordinalSem(group.semester)}</div>
        <div class="curr-subjects">
          ${group.subjects.map(s => `
            <div class="curr-subj">
              <span class="subj-code">${s.subject_code || '--'}</span>
              <span class="subj-name">${s.subject_name || '--'}</span>
              <span class="subj-units">${s.unit ?? '--'} units</span>
            </div>
          `).join('')}
        </div>
      </div>
    `).join('');
  } catch (e) {
    container.innerHTML = `<p style="color:var(--accent-red);padding:1rem;">Error loading curriculum: ${e.message}</p>`;
  }
}

// ─── DASHBOARD ─────────────────────────────────────────────────────────────

async function loadDashboardStats() {
  try {
    const stats = await apiFetch('/dashboard/stats');

    const el = id => document.getElementById(id);
    if (el('stat-students'))    el('stat-students').textContent    = stats.total_students;
    if (el('stat-active'))      el('stat-active').textContent      = stats.active_students;
    if (el('stat-deficiencies'))el('stat-deficiencies').textContent= stats.pending_deficiencies;
    if (el('def-stat-total'))   el('def-stat-total').textContent   = stats.total_deficiencies;
    if (el('def-stat-inc'))     el('def-stat-inc').textContent     = stats.incomplete_count;
    if (el('def-stat-fail'))    el('def-stat-fail').textContent    = stats.failed_count;
    if (el('def-stat-res'))     el('def-stat-res').textContent     = stats.resolved_count;
  } catch (e) {
    console.error('Failed to load dashboard stats:', e.message);
  }
}

function renderDashboard() {
  loadDashboardStats(); // refresh live counts from API

  const activityList = document.getElementById('recentActivityList');
  if (activityList) {
    activityList.innerHTML = db.activities.map(a => `
      <div class="activity-item">
        <div class="activity-dot ${a.type}"></div>
        <div class="activity-body">
          <span class="activity-text">${a.text}</span>
          <span class="activity-time">${a.time}</span>
        </div>
      </div>
    `).join('');
  }
}

function renderAll() {
  renderStudents();
  renderDeficiencies();
  renderGrades();
  renderDashboard();
}

// ─── INIT ──────────────────────────────────────────────────────────────────

document.addEventListener('DOMContentLoaded', async function () {
  // Save buttons are already bound via onclick in index.html, 
  // no need to bind them here to avoid duplicate calls.

  // Default to dashboard
  showPage('dashboard', document.querySelector('[data-page="dashboard"]'));

  // Load all data from backend in parallel
  await Promise.allSettled([
    loadSubjects(),       // must load first for subject lookups
    loadStudents(),
    loadDeficiencies(),
    loadGrades(),
    loadDashboardStats(),
  ]);
});
