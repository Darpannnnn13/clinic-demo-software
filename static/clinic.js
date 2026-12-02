const statusOptions = ["Scheduled", "Checked in", "Completed", "Cancelled"];
const avatarPalette = [
  ["#e7f3ff", "#3476ba"],
  ["#fff0e8", "#c7774d"],
  ["#f0eafe", "#8664bd"],
  ["#e4f5ef", "#44967a"],
];

const elements = {
  rows: document.getElementById("appointmentRows"),
  nextAppointments: document.getElementById("nextAppointments"),
  emptyState: document.getElementById("emptyState"),
  search: document.getElementById("searchInput"),
  tableSummary: document.getElementById("tableSummary"),
  allCount: document.getElementById("allCount"),
  modal: document.getElementById("appointmentModal"),
  form: document.getElementById("appointmentForm"),
  formError: document.getElementById("formError"),
  toastRegion: document.getElementById("toastRegion"),
  sidebar: document.getElementById("sidebar"),
  sidebarBackdrop: document.getElementById("sidebarBackdrop"),
  mobileMenu: document.getElementById("mobileMenu"),
  overview: document.getElementById("overviewContent"),
  sectionView: document.getElementById("sectionView"),
};

let appointments = [];
let currentFilter = "All";
const invoices = [
  { id: "INV-24081", patient: "Priya Mehta", service: "General consultation", amount: 800, status: "Paid", date: "Today" },
  { id: "INV-24080", patient: "Rohan Verma", service: "Dental X-ray & consultation", amount: 1500, status: "Pending", date: "Today" },
  { id: "INV-24079", patient: "Ananya Iyer", service: "Dental cleaning", amount: 2200, status: "Paid", date: "Yesterday" },
  { id: "INV-24078", patient: "Kabir Khanna", service: "Root canal follow-up", amount: 600, status: "Pending", date: "Yesterday" },
  { id: "INV-24077", patient: "Meera Kapoor", service: "General consultation", amount: 800, status: "Paid", date: "12 Aug 2024" },
];

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[character]);
}

function closeSidebar() {
  elements.sidebar.classList.remove("open");
  elements.mobileMenu.setAttribute("aria-expanded", "false");
  elements.mobileMenu.setAttribute("aria-label", "Open navigation");
  elements.sidebarBackdrop.hidden = true;
}

function openSidebar() {
  elements.sidebar.classList.add("open");
  elements.mobileMenu.setAttribute("aria-expanded", "true");
  elements.mobileMenu.setAttribute("aria-label", "Close navigation");
  elements.sidebarBackdrop.hidden = false;
}

function renderPatientsPage() {
  const patientMap = new Map();
  appointments.forEach((appointment) => {
    if (!patientMap.has(appointment.patient)) patientMap.set(appointment.patient, appointment);
  });
  const patients = [...patientMap.values()];
  const rows = patients.map((patient) => `
    <tr>
      <td><div class="patient-cell"><span class="patient-avatar" style="background:${escapeHtml(patient.avatar_bg)};color:${escapeHtml(patient.avatar_color)}">${escapeHtml(patient.initials || initialsFor(patient.patient))}</span><span class="patient-info"><strong>${escapeHtml(patient.patient)}</strong><small>${escapeHtml(patient.phone)}</small></span></div></td>
      <td>${escapeHtml(patient.visit_type)}</td><td>${escapeHtml(patient.date)}</td><td>${escapeHtml(patient.doctor)}</td>
      <td><span class="section-pill ${patient.status === "Completed" ? "blue" : "warm"}">${escapeHtml(patient.status)}</span></td>
    </tr>`).join("");
  return `
    <div class="page-heading"><div class="section-heading-copy"><div class="section-eyebrow">YOUR CLINIC</div><h1>Patients</h1><p>Browse the fictional patient records in your demo clinic.</p></div><button class="primary-button" data-action="new-appointment" type="button"><span>＋</span> Add appointment</button></div>
    <div class="section-stats"><article class="panel section-stat"><span>Patients in today’s queue</span><strong>${patients.length}</strong></article><article class="panel section-stat"><span>Checked in</span><strong>${patients.filter((patient) => patient.status === "Checked in").length}</strong></article><article class="panel section-stat"><span>Visit types today</span><strong>${new Set(patients.map((patient) => patient.visit_type)).size}</strong></article></div>
    <article class="panel section-panel"><h2>Patient directory</h2><p>Today's appointments are shown here as sample patient records.</p><div class="section-table-wrap"><table><thead><tr><th>PATIENT</th><th>LAST VISIT</th><th>DATE</th><th>DOCTOR</th><th>STATUS</th></tr></thead><tbody>${rows || '<tr><td colspan="5">No patient records yet.</td></tr>'}</tbody></table></div></article>
    <div class="demo-note">Demo data only: patient details are fictional, stored temporarily in memory, and reset when the server restarts.</div>`;
}

