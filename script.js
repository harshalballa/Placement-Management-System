
/* =====================================================
   PLACELY - PLACEMENT MANAGEMENT SYSTEM
   Compatible with the supplied index.html
   Features: Students, Drives, Applications, Reports,
   Search, Filters, CSV Export, Dark Mode, LocalStorage
===================================================== */

"use strict";

/* =====================================================
   1. STORAGE AND INITIAL DATA
===================================================== */

const STORAGE_KEYS = {
    students: "placely_students",
    drives: "placely_drives",
    applications: "placely_applications",
    theme: "placely_theme"
};

const initialStudents = [
    {
        id: 1,
        name: "Aarav Sharma",
        roll: "22CS001",
        email: "aarav@example.com",
        department: "CSE",
        cgpa: 9.2,
        status: "Placed",
        company: "Google",
        package: 24
    },
    {
        id: 2,
        name: "Priya Reddy",
        roll: "22CS002",
        email: "priya@example.com",
        department: "CSE",
        cgpa: 8.9,
        status: "Applied",
        company: "—",
        package: 0
    },
    {
        id: 3,
        name: "Rahul Kumar",
        roll: "22EC014",
        email: "rahul@example.com",
        department: "ECE",
        cgpa: 8.4,
        status: "Shortlisted",
        company: "Microsoft",
        package: 0
    },
    {
        id: 4,
        name: "Sneha Patel",
        roll: "22IT008",
        email: "sneha@example.com",
        department: "IT",
        cgpa: 9.1,
        status: "Placed",
        company: "Amazon",
        package: 18
    },
    {
        id: 5,
        name: "Vikram Rao",
        roll: "22CS021",
        email: "vikram@example.com",
        department: "CSE",
        cgpa: 7.8,
        status: "Not placed",
        company: "—",
        package: 0
    }
];

const initialDrives = [
    {
        id: 101,
        company: "Google",
        role: "Software Engineer",
        package: 24,
        date: "2027-01-15",
        eligibility: "CGPA 8.0 and above",
        status: "Upcoming"
    },
    {
        id: 102,
        company: "Microsoft",
        role: "Associate Engineer",
        package: 18,
        date: "2027-01-20",
        eligibility: "CGPA 7.5 and above",
        status: "Upcoming"
    },
    {
        id: 103,
        company: "Amazon",
        role: "SDE Intern",
        package: 12,
        date: "2027-01-25",
        eligibility: "CGPA 7.0 and above",
        status: "Upcoming"
    }
];

const initialApplications = [
    {
        id: 201,
        studentId: 1,
        company: "Google",
        role: "Software Engineer",
        date: "2026-12-01",
        stage: "Selected"
    },
    {
        id: 202,
        studentId: 2,
        company: "Microsoft",
        role: "Associate Engineer",
        date: "2026-12-03",
        stage: "Applied"
    },
    {
        id: 203,
        studentId: 3,
        company: "Amazon",
        role: "SDE Intern",
        date: "2026-12-05",
        stage: "Interview"
    }
];

function loadStorage(key, fallback) {
    try {
        const saved = localStorage.getItem(key);

        if (saved === null) {
            return fallback;
        }

        const parsed = JSON.parse(saved);

        return Array.isArray(parsed) ? parsed : fallback;
    } catch (error) {
        console.error("Storage loading error:", error);
        return fallback;
    }
}

let students = loadStorage(
    STORAGE_KEYS.students,
    initialStudents
);

let drives = loadStorage(
    STORAGE_KEYS.drives,
    initialDrives
);

let applications = loadStorage(
    STORAGE_KEYS.applications,
    initialApplications
);

/* =====================================================
   2. COMMON FUNCTIONS
===================================================== */

const $ = selector => document.querySelector(selector);

const $$ = selector => document.querySelectorAll(selector);

