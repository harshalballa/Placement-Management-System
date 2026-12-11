
"use strict";

/* =========================================
   PLACELY - PLACEMENT MANAGEMENT SYSTEM
========================================= */

const KEYS = {
    students: "placely_students",
    drives: "placely_drives",
    applications: "placely_applications",
    theme: "placely_theme"
};

const defaults = {
    students: [],
    drives: [],
    applications: []
};

/* RESET OLD DEMO DATA ONCE */
const RESET_KEY = "placely_empty_start_v3";

if (!localStorage.getItem(RESET_KEY)) {
    localStorage.setItem(KEYS.students, "[]");
    localStorage.setItem(KEYS.drives, "[]");
    localStorage.setItem(KEYS.applications, "[]");
    localStorage.setItem(RESET_KEY, "true");
}

function load(key, fallback) {
    try {
        const raw = localStorage.getItem(KEYS[key]);
        if (raw === null) return structuredClone(fallback);

        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : structuredClone(fallback);
    } catch (error) {
        console.error("Storage error:", error);
        return structuredClone(fallback);
    }
}

let students = load("students", defaults.students);
let drives = load("drives", defaults.drives);
let applications = load("applications", defaults.applications);

const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];

const norm = value => String(value ?? "").trim().toLowerCase();

function save() {
    try {
        localStorage.setItem(KEYS.students, JSON.stringify(students));
        localStorage.setItem(KEYS.drives, JSON.stringify(drives));
        localStorage.setItem(KEYS.applications, JSON.stringify(applications));
    } catch (error) {
        console.error(error);
        toast("Unable to save data. Check browser storage.", "error");
    }
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, c => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[c]);
}

function initials(name) {
    return String(name || "").trim().split(/\s+/)
        .slice(0, 2).map(x => x[0] || "").join("").toUpperCase();
}

function dateText(value) {
    if (!value) return "—";
    const date = new Date(value + "T00:00:00");
    return Number.isNaN(date.getTime())
        ? "—"
        : date.toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
}

function money(value) {
    return "₹" + (Number(value) || 0).toLocaleString("en-IN") + " LPA";
}

function toast(message, type = "success") {
    const element = $("#toast");
    if (!element) return;

    element.textContent = message;
    element.className = "toast show" + (type === "error" ? " error" : "");

    clearTimeout(toast.timer);
    toast.timer = setTimeout(() => element.className = "toast", 2800);
}

function studentName(id) {
    return students.find(s => String(s.id) === String(id))?.name || "Unknown Student";
}

/* NAVIGATION */

function navigate(page) {
    if (!document.getElementById(page)) return;

    $$(".page").forEach(p => p.classList.toggle("active", p.id === page));
    $$(".nav-link").forEach(b => b.classList.toggle("active", b.dataset.page === page));

    const names = {
        dashboard: "Overview",
        students: "Students",
        drives: "Placement Drives",
        applications: "Applications",
        reports: "Reports"
    };

    $("#pageName").textContent = names[page] || page;
    $("#sidebar").classList.remove("open");
    renderAll();
}

$$(".nav-link").forEach(button =>
    button.addEventListener("click", () => navigate(button.dataset.page))
);

$$("[data-go]").forEach(button =>
    button.addEventListener("click", () => navigate(button.dataset.go))
);

/* DASHBOARD */

function renderDashboard() {
    const total = students.length;
    const placed = students.filter(s => norm(s.status) === "placed").length;
    const rate = total ? Math.round(placed / total * 100) : 0;

    $("#totalStudents").textContent = total;
    $("#placedStudents").textContent = placed;
    $("#placementRate").textContent = rate + "%";

    $("#activeDrives").textContent = drives.filter(
        d => norm(d.status) !== "completed"
    ).length;

    $("#donutPercent").textContent = rate + "%";

    $("#placementDonut").style.background =
        `conic-gradient(#6957df 0% ${rate}%, #e9eaf1 ${rate}% 100%)`;

    $("#placementLegend").innerHTML = `
        <div class="legend-row">
            <span class="legend-dot" style="background:#6957df"></span>
            <span>Placed</span>
            <strong>${placed}</strong>
        </div>
        <div class="legend-row">
            <span class="legend-dot" style="background:#e9eaf1"></span>
            <span>Not placed</span>
            <strong>${total - placed}</strong>
        </div>
    `;

    renderUpcoming();
    renderRecent();
}