function renderSchedulePage() {
  const cards = appointments.map((appointment) => `
    <div class="schedule-card"><span class="schedule-time">${escapeHtml(appointment.time)}</span><span class="next-avatar" style="background:${escapeHtml(appointment.avatar_bg)};color:${escapeHtml(appointment.avatar_color)}">${escapeHtml(appointment.initials || initialsFor(appointment.patient))}</span><span class="schedule-person"><strong>${escapeHtml(appointment.patient)}</strong><span>${escapeHtml(appointment.visit_type)}</span></span><span class="section-pill ${appointment.status === "Completed" ? "blue" : appointment.status === "Scheduled" ? "warm" : ""}">${escapeHtml(appointment.status)}</span></div>`).join("");
  return `
    <div class="page-heading"><div class="section-heading-copy"><div class="section-eyebrow">DAILY PLANNER</div><h1>Clinic schedule</h1><p>${escapeHtml(new Intl.DateTimeFormat("en", { weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(new Date()))} · Dr. Aarav Sharma</p></div><button class="primary-button" data-action="new-appointment" type="button"><span>＋</span> Book a slot</button></div>
    <div class="section-stats"><article class="panel section-stat"><span>Appointments today</span><strong>${appointments.length}</strong></article><article class="panel section-stat"><span>Still to see</span><strong>${appointments.filter((item) => item.status === "Scheduled" || item.status === "Checked in").length}</strong></article><article class="panel section-stat"><span>Completed</span><strong>${appointments.filter((item) => item.status === "Completed").length}</strong></article></div>
    <article class="panel section-panel"><h2>Today’s appointments</h2><p>Manage the clinic’s day in chronological order.</p><div class="schedule-list">${cards || '<p>No appointments booked for today.</p>'}</div></article>
    <div class="demo-note">Clinic hours: Monday–Saturday, 10:00 AM–8:30 PM. All schedule entries are fictional demo data.</div>`;
}

function renderBillingPage() {
  const total = invoices.reduce((sum, invoice) => sum + invoice.amount, 0);
  const pending = invoices.filter((invoice) => invoice.status === "Pending");
  const rows = invoices.map((invoice, index) => `
    <tr><td><strong>${escapeHtml(invoice.id)}</strong></td><td>${escapeHtml(invoice.patient)}</td><td>${escapeHtml(invoice.service)}</td><td>${escapeHtml(invoice.date)}</td><td>₹${invoice.amount.toLocaleString("en-IN")}</td><td><span class="section-pill ${invoice.status === "Pending" ? "warm" : "blue"}">${invoice.status}</span></td><td>${invoice.status === "Pending" ? `<button class="outline-button" type="button" data-action="mark-paid" data-invoice="${index}">Mark paid</button>` : "—"}</td></tr>`).join("");
  return `
    <div class="page-heading"><div class="section-heading-copy"><div class="section-eyebrow">FINANCE</div><h1>Billing & invoices</h1><p>Review sample payments and outstanding clinic invoices.</p></div><button class="outline-button" data-action="export-invoices" type="button">Export invoices</button></div>
    <div class="section-stats"><article class="panel section-stat"><span>Sample billed</span><strong>₹${total.toLocaleString("en-IN")}</strong></article><article class="panel section-stat"><span>Pending invoices</span><strong>${pending.length}</strong></article><article class="panel section-stat"><span>Awaiting payment</span><strong>₹${pending.reduce((sum, invoice) => sum + invoice.amount, 0).toLocaleString("en-IN")}</strong></article></div>
    <article class="panel section-panel"><h2>Recent invoices</h2><p>Use “Mark paid” to try the sample payment workflow. Changes are temporary.</p><div class="section-table-wrap"><table><thead><tr><th>INVOICE</th><th>PATIENT</th><th>SERVICE</th><th>DATE</th><th>AMOUNT</th><th>STATUS</th><th>ACTION</th></tr></thead><tbody>${rows}</tbody></table></div></article>
    <div class="demo-note">Sample billing only. No real payments are processed and these records reset when the server restarts.</div>`;
}