function saveData() {
    try {
        localStorage.setItem(
            STORAGE_KEYS.students,
            JSON.stringify(students)
        );

        localStorage.setItem(
            STORAGE_KEYS.drives,
            JSON.stringify(drives)
        );

        localStorage.setItem(
            STORAGE_KEYS.applications,
            JSON.stringify(applications)
        );
    } catch (error) {
        console.error("Storage saving error:", error);
        showToast("Unable to save data.", "error");
    }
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

function initials(name) {
    return String(name || "")
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map(word => word.charAt(0))
        .join("")
        .toUpperCase();
}

function formatDate(date) {
    if (!date) return "—";

    const parsed = new Date(date + "T00:00:00");

    if (Number.isNaN(parsed.getTime())) return "—";

    return parsed.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });
}

function formatPackage(value) {
    const amount = Number(value) || 0;
    return `₹${amount.toLocaleString("en-IN")} LPA`;
}

function normalizeStatus(status) {
    return String(status || "")
        .trim()
        .toLowerCase();
}

function statusClass(status) {
    return normalizeStatus(status)
        .replace(/\s+/g, "-");
}

function showToast(message, type = "success") {
    const toast = $("#toast");

    if (!toast) return;

    toast.textContent = message;

    toast.className = "toast show";

    if (type === "error") {
        toast.classList.add("error");
    }

    clearTimeout(showToast.timer);

    showToast.timer = setTimeout(() => {
        toast.className = "toast";
    }, 3000);
}

function getStudentName(studentId) {
    const student = students.find(
        item => String(item.id) === String(studentId)
    );

    return student ? student.name : "Unknown Student";
}

function getUniqueCompanies() {
    return [
        ...new Set(
            drives.map(d => d.company)
                .concat(applications.map(a => a.company))
                .filter(Boolean)
        )
    ];
}

/* =====================================================
   3. NAVIGATION
===================================================== */

function navigateTo(page) {
    const target = document.getElementById(page);

    if (!target) return;

    $$(".page").forEach(section => {
        section.classList.remove("active");
    });

    target.classList.add("active");

    $$(".nav-link").forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.page === page
        );
    });

    const pageName = $("#pageName");

    if (pageName) {
        const names = {
            dashboard: "Overview",
            students: "Students",
            drives: "Placement Drives",
            applications: "Applications",
            reports: "Reports"
        };

        pageName.textContent = names[page] || page;
    }

    $("#sidebar")?.classList.remove("open");

    renderAll();
}

$$(".nav-link").forEach(button => {
    button.addEventListener("click", () => {
        navigateTo(button.dataset.page);
    });
});

$$("[data-go]").forEach(button => {
    button.addEventListener("click", () => {
        navigateTo(button.dataset.go);
    });
});

/* =====================================================
   4. DASHBOARD STATISTICS
===================================================== */

function renderDashboard() {
    const total = students.length;

    const placed = students.filter(
        student => normalizeStatus(student.status) === "placed"
    );

    const placedCount = placed.length;

    const placementRate = total
        ? Math.round((placedCount / total) * 100)
        : 0;

    const packages = placed
        .map(student => Number(student.package))
        .filter(value => value > 0);

    const averagePackage = packages.length
        ? packages.reduce((sum, value) => sum + value, 0) /
          packages.length
        : 0;

    const setText = (id, value) => {
        const element = document.getElementById(id);

        if (element) element.textContent = value;
    };

    setText("totalStudents", total);
    setText("placedStudents", placedCount);
    setText("placementRate", `${placementRate}% placement rate`);
    setText("activeDrives", drives.length);
    setText("averagePackage", `₹${averagePackage.toFixed(1)}`);

    setText("donutPercent", `${placementRate}%`);

    renderDonut(placementRate);
    renderUpcomingDrives();
    renderRecentStudents();
}