function renderRecent() {
    const recent = [...students]
        .sort((a, b) => Number(b.id) - Number(a.id))
        .slice(0, 5);

    $("#recentStudents").innerHTML = recent.length ? recent.map(s => `
        <tr>
            <td>
                <div class="student-info">
                    <div class="avatar">${escapeHTML(initials(s.name))}</div>
                    <div>
                        <strong>${escapeHTML(s.name)}</strong>
                        <small>${escapeHTML(s.roll)}</small>
                    </div>
                </div>
            </td>
            <td>${escapeHTML(s.department)}</td>
            <td>${Number(s.cgpa).toFixed(2)}</td>
            <td>
                <span class="status status-${norm(s.status).replace(/\s+/g, "-")}">
                    ${escapeHTML(s.status)}
                </span>
            </td>
            <td>${escapeHTML(s.company || "—")}</td>
        </tr>
    `).join("") : `
        <tr><td colspan="5" class="empty-state">No students added yet.</td></tr>
    `;
}

function renderUpcoming() {
    const list = [...drives]
        .filter(d => norm(d.status) !== "completed")
        .sort((a, b) => new Date(a.date) - new Date(b.date))
        .slice(0, 4);

    $("#upcomingDrives").innerHTML = list.length ? list.map(d => {
        const date = d.date ? new Date(d.date + "T00:00:00") : null;

        return `
            <div class="drive-item">
                <div class="date-tile">
                    <strong>${date && !Number.isNaN(date.getTime()) ? date.getDate() : "—"}</strong>
                    <small>${date && !Number.isNaN(date.getTime())
                        ? date.toLocaleDateString("en-IN", { month: "short" })
                        : "Date"}</small>
                </div>
                <div class="drive-info">
                    <strong>${escapeHTML(d.company)}</strong>
                    <small>${escapeHTML(d.role)}</small>
                </div>
                <span class="drive-package">${Number(d.package) || 0} LPA</span>
            </div>
        `;
    }).join("") : `<div class="empty-state">No upcoming drives.</div>`;
}

/* STUDENTS */

function renderStudents(data = students) {
    $("#studentsTable").innerHTML = data.length ? data.map(s => `
        <tr>
            <td>
                <div class="student-info">
                    <div class="avatar">${escapeHTML(initials(s.name))}</div>
                    <div>
                        <strong>${escapeHTML(s.name)}</strong>
                        <small>${escapeHTML(s.email)}</small>
                    </div>
                </div>
            </td>
            <td>${escapeHTML(s.roll)}</td>
            <td>${escapeHTML(s.department)}</td>
            <td>${Number(s.cgpa).toFixed(2)}</td>
            <td>
                <span class="status status-${norm(s.status).replace(/\s+/g, "-")}">
                    ${escapeHTML(s.status)}
                </span>
            </td>
            <td>${escapeHTML(s.company || "—")}</td>
            <td>
                <button class="action-btn" data-action="edit-student" data-id="${s.id}" title="Edit">✎</button>
                <button class="action-btn delete-btn" data-action="delete-student" data-id="${s.id}" title="Delete">×</button>
            </td>
        </tr>
    `).join("") : `
        <tr><td colspan="7" class="empty-state">No students found.</td></tr>
    `;

    $("#studentCount").textContent =
        `Showing ${data.length} of ${students.length} students`;
}