function renderReportsPage() {
  const reportData = [
    { name: "General consultation", count: 36, percent: 86 },
    { name: "Dental cleaning", count: 28, percent: 68 },
    { name: "Root canal follow-up", count: 19, percent: 46 },
    { name: "Routine check-up", count: 14, percent: 34 },
    { name: "Tooth pain", count: 11, percent: 27 },
  ];
  return `
    <div class="page-heading"><div class="section-heading-copy"><div class="section-eyebrow">CLINIC INSIGHTS</div><h1>Reports & analytics</h1><p>A quick look at this month’s fictional clinic activity.</p></div><span class="section-pill">DEMO REPORT</span></div>
    <div class="section-stats"><article class="panel section-stat"><span>Monthly appointments</span><strong>108</strong></article><article class="panel section-stat"><span>Visit completion</span><strong>92%</strong></article><article class="panel section-stat"><span>Average patient rating</span><strong>4.9 / 5</strong></article></div>
    <article class="panel section-panel"><h2>Appointments by service</h2><p>Sample visit counts for the current month.</p><div class="report-bars">${reportData.map((item) => `<div class="report-row"><span>${item.name}</span><span class="report-track"><i style="width:${item.percent}%"></i></span><strong>${item.count}</strong></div>`).join("")}</div></article>
    <article class="panel section-panel"><h2>Clinic snapshot</h2><p>Helpful demo summaries for your clinic presentation.</p><div class="section-stats"><article class="section-stat"><span>Most popular service</span><strong>Consultation</strong></article><article class="section-stat"><span>Busiest day</span><strong>Saturday</strong></article><article class="section-stat"><span>New patients this month</span><strong>34</strong></article></div></article>
    <div class="demo-note">Reports use illustrative figures and do not represent real clinic performance or patient data.</div>`;
}

function showSection(section) {
  const sectionRenderers = {
    Patients: renderPatientsPage,
    Schedule: renderSchedulePage,
    Billing: renderBillingPage,
    Reports: renderReportsPage,
  };
  const render = sectionRenderers[section];
  if (!render) return false;
  elements.overview.hidden = true;
  elements.sectionView.hidden = false;
  elements.sectionView.innerHTML = render();
  elements.sectionView.scrollIntoView({ behavior: "smooth", block: "start" });
  return true;
}

function localDateString(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function showToast(message) {
  const toast = document.createElement("div");
  toast.className = "toast";
  const icon = document.createElement("span");
  icon.className = "toast-icon";
  icon.textContent = "✓";
  const text = document.createElement("span");
  text.textContent = message;
  toast.append(icon, text);
  elements.toastRegion.append(toast);
  window.setTimeout(() => toast.remove(), 3400);
}

async function requestJson(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: { "Content-Type": "application/json", ...options.headers },
  });
  const payload = await response.json();
  if (!response.ok) {
    throw new Error(payload.error || "Something went wrong. Please try again.");
  }
  return payload;
}

function initialsFor(name) {
  return name.trim().split(/\s+/).slice(0, 2).map((part) => part[0] || "").join("").toUpperCase();
}