function renderDonut(percentage) {
    const donut = $("#placementDonut");
    const legend = $("#placementLegend");

    if (donut) {
        donut.style.background = `
            conic-gradient(
                #6957df 0% ${percentage}%,
                #e9eaf1 ${percentage}% 100%
            )
        `;
    }

    if (legend) {
        legend.innerHTML = `
            <div class="legend-item">
                <span class="legend-dot" style="background:#6957df"></span>
                <span>Placed</span>
                <strong>${percentage}%</strong>
            </div>
            <div class="legend-item">
                <span class="legend-dot" style="background:#e9eaf1"></span>
                <span>Not placed</span>
                <strong>${100 - percentage}%</strong>
            </div>
        `;
    }
}

/* =====================================================
   5. RECENT STUDENTS
===================================================== */

function renderRecentStudents() {
    const tbody = $("#recentStudents");

    if (!tbody) return;

    const recent = [...students]
        .sort((a, b) => Number(b.id) - Number(a.id))
        .slice(0, 5);

    if (!recent.length) {
        tbody.innerHTML = `
            <tr>
                <td colspan="5">No students added yet.</td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = recent.map(student => `
        <tr>
            <td>
                <div class="student-info">
                    <div class="avatar">
                        ${escapeHTML(initials(student.name))}
                    </div>
                    <div>
                        <strong>${escapeHTML(student.name)}</strong>
                        <small>${escapeHTML(student.roll)}</small>
                    </div>
                </div>
            </td>
            <td>${escapeHTML(student.department)}</td>
            <td>${Number(student.cgpa).toFixed(2)}</td>
            <td>
                <span class="status ${statusClass(student.status)}">
                    ${escapeHTML(student.status)}
                </span>
            </td>
            <td>${escapeHTML(student.company || "—")}</td>
        </tr>
    `).join("");
}

/* =====================================================
   6. STUDENT MANAGEMENT
===================================================== */

function renderStudents(data = students) {
    const tbody = $("#studentsTable");

    if (!tbody) return;

    if (!data.length) {
        tbody.innerHTML = `
            <tr>
                <td colspan="7">No students found.</td>
            </tr>
        `;
    } else {
        tbody.innerHTML = data.map(student => `
            <tr>
                <td>
                    <div class="student-info">
                        <div class="avatar">
                            ${escapeHTML(initials(student.name))}
                        </div>
                        <div>
                            <strong>${escapeHTML(student.name)}</strong>
                            <small>${escapeHTML(student.email)}</small>
                        </div>
                    </div>
                </td>
                <td>${escapeHTML(student.roll)}</td>
                <td>${escapeHTML(student.department)}</td>
                <td>${Number(student.cgpa).toFixed(2)}</td>
                <td>
                    <span class="status ${statusClass(student.status)}">
                        ${escapeHTML(student.status)}
                    </span>
                </td>
                <td>${escapeHTML(student.company || "—")}</td>
                <td>
                    <button
                        class="action-btn edit-btn"
                        data-action="edit-student"
                        data-id="${student.id}"
                        title="Edit student">✎</button>

                    <button
                        class="action-btn delete-btn"
                        data-action="delete-student"
                        data-id="${student.id}"
                        title="Delete student">×</button>
                </td>
            </tr>
        `).join("");
    }

    const count = $("#studentCount");

    if (count) {
        count.textContent =
            `Showing ${data.length} of ${students.length} students`;
    }
}

function addStudent(event) {
    event.preventDefault();

    const form = event.target;
    const formData = new FormData(form);

    const name = String(formData.get("name") || "").trim();
    const roll = String(formData.get("roll") || "").trim();
    const email = String(formData.get("email") || "").trim();
    const department = formData.get("department");
    const cgpa = Number(formData.get("cgpa"));
    const status = formData.get("status");
    const company = String(formData.get("company") || "").trim();
    const packageValue = Number(formData.get("package")) || 0;

    if (!name || !roll || !email) {
        showToast("Please complete all required fields.", "error");
        return;
    }

    if (!Number.isFinite(cgpa) || cgpa < 0 || cgpa > 10) {
        showToast("CGPA must be between 0 and 10.", "error");
        return;
    }

    const duplicate = students.some(
        student => student.roll.toLowerCase() === roll.toLowerCase()
    );

    if (duplicate) {
        showToast("This roll number already exists.", "error");
        return;
    }

    students.push({
        id: Date.now(),
        name,
        roll,
        email,
        department,
        cgpa,
        status,
        company: normalizeStatus(status) === "placed" && company
            ? company
            : "—",
        package: normalizeStatus(status) === "placed"
            ? packageValue
            : 0
    });

    saveData();
    form.reset();
    closeModal("studentModal");
    renderAll();

    showToast("Student added successfully!");
}

function editStudent(id) {
    const student = students.find(
        item => String(item.id) === String(id)
    );

    if (!student) return;

    const newStatus = prompt(
        "Update student status:\nNot placed, Applied, Shortlisted, Placed",
        student.status
    );

    if (newStatus === null) return;

    const allowedStatuses = [
        "Not placed",
        "Applied",
        "Shortlisted",
        "Placed"
    ];

    const matchedStatus = allowedStatuses.find(
        status => status.toLowerCase() === newStatus.trim().toLowerCase()
    );

    if (!matchedStatus) {
        showToast("Invalid student status.", "error");
        return;
    }

    student.status = matchedStatus;

    if (normalizeStatus(matchedStatus) !== "placed") {
        student.company = "—";
        student.package = 0;
    } else {
        const company = prompt(
            "Enter company name:",
            student.company === "—" ? "" : student.company
        );

        if (company !== null && company.trim()) {
            student.company = company.trim();
        }

        const packageValue = prompt(
            "Enter package in LPA:",
            student.package || ""
        );

        if (packageValue !== null && packageValue.trim() !== "") {
            const amount = Number(packageValue);

            if (Number.isFinite(amount) && amount >= 0) {
                student.package = amount;
            }
        }
    }

    saveData();
    renderAll();
    showToast("Student updated successfully!");
}

function deleteStudent(id) {
    const student = students.find(
        item => String(item.id) === String(id)
    );

    if (!student) return;

    if (!confirm(`Delete ${student.name}?`)) return;

    students = students.filter(
        item => String(item.id) !== String(id)
    );

    applications = applications.filter(
        application => String(application.studentId) !== String(id)
    );

    saveData();
    renderAll();

    showToast("Student deleted successfully!");
}

function filterStudents() {
    const search = ($("#studentSearch")?.value || "")
        .trim()
        .toLowerCase();

    const filter = ($("#studentFilter")?.value || "all")
        .toLowerCase();

    const filtered = students.filter(student => {
        const matchesSearch = [
            student.name,
            student.roll,
            student.email,
            student.department,
            student.company
        ].some(value =>
            String(value || "").toLowerCase().includes(search)
        );

        const matchesFilter =
            filter === "all" ||
            normalizeStatus(student.status) === filter;

        return matchesSearch && matchesFilter;
    });

    renderStudents(filtered);
}

$("#studentSearch")?.addEventListener("input", filterStudents);
$("#studentFilter")?.addEventListener("change", filterStudents);

$("#studentsTable")?.addEventListener("click", event => {
    const button = event.target.closest("[data-action]");

    if (!button) return;

    const id = button.dataset.id;

    if (button.dataset.action === "edit-student") {
        editStudent(id);
    }

    if (button.dataset.action === "delete-student") {
        deleteStudent(id);
    }
});

/* =====================================================
   7. PLACEMENT DRIVE MANAGEMENT
===================================================== */

function renderDrives() {
    const container = $("#drivesGrid");

    if (!container) return;

    if (!drives.length) {
        container.innerHTML = `
            <div class="panel">
                No placement drives available. Add your first drive.
            </div>
        `;
        return;
    }

    container.innerHTML = drives.map(drive => `
        <div class="drive-card">
            <div class="drive-card-top">
                <div class="company-logo">
                    ${escapeHTML(initials(drive.company))}
                </div>
                <span class="status ${statusClass(drive.status)}">
                    ${escapeHTML(drive.status)}
                </span>
            </div>

            <h3>${escapeHTML(drive.company)}</h3>
            <p>${escapeHTML(drive.role)}</p>

            <div class="drive-info">
                <span>Package</span>
                <strong>${formatPackage(drive.package)}</strong>
            </div>

            <div class="drive-info">
                <span>Drive date</span>
                <strong>${formatDate(drive.date)}</strong>
            </div>

            <div class="drive-info">
                <span>Eligibility</span>
                <strong>${escapeHTML(drive.eligibility)}</strong>
            </div>

            <button
                class="secondary-btn delete-drive"
                data-action="delete-drive"
                data-id="${drive.id}">
                Delete Drive
            </button>
        </div>
    `).join("");
}

function renderUpcomingDrives() {
    const container = $("#upcomingDrives");

    if (!container) return;

    const upcoming = [...drives]
        .filter(drive => drive.status !== "Completed")
        .sort((a, b) => new Date(a.date) - new Date(b.date))
        .slice(0, 4);

    if (!upcoming.length) {
        container.innerHTML = "<p>No upcoming drives.</p>";
        return;
    }

    container.innerHTML = upcoming.map(drive => `
        <div class="upcoming-item">
            <div class="company-logo">
                ${escapeHTML(initials(drive.company))}
            </div>
            <div class="upcoming-details">
                <strong>${escapeHTML(drive.company)}</strong>
                <small>${escapeHTML(drive.role)}</small>
            </div>
            <div class="upcoming-date">
                ${formatDate(drive.date)}
            </div>
        </div>
    `).join("");
}

function addDrive(event) {
    event.preventDefault();

    const form = event.target;
    const data = new FormData(form);

    const company = String(data.get("company") || "").trim();
    const role = String(data.get("role") || "").trim();
    const packageValue = Number(data.get("package"));
    const date = data.get("date");
    const eligibility = String(data.get("eligibility") || "").trim();

    if (!company || !role || !date ||
        !Number.isFinite(packageValue) || packageValue < 0) {
        showToast("Please enter valid drive details.", "error");
        return;
    }

    drives.push({
        id: Date.now(),
        company,
        role,
        package: packageValue,
        date,
        eligibility: eligibility || "Not specified",
        status: "Upcoming"
    });

    saveData();
    form.reset();
    closeModal("driveModal");
    renderAll();

    showToast("Placement drive created successfully!");
}

function deleteDrive(id) {
    const drive = drives.find(
        item => String(item.id) === String(id)
    );

    if (!drive) return;

    if (!confirm(`Delete the ${drive.company} placement drive?`)) {
        return;
    }

    drives = drives.filter(
        item => String(item.id) !== String(id)
    );

    saveData();
    renderAll();

    showToast("Placement drive deleted.");
}

$("#drivesGrid")?.addEventListener("click", event => {
    const button = event.target.closest('[data-action="delete-drive"]');

    if (button) {
        deleteDrive(button.dataset.id);
    }
});

/* =====================================================
   8. APPLICATION MANAGEMENT
===================================================== */

function renderApplicationStudentOptions() {
    const select = $("#applicationStudent");

    if (!select) return;

    if (!students.length) {
        select.innerHTML = `
            <option value="">Add a student first</option>
        `;
        return;
    }

    select.innerHTML = `
        <option value="">Select student</option>
        ${students.map(student => `
            <option value="${student.id}">
                ${escapeHTML(student.name)} (${escapeHTML(student.roll)})
            </option>
        `).join("")}
    `;
}

function renderApplications(data = applications) {
    const tbody = $("#applicationsTable");

    if (!tbody) return;

    if (!data.length) {
        tbody.innerHTML = `
            <tr>
                <td colspan="6">No applications found.</td>
            </tr>
        `;
    } else {
        tbody.innerHTML = data.map(application => `
            <tr>
                <td>${escapeHTML(getStudentName(application.studentId))}</td>
                <td>${escapeHTML(application.company)}</td>
                <td>${escapeHTML(application.role)}</td>
                <td>${formatDate(application.date)}</td>
                <td>
                    <select
                        class="application-stage"
                        data-id="${application.id}"
                        aria-label="Application stage">
                        ${[
                            "Applied",
                            "Shortlisted",
                            "Interview",
                            "Selected",
                            "Rejected"
                        ].map(stage => `
                            <option value="${stage}"
                                ${application.stage === stage ? "selected" : ""}>
                                ${stage}
                            </option>
                        `).join("")}
                    </select>
                </td>
                <td>
                    <button
                        class="action-btn delete-btn"
                        data-action="delete-application"
                        data-id="${application.id}"
                        title="Delete application">×</button>
                </td>
            </tr>
        `).join("");
    }

    const count = $("#applicationCount");

    if (count) {
        count.textContent =
            `Showing ${data.length} of ${applications.length} applications`;
    }
}

function addApplication(event) {
    event.preventDefault();

    const form = event.target;
    const data = new FormData(form);

    const studentId = data.get("studentId");
    const company = String(data.get("company") || "").trim();
    const role = String(data.get("role") || "").trim();
    const date = data.get("date");
    const stage = data.get("stage");

    if (!studentId || !company || !role || !date) {
        showToast("Please complete all application fields.", "error");
        return;
    }

    const studentExists = students.some(
        student => String(student.id) === String(studentId)
    );

    if (!studentExists) {
        showToast("Please select a valid student.", "error");
        return;
    }

    applications.push({
        id: Date.now(),
        studentId: Number(studentId),
        company,
        role,
        date,
        stage
    });

    updateStudentFromApplication(
        Number(studentId),
        company,
        stage
    );

    saveData();
    form.reset();
    closeModal("applicationModal");
    renderAll();

    showToast("Application added successfully!");
}

function updateStudentFromApplication(studentId, company, stage) {
    const student = students.find(
        item => Number(item.id) === Number(studentId)
    );

    if (!student) return;

    if (stage === "Selected") {
        student.status = "Placed";
        student.company = company;
    } else if (stage === "Shortlisted" || stage === "Interview") {
        if (normalizeStatus(student.status) !== "placed") {
            student.status = "Shortlisted";
        }
    } else if (stage === "Applied") {
        if (normalizeStatus(student.status) !== "placed") {
            student.status = "Applied";
        }
    }
}

function updateApplicationStage(id, stage) {
    const application = applications.find(
        item => String(item.id) === String(id)
    );

    if (!application) return;

    application.stage = stage;

    updateStudentFromApplication(
        application.studentId,
        application.company,
        stage
    );

    if (stage === "Rejected") {
        const student = students.find(
            item => Number(item.id) === Number(application.studentId)
        );

        if (student && student.company === application.company) {
            student.company = "—";
            student.package = 0;
            student.status = "Not placed";
        }
    }

    saveData();
    renderAll();

    showToast("Application stage updated.");
}

function deleteApplication(id) {
    if (!confirm("Delete this application?")) return;

    applications = applications.filter(
        item => String(item.id) !== String(id)
    );

    saveData();
    renderAll();

    showToast("Application deleted.");
}

$("#applicationsTable")?.addEventListener("change", event => {
    if (event.target.matches(".application-stage")) {
        updateApplicationStage(
            event.target.dataset.id,
            event.target.value
        );
    }
});

$("#applicationsTable")?.addEventListener("click", event => {
    const button = event.target.closest(
        '[data-action="delete-application"]'
    );

    if (button) {
        deleteApplication(button.dataset.id);
    }
});

function filterApplications() {
    const search = ($("#applicationSearch")?.value || "")
        .trim()
        .toLowerCase();

    const filter = ($("#applicationFilter")?.value || "all")
        .toLowerCase();

    const filtered = applications.filter(application => {
        const studentName = getStudentName(application.studentId);

        const matchesSearch =
            studentName.toLowerCase().includes(search) ||
            application.company.toLowerCase().includes(search) ||
            application.role.toLowerCase().includes(search);

        const matchesFilter =
            filter === "all" ||
            application.stage.toLowerCase() === filter;

        return matchesSearch && matchesFilter;
    });

    renderApplications(filtered);
}

$("#applicationSearch")?.addEventListener(
    "input",
    filterApplications
);

$("#applicationFilter")?.addEventListener(
    "change",
    filterApplications
);

/* =====================================================
   9. REPORTS
===================================================== */

function renderReports() {
    const total = students.length;

    const placed = students.filter(
        student => normalizeStatus(student.status) === "placed"
    ).length;

    const rate = total
        ? Math.round((placed / total) * 100)
        : 0;

    const packages = students
        .filter(student => normalizeStatus(student.status) === "placed")
        .map(student => Number(student.package))
        .filter(value => value > 0);

    const highestPackage = packages.length
        ? Math.max(...packages)
        : 0;

    const setText = (id, value) => {
        const element = document.getElementById(id);

        if (element) element.textContent = value;
    };

    setText("reportRate", `${rate}%`);
    setText("reportApplications", applications.length);
    setText("reportCompanies", getUniqueCompanies().length);
    setText("highestPackage", `₹${highestPackage}`);

    renderDepartmentReport();
    renderPipelineReport();
}

function renderDepartmentReport() {
    const container = $("#departmentReport");

    if (!container) return;

    const departments = [...new Set(
        students.map(student => student.department)
    )];

    if (!departments.length) {
        container.innerHTML = "<p>No department data available.</p>";
        return;
    }

    container.innerHTML = departments.map(department => {
        const departmentStudents = students.filter(
            student => student.department === department
        );

        const placed = departmentStudents.filter(
            student => normalizeStatus(student.status) === "placed"
        ).length;

        const total = departmentStudents.length;

        const percentage = total
            ? Math.round((placed / total) * 100)
            : 0;

        return `
            <div class="department-item">
                <div class="department-heading">
                    <strong>${escapeHTML(department)}</strong>
                    <span>${placed}/${total} placed · ${percentage}%</span>
                </div>

                <div class="progress-track">
                    <div class="progress-fill"
                         style="width:${percentage}%"></div>
                </div>
            </div>
        `;
    }).join("");
}

function renderPipelineReport() {
    const container = $("#pipelineReport");

    if (!container) return;

    const stages = [
        "Applied",
        "Shortlisted",
        "Interview",
        "Selected",
        "Rejected"
    ];

    container.innerHTML = stages.map(stage => {
        const count = applications.filter(
            application => application.stage === stage
        ).length;

        const percentage = applications.length
            ? Math.round((count / applications.length) * 100)
            : 0;

        return `
            <div class="pipeline-item">
                <div class="pipeline-heading">
                    <span>${stage}</span>
                    <strong>${count}</strong>
                </div>

                <div class="progress-track">
                    <div class="progress-fill"
                         style="width:${percentage}%"></div>
                </div>
            </div>
        `;
    }).join("");
}

/* =====================================================
   10. CSV EXPORT
===================================================== */

function downloadCSV(filename, headers, rows) {
    const csvContent = [
        headers,
        ...rows
    ].map(row =>
        row.map(value =>
            `"${String(value ?? "").replace(/"/g, '""')}"`
        ).join(",")
    ).join("\n");

    const blob = new Blob(
        ["\uFEFF" + csvContent],
        { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = filename;

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
}

function exportStudents() {
    const headers = [
        "Name",
        "Roll Number",
        "Email",
        "Department",
        "CGPA",
        "Status",
        "Company",
        "Package LPA"
    ];

    const rows = students.map(student => [
        student.name,
        student.roll,
        student.email,
        student.department,
        student.cgpa,
        student.status,
        student.company,
        student.package
    ]);

    downloadCSV("Placely_Students.csv", headers, rows);

    showToast("Student CSV downloaded!");
}

function exportReport() {
    const headers = [
        "Student",
        "Roll Number",
        "Department",
        "CGPA",
        "Status",
        "Company",
        "Package LPA"
    ];

    const rows = students.map(student => [
        student.name,
        student.roll,
        student.department,
        student.cgpa,
        student.status,
        student.company,
        student.package
    ]);

    downloadCSV("Placely_Placement_Report.csv", headers, rows);

    showToast("Placement report downloaded!");
}

$("#exportStudents")?.addEventListener("click", exportStudents);
$("#exportReport")?.addEventListener("click", exportReport);

/* =====================================================
   11. MODALS
===================================================== */

function openModal(id) {
    const modal = document.getElementById(id);

    if (!modal) return;

    modal.style.display = "flex";
    modal.classList.add("active");

    if (id === "applicationModal") {
        renderApplicationStudentOptions();
    }
}

function closeModal(id) {
    const modal = id
        ? document.getElementById(id)
        : null;

    if (modal) {
        modal.style.display = "none";
        modal.classList.remove("active");
        return;
    }

    $$(".modal-backdrop").forEach(item => {
        item.style.display = "none";
        item.classList.remove("active");
    });
}

$$("[data-close]").forEach(button => {
    button.addEventListener("click", () => {
        const backdrop = button.closest(".modal-backdrop");

        if (backdrop) {
            closeModal(backdrop.id);
        }
    });
});

$$(".modal-backdrop").forEach(backdrop => {
    backdrop.addEventListener("click", event => {
        if (event.target === backdrop) {
            closeModal(backdrop.id);
        }
    });
});

document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
        closeModal();
    }
});