function addStudent(event) {
    event.preventDefault();

    const form = event.target;
    const d = new FormData(form);

    const student = {
        id: Date.now(),
        name: String(d.get("name")).trim(),
        roll: String(d.get("roll")).trim(),
        email: String(d.get("email")).trim(),
        department: d.get("department"),
        cgpa: Number(d.get("cgpa")),
        status: d.get("status"),
        company: String(d.get("company") || "").trim() || "—",
        package: Number(d.get("package")) || 0
    };

    if (students.some(s => norm(s.roll) === norm(student.roll))) {
        toast("Roll number already exists.", "error");
        return;
    }

    if (student.cgpa < 0 || student.cgpa > 10 || !Number.isFinite(student.cgpa)) {
        toast("CGPA must be between 0 and 10.", "error");
        return;
    }

    if (norm(student.status) !== "placed") {
        student.company = "—";
        student.package = 0;
    }

    students.push(student);
    save();
    form.reset();
    closeModal("studentModal");
    renderAll();
    toast("Student added successfully.");
}

function editStudent(id) {
    const s = students.find(x => String(x.id) === String(id));
    if (!s) return;

    const name = prompt("Student name:", s.name);
    if (name === null) return;

    const email = prompt("Email:", s.email);
    if (email === null) return;

    const department = prompt("Department:", s.department);
    if (department === null) return;

    const cgpa = Number(prompt("CGPA (0–10):", s.cgpa));

    if (!Number.isFinite(cgpa) || cgpa < 0 || cgpa > 10) {
        toast("Invalid CGPA.", "error");
        return;
    }

    const status = prompt(
        "Status: Not placed, Applied, Shortlisted, Placed",
        s.status
    );

    if (status === null) return;

    const allowed = ["Not placed", "Applied", "Shortlisted", "Placed"];
    const matched = allowed.find(x => norm(x) === norm(status));

    if (!matched) {
        toast("Invalid status.", "error");
        return;
    }

    s.name = name.trim();
    s.email = email.trim();
    s.department = department.trim();
    s.cgpa = cgpa;
    s.status = matched;

    if (matched === "Placed") {
        s.company = prompt(
            "Company:",
            s.company === "—" ? "" : s.company
        ) || s.company;

        const pkg = prompt("Package in LPA:", s.package || "");

        if (pkg !== null && pkg.trim() !== "" &&
            Number.isFinite(Number(pkg)) && Number(pkg) >= 0) {
            s.package = Number(pkg);
        }
    } else {
        s.company = "—";
        s.package = 0;
    }

    save();
    renderAll();
    toast("Student updated.");
}

function deleteStudent(id) {
    const s = students.find(x => String(x.id) === String(id));

    if (!s || !confirm(`Delete ${s.name} and their applications?`)) return;

    students = students.filter(x => String(x.id) !== String(id));
    applications = applications.filter(a => String(a.studentId) !== String(id));

    save();
    renderAll();
    toast("Student deleted.");
}

function filterStudents() {
    const q = norm($("#studentSearch").value);
    const status = norm($("#studentFilter").value);

    renderStudents(students.filter(s => {
        const search = [
            s.name, s.roll, s.email, s.department, s.company
        ].some(v => norm(v).includes(q));

        return search && (status === "all" || norm(s.status) === status);
    }));
}

$("#studentSearch").addEventListener("input", filterStudents);
$("#studentFilter").addEventListener("change", filterStudents);

$("#studentsTable").addEventListener("click", event => {
    const button = event.target.closest("[data-action]");
    if (!button) return;

    if (button.dataset.action === "edit-student") {
        editStudent(button.dataset.id);
    }

    if (button.dataset.action === "delete-student") {
        deleteStudent(button.dataset.id);
    }
});

/* DRIVES */