function statusClass(status) {
  return status.toLowerCase().replace(/\s+/g, "-");
}

function createStatusSelect(appointment) {
  const select = document.createElement("select");
  select.className = `status-select ${statusClass(appointment.status)}`;
  select.setAttribute("aria-label", `Update ${appointment.patient}'s appointment status`);
  for (const status of statusOptions) {
    const option = document.createElement("option");
    option.value = status;
    option.textContent = status;
    option.selected = status === appointment.status;
    select.append(option);
  }
  select.addEventListener("change", async () => {
    select.disabled = true;
    try {
      await requestJson(`/api/appointments/${appointment.id}`, {
        method: "PATCH",
        body: JSON.stringify({ status: select.value }),
      });
      await loadDashboard();
      showToast(`${appointment.patient}'s appointment updated.`);
    } catch (error) {
      select.value = appointment.status;
      select.disabled = false;
      showToast(error.message);
    }
  });
  return select;
}

function createAppointmentRow(appointment, index) {
  const row = document.createElement("tr");
  const patientCell = document.createElement("td");
  const patientWrap = document.createElement("div");
  patientWrap.className = "patient-cell";
  const avatar = document.createElement("span");
  avatar.className = "patient-avatar";
  avatar.textContent = appointment.initials || initialsFor(appointment.patient);
  avatar.style.background = appointment.avatar_bg || avatarPalette[index % avatarPalette.length][0];
  avatar.style.color = appointment.avatar_color || avatarPalette[index % avatarPalette.length][1];
  const patientInfo = document.createElement("span");
  patientInfo.className = "patient-info";
  const patientName = document.createElement("strong");
  patientName.textContent = appointment.patient;
  const phone = document.createElement("small");
  phone.textContent = appointment.phone;
  patientInfo.append(patientName, phone);
  patientWrap.append(avatar, patientInfo);
  patientCell.append(patientWrap);

  const time = document.createElement("td");
  time.className = "time-cell";
  time.textContent = appointment.time;
  const doctorCell = document.createElement("td");
  const doctorWrap = document.createElement("span");
  doctorWrap.className = "doctor-cell";
  const doctorAvatar = document.createElement("span");
  doctorAvatar.className = "doctor-mini";
  doctorAvatar.textContent = "AS";
  const doctorName = document.createElement("span");
  doctorName.textContent = appointment.doctor;
  doctorWrap.append(doctorAvatar, doctorName);
  doctorCell.append(doctorWrap);

  const visit = document.createElement("td");
  visit.className = "visit-label";
  visit.textContent = appointment.visit_type;
  const status = document.createElement("td");
  status.append(createStatusSelect(appointment));
  const actionCell = document.createElement("td");
  const actionButton = document.createElement("button");
  actionButton.className = "row-action";
  actionButton.type = "button";
  actionButton.setAttribute("aria-label", `View ${appointment.patient}'s patient details`);
  actionButton.textContent = "···";
  actionButton.addEventListener("click", () => {
    showToast(`${appointment.patient} · ${appointment.visit_type} · ${appointment.phone}`);
  });
  actionCell.append(actionButton);
  row.append(patientCell, time, doctorCell, visit, status, actionCell);
  return row;
}

function renderAppointments() {
  const search = elements.search.value.trim().toLowerCase();
  const filtered = appointments.filter((appointment) => {
    const matchesStatus = currentFilter === "All" || appointment.status === currentFilter;
    const searchable = `${appointment.patient} ${appointment.phone} ${appointment.doctor} ${appointment.visit_type}`.toLowerCase();
    return matchesStatus && searchable.includes(search);
  });

  elements.rows.replaceChildren(...filtered.map(createAppointmentRow));
  elements.emptyState.hidden = filtered.length !== 0;
  elements.tableSummary.textContent = `Showing ${filtered.length} of ${appointments.length} appointments`;
  elements.allCount.textContent = String(appointments.length);
  document.querySelectorAll(".filter-button").forEach((button) => {
    button.classList.toggle("selected", button.dataset.filter === currentFilter);
  });
  const appointmentNavCount = document.querySelector('.nav-link[data-section="Appointments"] .nav-count');
  if (appointmentNavCount) appointmentNavCount.textContent = String(appointments.length);
}