/* =====================================================
   12. FORM EVENT CONNECTIONS
===================================================== */

$("#studentForm")?.addEventListener("submit", addStudent);

$("#driveForm")?.addEventListener("submit", addDrive);

$("#applicationForm")?.addEventListener(
    "submit",
    addApplication
);

$("#addStudentBtn")?.addEventListener("click", () => {
    openModal("studentModal");
});

$("#quickAddStudent")?.addEventListener("click", () => {
    openModal("studentModal");
});

$("#addDriveBtn")?.addEventListener("click", () => {
    openModal("driveModal");
});

$("#addApplicationBtn")?.addEventListener("click", () => {
    openModal("applicationModal");
});

/* =====================================================
   13. DARK MODE
===================================================== */

function applyTheme(theme) {
    const isDark = theme === "dark";

    document.body.classList.toggle("dark-mode", isDark);

    const button = $("#themeToggle");

    if (button) {
        button.textContent = isDark ? "☀" : "☼";
    }

    localStorage.setItem(STORAGE_KEYS.theme, theme);
}

function toggleTheme() {
    const isDark = document.body.classList.contains("dark-mode");

    applyTheme(isDark ? "light" : "dark");
}

$("#themeToggle")?.addEventListener("click", toggleTheme);

/* =====================================================
   14. MOBILE SIDEBAR
===================================================== */

$("#menuToggle")?.addEventListener("click", () => {
    $("#sidebar")?.classList.toggle("open");
});

/* =====================================================
   15. RENDER EVERYTHING
===================================================== */

function renderAll() {
    renderDashboard();
    renderStudents();
    renderDrives();
    renderApplications();
    renderReports();
}

/* =====================================================
   16. INITIALIZATION
===================================================== */

function initializePlacely() {
    const savedTheme = localStorage.getItem(STORAGE_KEYS.theme);

    if (savedTheme) {
        applyTheme(savedTheme);
    }

    saveData();

    renderApplicationStudentOptions();
    renderAll();

    console.log("Placely initialized successfully.");
}

initializePlacely();