function renderDrives() {
    $("#drivesGrid").innerHTML = drives.length ? drives.map(d => `
        <article class="drive-card">
            <div class="drive-card-top">
                <div class="company-logo">${escapeHTML(initials(d.company))}</div>
                <span class="status status-${norm(d.status)}">${escapeHTML(d.status)}</span>
            </div>
            <h3>${escapeHTML(d.company)}</h3>
            <p>${escapeHTML(d.role)}</p>
            <div class="drive-info">
                <span>Package</span>
                <strong>${money(d.package)}</strong>
            </div>
            <div class="drive-info">
                <span>Drive date</span>
                <strong>${dateText(d.date)}</strong>
            </div>
            <div class="drive-info">
                <span>Eligibility</span>
                <strong>${escapeHTML(d.eligibility)}</strong>
            </div>
            <button class="secondary-btn" data-action="delete-drive" data-id="${d.id}">
                Delete Drive
            </button>
        </article>
    `).join("") : `
        <div class="panel empty-state">No placement drives. Create your first drive.</div>
    `;
}

function addDrive(event) {
    event.preventDefault();

    const d = new FormData(event.target);

    const drive = {
        id: Date.now(),
        company: String(d.get("company")).trim(),
        role: String(d.get("role")).trim(),
        package: Number(d.get("package")),
        date: d.get("date"),
        eligibility: String(d.get("eligibility") || "").trim() || "Not specified",
        status: "Upcoming"
    };

    if (!drive.company || !drive.role || !drive.date ||
        !Number.isFinite(drive.package) || drive.package < 0) {
        toast("Enter valid drive details.", "error");
        return;
    }

    drives.push(drive);
    save();
    event.target.reset();
    closeModal("driveModal");
    renderAll();
    toast("Placement drive created.");
}

function deleteDrive(id) {
    const drive = drives.find(d => String(d.id) === String(id));

    if (!drive || !confirm(`Delete ${drive.company} drive?`)) return;

    drives = drives.filter(d => String(d.id) !== String(id));

    save();
    renderAll();
    toast("Drive deleted.");
}

$("#drivesGrid").addEventListener("click", event => {
    const button = event.target.closest('[data-action="delete-drive"]');
    if (button) deleteDrive(button.dataset.id);
});

/* APPLICATIONS */

function renderStudentOptions() {
    $("#applicationStudent").innerHTML =
        `<option value="">Select student</option>` +
        students.map(s => `
            <option value="${s.id}">
                ${escapeHTML(s.name)} (${escapeHTML(s.roll)})
            </option>
        `).join("");
}

function renderApplications(data = applications) {
    $("#applicationsTable").innerHTML = data.length ? data.map(a => `
        <tr>
            <td>${escapeHTML(studentName(a.studentId))}</td>
            <td>${escapeHTML(a.company)}</td>
            <td>${escapeHTML(a.role)}</td>
            <td>${dateText(a.date)}</td>
            <td>
                <select class="application-stage" data-id="${a.id}" aria-label="Application stage">
                    ${["Applied", "Shortlisted", "Interview", "Selected", "Rejected"].map(stage =>
                        `<option value="${stage}" ${a.stage === stage ? "selected" : ""}>${stage}</option>`
                    ).join("")}
                </select>
            </td>
            <td>
                <button class="action-btn delete-btn" data-action="delete-application" data-id="${a.id}">×</button>
            </td>
        </tr>
    `).join("") : `
        <tr><td colspan="6" class="empty-state">No applications found.</td></tr>
    `;

    $("#applicationCount").textContent =
        `Showing ${data.length} of ${applications.length} applications`;
}

function syncStudentStatus(application) {
    const student = students.find(
        s => Number(s.id) === Number(application.studentId)
    );

    if (!student) return;

    const selected = applications.some(a =>
        Number(a.studentId) === Number(student.id) && a.stage === "Selected"
    );

    if (selected) {
        const winning = applications.find(a =>
            Number(a.studentId) === Number(student.id) && a.stage === "Selected"
        );

        student.status = "Placed";
        student.company = winning.company;
        return;
    }

    if (norm(student.status) === "placed") return;

    const related = applications.filter(
        a => Number(a.studentId) === Number(student.id)
    );

    if (related.some(a => a.stage === "Interview" || a.stage === "Shortlisted")) {
        student.status = "Shortlisted";
    } else if (related.some(a => a.stage === "Applied")) {
        student.status = "Applied";
    } else if (related.length && related.every(a => a.stage === "Rejected")) {
        student.status = "Not placed";
    }
}

