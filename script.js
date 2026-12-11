
/* ==========================================
   PLACELY — PLACEMENT MANAGEMENT SYSTEM
   JavaScript | LocalStorage Based
========================================== */

const STORAGE = {
    students: "placely_students",
    drives: "placely_drives",
    applications: "placely_applications",
    theme: "placely_theme"
};

const defaultStudents = [
    { id: 1, name: "Aarav Sharma", roll: "22CS001", branch: "CSE", cgpa: 9.2, email: "aarav@example.com", status: "Placed", company: "Google" },
    { id: 2, name: "Priya Reddy", roll: "22CS002", branch: "CSE", cgpa: 8.9, email: "priya@example.com", status: "Applied", company: "—" },
    { id: 3, name: "Rahul Kumar", roll: "22EC014", branch: "ECE", cgpa: 8.4, email: "rahul@example.com", status: "Shortlisted", company: "Microsoft" },
    { id: 4, name: "Sneha Patel", roll: "22IT008", branch: "IT", cgpa: 9.1, email: "sneha@example.com", status: "Placed", company: "Amazon" },
    { id: 5, name: "Vikram Rao", roll: "22CS021", branch: "CSE", cgpa: 7.8, email: "vikram@example.com", status: "Not Placed", company: "—" }
];

const defaultDrives = [
    { id: 1, company: "Google", role: "Software Engineer", package: "₹24 LPA", date: "2027-01-15", eligibility: 8.0, status: "Upcoming" },
    { id: 2, company: "Microsoft", role: "Associate Engineer", package: "₹18 LPA", date: "2027-01-20", eligibility: 7.5, status: "Upcoming" },
    { id: 3, company: "Amazon", role: "SDE Intern", package: "₹12 LPA", date: "2027-01-25", eligibility: 7.0, status: "Ongoing" }
];

const defaultApplications = [
    { id: 1, student: "Aarav Sharma", company: "Google", role: "Software Engineer", stage: "Selected" },
    { id: 2, student: "Priya Reddy", company: "Microsoft", role: "Associate Engineer", stage: "Applied" },
    { id: 3, student: "Rahul Kumar", company: "Amazon", role: "SDE Intern", stage: "Interview" }
];

function loadData(key, fallback) {
    try {
        const saved = localStorage.getItem(key);
        return saved ? JSON.parse(saved) : fallback;
    } catch (error) {
        console.error("Unable to load data:", error);
        return fallback;
    }
}

let students = loadData(STORAGE.students, defaultStudents);
let drives = loadData(STORAGE.drives, defaultDrives);
let applications = loadData(STORAGE.applications, defaultApplications);

function saveData() {
    localStorage.setItem(STORAGE.students, JSON.stringify(students));
    localStorage.setItem(STORAGE.drives, JSON.stringify(drives));
    localStorage.setItem(STORAGE.applications, JSON.stringify(applications));
}

function $(selector) {
    return document.querySelector(selector);
}