function renderUpcoming() {
  const upcoming = appointments
    .filter((appointment) => appointment.status !== "Completed" && appointment.status !== "Cancelled")
    .slice(0, 4);
  elements.nextAppointments.replaceChildren();
  if (!upcoming.length) {
    const empty = document.createElement("div");
    empty.className = "next-item";
    empty.textContent = "No upcoming appointments";
    elements.nextAppointments.append(empty);
    return;
  }

  upcoming.forEach((appointment, index) => {
    const item = document.createElement("div");
    item.className = "next-item";
    const time = document.createElement("span");
    time.className = "next-time";
    time.textContent = appointment.time;
    const avatar = document.createElement("span");
    avatar.className = "next-avatar";
    avatar.textContent = appointment.initials || initialsFor(appointment.patient);
    avatar.style.background = appointment.avatar_bg || avatarPalette[index % avatarPalette.length][0];
    avatar.style.color = appointment.avatar_color || avatarPalette[index % avatarPalette.length][1];
    const patient = document.createElement("span");
    patient.className = "next-patient";
    const name = document.createElement("strong");
    name.textContent = appointment.patient;
    const type = document.createElement("small");
    type.textContent = appointment.visit_type;
    patient.append(name, type);
    const status = document.createElement("span");
    status.className = `next-status ${appointment.status === "Checked in" ? "checked" : ""}`;
    status.textContent = appointment.status === "Checked in" ? "Arrived" : "Upcoming";
    item.append(time, avatar, patient, status);
    elements.nextAppointments.append(item);
  });
}

function renderDate() {
  const now = new Date();
  document.getElementById("currentDate").textContent = new Intl.DateTimeFormat("en", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(now).toUpperCase();
  document.getElementById("appointmentDate").min = localDateString(now);
  document.getElementById("appointmentDate").value = localDateString(now);
}

async function loadDashboard() {
  const dashboard = await requestJson("/api/dashboard");
  appointments = dashboard.appointments;
  document.getElementById("totalPatients").textContent = Number(dashboard.total_patients).toLocaleString("en-IN");
  document.getElementById("todayAppointments").textContent = String(dashboard.today_appointments);
  document.getElementById("waitingPatients").textContent = String(dashboard.waiting_patients);
  document.getElementById("monthlyRevenue").textContent = `₹${Number(dashboard.monthly_revenue).toLocaleString("en-IN")}`;
  renderAppointments();
  renderUpcoming();
}

function openModal() {
  elements.form.reset();
  document.getElementById("appointmentDate").value = localDateString();
  elements.formError.hidden = true;
  elements.modal.hidden = false;
  document.body.style.overflow = "hidden";
  window.setTimeout(() => elements.form.elements.patient.focus(), 0);
}

function closeModal() {
  elements.modal.hidden = true;
  document.body.style.overflow = "";
}

document.getElementById("newAppointmentButton").addEventListener("click", openModal);
document.getElementById("closeModal").addEventListener("click", closeModal);
document.getElementById("cancelModal").addEventListener("click", closeModal);
elements.modal.addEventListener("click", (event) => {
  if (event.target === elements.modal) closeModal();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !elements.modal.hidden) closeModal();
  if (event.key === "Escape" && elements.sidebar.classList.contains("open")) closeSidebar();
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    elements.search.focus();
  }
});

elements.form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const submitButton = elements.form.querySelector('[type="submit"]');
  const formData = new FormData(elements.form);
  const payload = Object.fromEntries(formData.entries());
  submitButton.disabled = true;
  elements.formError.hidden = true;
  try {
    const appointment = await requestJson("/api/appointments", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    await loadDashboard();
    closeModal();
    showToast(appointment.date === localDateString()
      ? `Appointment booked for ${appointment.patient}.`
      : `Appointment booked for ${appointment.patient} on ${appointment.date}.`);
  } catch (error) {
    elements.formError.textContent = error.message;
    elements.formError.hidden = false;
  } finally {
    submitButton.disabled = false;
  }
});