function addApplication(event) {
    event.preventDefault();

    const d = new FormData(event.target);
    const studentId = Number(d.get("studentId"));

    if (!students.some(s => Number(s.id) === studentId)) {
        toast("Select a valid student.", "error");
        return;
    }

    const application = {
        id: Date.now(),
        studentId,
        company: String(d.get("company")).trim(),
        role: String(d.get("role")).trim(),
        date: d.get("date"),
        stage: d.get("stage")
    };

    applications.push(application);
    syncStudentStatus(application);

    save();
    event.target.reset();
    closeModal("applicationModal");
    renderAll();
    toast("Application added.");
}

function updateStage(id, stage) {
    const app = applications.find(a => String(a.id) === String(id));
    if (!app) return;

    app.stage = stage;

    const student = students.find(
        s => Number(s.id) === Number(app.studentId)
    );

    if (student) {
        const selected = applications.find(a =>
            Number(a.studentId) === Number(app.studentId) &&
            a.stage === "Selected"
        );

        if (selected) {
            student.status = "Placed";
            student.company = selected.company;
        } else if (norm(student.status) !== "placed") {
            const related = applications.filter(
                a => Number(a.studentId) === Number(app.studentId)
            );

            student.status = related.some(a =>
                ["Interview", "Shortlisted"].includes(a.stage)
            ) ? "Shortlisted"
                : related.some(a => a.stage === "Applied")
                    ? "Applied"
                    : "Not placed";
        }
    }

    save();
    renderAll();
    toast("Application stage updated.");
}

function deleteApplication(id) {
    if (!confirm("Delete this application?")) return;

    applications = applications.filter(a => String(a.id) !== String(id));

    save();
    renderAll();
    toast("Application deleted.");
}

$("#applicationsTable").addEventListener("change", event => {
    if (event.target.matches(".application-stage")) {
        updateStage(event.target.dataset.id, event.target.value);
    }
});

$("#applicationsTable").addEventListener("click", event => {
    const button = event.target.closest('[data-action="delete-application"]');
    if (button) deleteApplication(button.dataset.id);
});

function filterApplications() {
    const q = norm($("#applicationSearch").value);
    const stage = norm($("#applicationFilter").value);

    renderApplications(applications.filter(a => {
        const search = [
            studentName(a.studentId), a.company, a.role
        ].some(v => norm(v).includes(q));

        return search && (stage === "all" || norm(a.stage) === stage);
    }));
}

$("#applicationSearch").addEventListener("input", filterApplications);
$("#applicationFilter").addEventListener("change", filterApplications);

/* REPORTS */

function renderReports() {
    const placed = students.filter(s => norm(s.status) === "placed");
    const rate = students.length
        ? Math.round(placed.length / students.length * 100)
        : 0;

    const packages = placed.map(s => Number(s.package)).filter(n => n > 0);

    const companies = new Set([
        ...drives.map(d => d.company),
        ...applications.map(a => a.company)
    ]);

    $("#reportRate").textContent = rate + "%";
    $("#reportApplications").textContent = applications.length;
    $("#reportCompanies").textContent = companies.size;
    $("#highestPackage").textContent =
        "₹" + (packages.length ? Math.max(...packages) : 0);

    const departments = [...new Set(students.map(s => s.department))];

    $("#departmentReport").innerHTML = departments.length
        ? departments.map(dept => {
            const members = students.filter(s => s.department === dept);
            const count = members.filter(s => norm(s.status) === "placed").length;
            const percent = Math.round(count / members.length * 100);

            return `
                <div class="department-item">
                    <div class="department-heading">
                        <strong>${escapeHTML(dept)}</strong>
                        <span>${count}/${members.length} placed · ${percent}%</span>
                    </div>
                    <div class="progress-track">
                        <div class="progress-fill" style="width:${percent}%"></div>
                    </div>
                </div>
            `;
        }).join("")
        : `<p class="empty-state">No department data.</p>`;

    const stages = ["Applied", "Shortlisted", "Interview", "Selected", "Rejected"];

    $("#pipelineReport").innerHTML = stages.map(stage => {
        const count = applications.filter(a => a.stage === stage).length;
        const percent = applications.length
            ? Math.round(count / applications.length * 100)
            : 0;

        return `
            <div class="pipeline-item">
                <div class="pipeline-heading">
                    <span>${stage}</span>
                    <strong>${count}</strong>
                </div>
                <div class="progress-track">
                    <div class="progress-fill" style="width:${percent}%"></div>
                </div>
            </div>
        `;
    }).join("");
}