function $$(selector) {
    return document.querySelectorAll(selector);
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

function toast(message, type = "success") {
    let container = $("#toastContainer");

    if (!container) {
        container = document.createElement("div");
        container.id = "toastContainer";
        container.style.cssText =
            "position:fixed;right:24px;bottom:24px;z-index:9999;";
        document.body.appendChild(container);
    }

    const item = document.createElement("div");
    item.textContent = message;
    item.style.cssText = `
        background:${type === "error" ? "#dc2626" : "#172554"};
        color:white;padding:13px 20px;margin-top:10px;
        border-radius:10px;box-shadow:0 5px 20px #0002;
        font-size:14px;
    `;

    container.appendChild(item);
    setTimeout(() => item.remove(), 3000);
}

function getInitials(name) {
    return name.split(" ")
        .map(word => word[0])
        .slice(0, 2)
        .join("")
        .toUpperCase();
}

function formatDate(date) {
    if (!date) return "—";

    return new Date(date + "T00:00:00").toLocaleDateString(
        "en-IN",
        { day: "numeric", month: "short", year: "numeric" }
    );
}

/* ==========================================
   NAVIGATION
========================================== */

function showSection(sectionName) {
    $$(".page-section").forEach(section => {
        section.classList.remove("active");
    });

    const target = document.getElementById(sectionName);

    if (target) {
        target.classList.add("active");
    }

    $$(".nav-link").forEach(link => {
        link.classList.toggle(
            "active",
            link.dataset.section === sectionName
        );
    });

    const title = $("#pageTitle");

    if (title) {
        title.textContent =
            sectionName.charAt(0).toUpperCase() +
            sectionName.slice(1).replace("-", " ");
    }

    renderAll();

    $(".sidebar")?.classList.remove("open");
}

$$(".nav-link").forEach(link => {
    link.addEventListener("click", event => {
        event.preventDefault();
        showSection(link.dataset.section);
    });
});

/* ==========================================
   DASHBOARD
========================================== */

function renderDashboard() {
    const placed = students.filter(s => s.status === "Placed").length;
    const total = students.length;
    const placementRate = total
        ? Math.round((placed / total) * 100)
        : 0;

    const setText = (selector, value) => {
        const element = $(selector);
        if (element) element.textContent = value;
    };

    setText("#totalStudents", total);
    setText("#placedStudents", placed);
    setText("#placementRate", placementRate + "%");
    setText("#activeDrives", drives.length);

    renderStudentTable(students.slice(0, 5), "#recentStudents");
    renderDriveList();
    renderPlacementChart();
}

function renderPlacementChart() {
    const canvas = $("#placementChart");

    if (!canvas || typeof Chart === "undefined") return;

    const placed = students.filter(s => s.status === "Placed").length;
    const remaining = students.length - placed;

    if (window.placementChart instanceof Chart) {
        window.placementChart.destroy();
    }

    window.placementChart = new Chart(canvas, {
        type: "doughnut",
        data: {
            labels: ["Placed", "Not Placed"],
            datasets: [{
                data: [placed, remaining],
                backgroundColor: ["#635bdb", "#e8eaf2"],
                borderWidth: 0,
                hoverOffset: 6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: "72%",
            plugins: {
                legend: {
                    position: "bottom"
                }
            }
        }
    });
}

/* ==========================================
   STUDENT MANAGEMENT
========================================== */

function renderStudentTable(data = students, target = "#studentTableBody") {
    const tbody = $(target);
    if (!tbody) return;

    if (!data.length) {
        tbody.innerHTML = `
            <tr><td colspan="7">No students found.</td></tr>
        `;
        return;
    }

    tbody.innerHTML = data.map(student => `
        <tr>
            <td>
                <div class="student-info">
                    <div class="avatar">${escapeHTML(getInitials(student.name))}</div>
                    <div>
                        <strong>${escapeHTML(student.name)}</strong>
                        <small>${escapeHTML(student.email)}</small>
                    </div>
                </div>
            </td>
            <td>${escapeHTML(student.roll)}</td>
            <td>${escapeHTML(student.branch)}</td>
            <td>${Number(student.cgpa).toFixed(1)}</td>
            <td>
                <span class="status ${student.status.toLowerCase().replace(" ", "-")}">
                    ${escapeHTML(student.status)}
                </span>
            </td>
            <td>${escapeHTML(student.company)}</td>
            <td>
                <button class="icon-btn" onclick="editStudent(${student.id})" title="Edit">✎</button>
                <button class="icon-btn delete-btn" onclick="deleteStudent(${student.id})" title="Delete">×</button>
            </td>
        </tr>
    `).join("");
}

function addStudent(event) {
    event?.preventDefault();

    const name = $("#studentName")?.value.trim();
    const roll = $("#studentRoll")?.value.trim();
    const branch = $("#studentBranch")?.value;
    const cgpa = Number($("#studentCgpa")?.value);
    const email = $("#studentEmail")?.value.trim();

    if (!name || !roll || !branch || !email || !Number.isFinite(cgpa) || cgpa < 0 || cgpa > 10) {
        toast("Please enter valid student details.", "error");
        return;
    }

    if (students.some(s => s.roll.toLowerCase() === roll.toLowerCase())) {
        toast("Roll number already exists.", "error");
        return;
    }

    students.push({
        id: Date.now(),
        name,
        roll,
        branch,
        cgpa,
        email,
        status: "Not Placed",
        company: "—"
    });

    saveData();
    closeModal();
    $("#studentForm")?.reset();
    renderAll();
    toast("Student added successfully!");
}

function deleteStudent(id) {
    if (!confirm("Delete this student?")) return;

    students = students.filter(student => student.id !== id);
    saveData();
    renderAll();
    toast("Student deleted.");
}

function editStudent(id) {
    const student = students.find(s => s.id === id);
    if (!student) return;

    const newStatus = prompt(
        "Enter status: Not Placed, Applied, Shortlisted, Placed",
        student.status
    );

    if (!newStatus) return;

    const allowed = ["Not Placed", "Applied", "Shortlisted", "Placed"];

    if (!allowed.includes(newStatus)) {
        toast("Invalid status.", "error");
        return;
    }

    student.status = newStatus;

    if (newStatus !== "Placed") {
        student.company = "—";
    }

    saveData();
    renderAll();
    toast("Student updated.");
}

function searchStudents(query) {
    const term = query.toLowerCase();

    const filtered = students.filter(student =>
        student.name.toLowerCase().includes(term) ||
        student.roll.toLowerCase().includes(term) ||
        student.branch.toLowerCase().includes(term) ||
        student.status.toLowerCase().includes(term)
    );

    renderStudentTable(filtered);
}

$("#studentSearch")?.addEventListener("input", event => {
    searchStudents(event.target.value);
});

/* ==========================================
   PLACEMENT DRIVES
========================================== */

function renderDriveList() {
    const container = $("#driveList");
    if (!container) return;

    if (!drives.length) {
        container.innerHTML = "<p>No placement drives available.</p>";
        return;
    }

    container.innerHTML = drives.map(drive => `
        <div class="drive-card">
            <div class="company-logo">${escapeHTML(drive.company.charAt(0))}</div>
            <div class="drive-details">
                <h3>${escapeHTML(drive.company)}</h3>
                <p>${escapeHTML(drive.role)}</p>
                <small>${escapeHTML(drive.package)} · ${formatDate(drive.date)}</small>
            </div>
            <span class="status ${drive.status.toLowerCase()}">
                ${escapeHTML(drive.status)}
            </span>
            <button class="icon-btn delete-btn"
                onclick="deleteDrive(${drive.id})">×</button>
        </div>
    `).join("");
}

function addDrive(event) {
    event?.preventDefault();

    const company = $("#companyName")?.value.trim();
    const role = $("#jobRole")?.value.trim();
    const packageValue = $("#package")?.value.trim();
    const date = $("#driveDate")?.value;
    const eligibility = Number($("#eligibility")?.value);

    if (!company || !role || !packageValue || !date ||
        !Number.isFinite(eligibility) || eligibility < 0 || eligibility > 10) {
        toast("Please fill all drive details correctly.", "error");
        return;
    }

    drives.push({
        id: Date.now(),
        company,
        role,
        package: packageValue,
        date,
        eligibility,
        status: "Upcoming"
    });

    saveData();
    closeModal();
    $("#driveForm")?.reset();
    renderAll();
    toast("Placement drive added!");
}

function deleteDrive(id) {
    if (!confirm("Delete this placement drive?")) return;

    drives = drives.filter(drive => drive.id !== id);
    saveData();
    renderAll();
    toast("Drive deleted.");
}

/* ==========================================
   APPLICATION MANAGEMENT
========================================== */

function renderApplications() {
    const tbody = $("#applicationTableBody");
    if (!tbody) return;

    if (!applications.length) {
        tbody.innerHTML = `
            <tr><td colspan="5">No applications available.</td></tr>
        `;
        return;
    }

    tbody.innerHTML = applications.map(app => `
        <tr>
            <td>${escapeHTML(app.student)}</td>
            <td>${escapeHTML(app.company)}</td>
            <td>${escapeHTML(app.role)}</td>
            <td>
                <select onchange="updateApplication(${app.id}, this.value)">
                    ${["Applied", "Shortlisted", "Interview", "Selected", "Rejected"]
                        .map(stage => `
                            <option value="${stage}" ${app.stage === stage ? "selected" : ""}>
                                ${stage}
                            </option>
                        `).join("")}
                </select>
            </td>
            <td>
                <button class="icon-btn delete-btn"
                    onclick="deleteApplication(${app.id})">×</button>
            </td>
        </tr>
    `).join("");
}

function addApplication(event) {
    event?.preventDefault();

    const student = $("#applicationStudent")?.value;
    const company = $("#applicationCompany")?.value.trim();
    const role = $("#applicationRole")?.value.trim();

    if (!student || !company || !role) {
        toast("Please fill all application details.", "error");
        return;
    }

    applications.push({
        id: Date.now(),
        student,
        company,
        role,
        stage: "Applied"
    });

    saveData();
    closeModal();
    $("#applicationForm")?.reset();
    renderAll();
    toast("Application added successfully!");
}

function updateApplication(id, stage) {
    const application = applications.find(app => app.id === id);
    if (!application) return;

    application.stage = stage;

    const student = students.find(s => s.name === application.student);

    if (student) {
        if (stage === "Selected") {
            student.status = "Placed";
            student.company = application.company;
        } else if (stage === "Shortlisted" || stage === "Interview") {
            student.status = "Shortlisted";
        } else if (stage === "Applied") {
            student.status = "Applied";
            student.company = "—";
        } else if (stage === "Rejected") {
            student.status = "Not Placed";
            student.company = "—";
        }
    }

    saveData();
    renderAll();
    toast("Application status updated.");
}

function deleteApplication(id) {
    if (!confirm("Delete this application?")) return;

    applications = applications.filter(app => app.id !== id);
    saveData();
    renderAll();
    toast("Application deleted.");
}

/* ==========================================
   MODALS
========================================== */

function openModal(modalId) {
    const modal = document.getElementById(modalId);

    if (modal) {
        modal.classList.add("active");
        modal.style.display = "flex";
    }
}

function closeModal() {
    $$(".modal").forEach(modal => {
        modal.classList.remove("active");
        modal.style.display = "none";
    });
}

$$(".modal").forEach(modal => {
    modal.addEventListener("click", event => {
        if (event.target === modal) closeModal();
    });
});

document.addEventListener("keydown", event => {
    if (event.key === "Escape") closeModal();
});

/* ==========================================
   REPORTS AND CSV EXPORT
========================================== */

function renderReports() {
    const total = students.length;
    const placed = students.filter(s => s.status === "Placed").length;
    const notPlaced = total - placed;

    const setText = (selector, value) => {
        const element = $(selector);
        if (element) element.textContent = value;
    };

    setText("#reportTotal", total);
    setText("#reportPlaced", placed);
    setText("#reportNotPlaced", notPlaced);
    setText("#reportRate", total ? Math.round(placed / total * 100) + "%" : "0%");
}

function exportCSV() {
    const headers = [
        "Name", "Roll Number", "Branch",
        "CGPA", "Email", "Status", "Company"
    ];

    const rows = students.map(s => [
        s.name, s.roll, s.branch, s.cgpa,
        s.email, s.status, s.company
    ]);

    const csv = [headers, ...rows]
        .map(row => row.map(value =>
            `"${String(value ?? "").replace(/"/g, '""')}"`
        ).join(","))
        .join("\n");

    const blob = new Blob(["\uFEFF" + csv], {
        type: "text/csv;charset=utf-8;"
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "placement-report.csv";
    link.click();

    URL.revokeObjectURL(url);
    toast("Report exported successfully!");
}

/* ==========================================
   DARK MODE
========================================== */

function toggleTheme() {
    document.body.classList.toggle("dark-mode");

    const isDark = document.body.classList.contains("dark-mode");

    localStorage.setItem(STORAGE.theme, isDark ? "dark" : "light");

    const themeButton = $("#themeToggle");

    if (themeButton) {
        themeButton.textContent = isDark ? "☀" : "☾";
    }
}

function initializeTheme() {
    const savedTheme = localStorage.getItem(STORAGE.theme);

    if (savedTheme === "dark") {
        document.body.classList.add("dark-mode");
    }
}

/* ==========================================
   MOBILE SIDEBAR
========================================== */

function toggleSidebar() {
    $(".sidebar")?.classList.toggle("open");
}

/* ==========================================
   GLOBAL EVENT CONNECTIONS
========================================== */

$("#studentForm")?.addEventListener("submit", addStudent);
$("#driveForm")?.addEventListener("submit", addDrive);
$("#applicationForm")?.addEventListener("submit", addApplication);

$("#themeToggle")?.addEventListener("click", toggleTheme);
$("#exportBtn")?.addEventListener("click", exportCSV);
$("#menuToggle")?.addEventListener("click", toggleSidebar);

$("#addStudentBtn")?.addEventListener("click", () => openModal("studentModal"));
$("#addDriveBtn")?.addEventListener("click", () => openModal("driveModal"));
$("#addApplicationBtn")?.addEventListener("click", () => {
    const select = $("#applicationStudent");

    if (select) {
        select.innerHTML = students.map(student => `
            <option value="${escapeHTML(student.name)}">
                ${escapeHTML(student.name)}
            </option>
        `).join("");
    }

    openModal("applicationModal");
});

$$("[data-close-modal]").forEach(button => {
    button.addEventListener("click", closeModal);
});

/* ==========================================
   INITIALIZATION
========================================== */

function renderAll() {
    renderDashboard();
    renderStudentTable();
    renderDriveList();
    renderApplications();
    renderReports();
}

document.addEventListener("DOMContentLoaded", () => {
    initializeTheme();
    saveData();
    renderAll();
});