elements.search.addEventListener("input", renderAppointments);
document.querySelectorAll(".filter-button").forEach((button) => {
  button.addEventListener("click", () => {
    currentFilter = button.dataset.filter;
    renderAppointments();
  });
});

document.getElementById("exportButton").addEventListener("click", () => {
  const columns = ["Patient", "Phone", "Date", "Time", "Doctor", "Visit type", "Status"];
  const csvEscape = (value) => {
    const text = String(value);
    const safeText = /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
    return `"${safeText.replaceAll('"', '""')}"`;
  };
  const lines = [
    columns.map(csvEscape).join(","),
    ...appointments.map((item) => [item.patient, item.phone, item.date, item.time, item.doctor, item.visit_type, item.status].map(csvEscape).join(",")),
  ];
  const blob = new Blob([`\uFEFF${lines.join("\r\n")}`], { type: "text/csv;charset=utf-8" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = `careplus-appointments-${localDateString()}.csv`;
  link.click();
  URL.revokeObjectURL(link.href);
  showToast("Appointment list exported as CSV.");
});

document.querySelectorAll("[data-toast]").forEach((button) => {
  button.addEventListener("click", () => showToast(button.dataset.toast));
});

document.querySelectorAll("[data-section-link]").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelector(`.nav-link[data-section="${button.dataset.sectionLink}"]`).click();
  });
});

document.querySelectorAll(".nav-link").forEach((button) => {
  button.addEventListener("click", () => {
    const section = button.dataset.section;
    document.querySelectorAll(".nav-link").forEach((link) => link.classList.toggle("active", link === button));
    document.getElementById("breadcrumbCurrent").textContent = section;
    closeSidebar();
    if (section === "Overview") {
      elements.sectionView.hidden = true;
      elements.overview.hidden = false;
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else if (section === "Appointments") {
      elements.sectionView.hidden = true;
      elements.overview.hidden = false;
      document.querySelector(".appointments-panel").scrollIntoView({ behavior: "smooth", block: "start" });
    } else {
      showSection(section);
    }
  });
});

document.getElementById("mobileMenu").addEventListener("click", (event) => {
  if (elements.sidebar.classList.contains("open")) closeSidebar();
  else openSidebar();
});
elements.sidebarBackdrop.addEventListener("click", closeSidebar);
window.addEventListener("resize", () => {
  if (window.innerWidth > 820) closeSidebar();
});
elements.sectionView.addEventListener("click", (event) => {
  const action = event.target.closest("[data-action]");
  if (!action) return;
  if (action.dataset.action === "new-appointment") {
    openModal();
  } else if (action.dataset.action === "mark-paid") {
    const invoice = invoices[Number(action.dataset.invoice)];
    if (!invoice) return;
    invoice.status = "Paid";
    showSection("Billing");
    showToast(`${invoice.id} marked as paid in this demo.`);
  } else if (action.dataset.action === "export-invoices") {
    const csvEscape = (value) => `"${String(value).replaceAll('"', '""')}"`;
    const lines = [
      ["Invoice", "Patient", "Service", "Date", "Amount (INR)", "Status"].map(csvEscape).join(","),
      ...invoices.map((invoice) => [invoice.id, invoice.patient, invoice.service, invoice.date, invoice.amount, invoice.status].map(csvEscape).join(",")),
    ];
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([`\uFEFF${lines.join("\r\n")}`], { type: "text/csv;charset=utf-8" }));
    link.download = `careplus-demo-invoices-${localDateString()}.csv`;
    link.click();
    URL.revokeObjectURL(link.href);
    showToast("Sample invoices exported as CSV.");
  }
});
document.getElementById("chartPeriod").addEventListener("click", () => showToast("Showing appointment activity for this week."));

renderDate();
loadDashboard().catch((error) => {
  showToast(`Unable to load clinic data: ${error.message}`);
});