/* CSV EXPORT */

function downloadCSV(filename, headers, rows) {
    const content = [headers, ...rows].map(row =>
        row.map(value => `"${String(value ?? "").replace(/"/g, '""')}"`).join(",")
    ).join("\r\n");

    const blob = new Blob(["\uFEFF" + content], {
        type: "text/csv;charset=utf-8;"
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = filename;

    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
}

$("#exportStudents").addEventListener("click", () => {
    downloadCSV(
        "Placely_Students.csv",
        ["Name", "Roll", "Email", "Department", "CGPA", "Status", "Company", "Package LPA"],
        students.map(s => [
            s.name, s.roll, s.email, s.department,
            s.cgpa, s.status, s.company, s.package
        ])
    );

    toast("Student CSV exported.");
});

$("#exportReport").addEventListener("click", () => {
    downloadCSV(
        "Placely_Placement_Report.csv",
        ["Name", "Roll", "Department", "CGPA", "Status", "Company", "Package LPA"],
        students.map(s => [
            s.name, s.roll, s.department,
            s.cgpa, s.status, s.company, s.package
        ])
    );

    toast("Placement report exported.");
});

/* MODALS */

function openModal(id) {
    const modal = document.getElementById(id);
    if (!modal) return;

    if (id === "applicationModal") renderStudentOptions();

    modal.classList.add("open");
}

function closeModal(id) {
    if (id) {
        document.getElementById(id)?.classList.remove("open");
    } else {
        $$(".modal-backdrop").forEach(m => m.classList.remove("open"));
    }
}

$$("[data-close]").forEach(button => {
    button.addEventListener("click", () =>
        closeModal(button.closest(".modal-backdrop").id)
    );
});

$$(".modal-backdrop").forEach(modal => {
    modal.addEventListener("click", event => {
        if (event.target === modal) closeModal(modal.id);
    });
});

document.addEventListener("keydown", event => {
    if (event.key === "Escape") closeModal();
});

/* FORM CONNECTIONS */

$("#studentForm").addEventListener("submit", addStudent);
$("#driveForm").addEventListener("submit", addDrive);
$("#applicationForm").addEventListener("submit", addApplication);

$("#addStudentBtn").addEventListener("click", () => openModal("studentModal"));
$("#quickAddStudent").addEventListener("click", () => openModal("studentModal"));
$("#addDriveBtn").addEventListener("click", () => openModal("driveModal"));
$("#addApplicationBtn").addEventListener("click", () => openModal("applicationModal"));

/* THEME */

function applyTheme(theme) {
    document.body.classList.toggle("dark", theme === "dark");
    $("#themeToggle").textContent = theme === "dark" ? "☀" : "☾";
    localStorage.setItem(KEYS.theme, theme);
}

$("#themeToggle").addEventListener("click", () => {
    applyTheme(
        document.body.classList.contains("dark") ? "light" : "dark"
    );
});

/* MOBILE MENU */

$("#menuToggle").addEventListener("click", () =>
    $("#sidebar").classList.toggle("open")
);

/* RENDER AND START */

function renderAll() {
    renderDashboard();
    renderStudents();
    renderDrives();
    renderApplications();
    renderReports();
    renderStudentOptions();
}

function initialize() {
    const theme = localStorage.getItem(KEYS.theme) || "light";

    applyTheme(theme);
    save();
    renderAll();

    console.log("Placely is ready.");
}

initialize();
