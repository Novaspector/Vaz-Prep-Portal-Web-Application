
// VAZ PREPARATORY SCHOOL
// GENERAL USER / READ-ONLY VIEWER
//
// This dashboard only reads existing records.
// It does not create, edit or delete data.

// ACCESS CONTROL
if (!checkAccess("viewer")) {
    throw new Error("Viewer access required.");
}

// STORAGE KEYS
const VIEWER_STUDENT_KEY = "vazStudents";
const VIEWER_GRADE_KEY = "vazGrades";
const VIEWER_FEE_KEY = "vazFees";
const VIEWER_PAYMENT_KEY = "vazPayments";

// PAGE ELEMENTS
const studentTable = document.getElementById("viewer-students-body");
const gradeTable = document.getElementById("viewer-grades-body");
const financeTable = document.getElementById("viewer-finance-body");
const searchInput = document.getElementById("viewer-search");

// READ STORAGE SAFELY
function readRecords(key) {
    try {
        const records = JSON.parse(localStorage.getItem(key) || "[]");
        return Array.isArray(records) ? records : [];
    } catch (error) {
        console.error("Unable to read " + key + ":", error);
        return [];
    }
}

// LOAD EXISTING RECORDS
function getViewerData() {
    const students = readRecords(VIEWER_STUDENT_KEY);
    const grades = readRecords(VIEWER_GRADE_KEY);
    const allFees = readRecords(VIEWER_FEE_KEY);
    const allPayments = readRecords(VIEWER_PAYMENT_KEY);

    // Only include fees assigned to currently registered students.
    const registeredStudentIds = new Set(
        students.map(student => getStudentId(student))
    );

    const fees = allFees.filter(fee =>
        registeredStudentIds.has(getRecordStudentId(fee))
    );

    // Only include payments linked to an existing fee
    // and the correct registered student.
    const payments = allPayments.filter(payment => {
        const paymentStudentId = getRecordStudentId(payment);
        const paymentFeeId = getPaymentFeeId(payment);

        return fees.some(fee =>
            getFeeId(fee) === paymentFeeId &&
            getRecordStudentId(fee) === paymentStudentId
        );
    });

    return {
        students,
        grades,
        fees,
        payments
    };
}

// GENERAL HELPERS
function getValue(record, possibleKeys) {
    for (const key of possibleKeys) {
        if (
            record &&
            record[key] !== undefined &&
            record[key] !== null &&
            record[key] !== ""
        ) {
            return record[key];
        }
    }

    return "";
}

function getStudentId(student) {
    return String(getValue(student, [
        "studentId",
        "id",
        "admissionNumber"
    ]));
}

function getStudentName(student) {
    const existingName = getValue(student, [
        "name",
        "fullName",
        "studentName"
    ]);

    if (existingName) return String(existingName);

    const firstName = getValue(student, ["firstName"]);
    const lastName = getValue(student, ["lastName"]);

    return (String(firstName) + " " + String(lastName)).trim() || "Unknown";
}

function getRecordStudentId(record) {
    return String(getValue(record, [
        "studentId",
        "studentID",
        "student_id",
        "admissionNumber"
    ]));
}

function getStudentById(students, studentId) {
    return students.find(
        student => getStudentId(student) === String(studentId)
    );
}

function getStudentLabel(students, record) {
    const studentId = getRecordStudentId(record);
    const student = getStudentById(students, studentId);

    if (student) return getStudentName(student);

    return String(getValue(record, [
        "studentName",
        "name",
        "fullName"
    ]) || studentId || "Unknown Student");
}

function toAmount(value) {
    const amount = Number(String(value).replace(/[^0-9.-]/g, ""));
    return Number.isFinite(amount) ? amount : 0;
}

function formatMoney(amount) {
    return "J$" + Number(amount || 0).toLocaleString("en-JM", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
}

function createCell(value) {
    const cell = document.createElement("td");

    cell.textContent =
        value === "" || value === null || value === undefined
            ? "-"
            : String(value);

    return cell;
}

function createEmptyRow(table, columnCount, message) {
    const row = document.createElement("tr");
    const cell = document.createElement("td");

    cell.colSpan = columnCount;
    cell.className = "viewer-empty";
    cell.textContent = message;

    row.appendChild(cell);
    table.appendChild(row);
}

// STUDENT PROFILES
function displayStudents(students) {
    studentTable.replaceChildren();

    if (students.length === 0) {
        createEmptyRow(studentTable, 4, "No student records found.");
        return;
    }

    students.forEach(student => {
        const row = document.createElement("tr");

        row.appendChild(createCell(getStudentId(student)));
        row.appendChild(createCell(getStudentName(student)));
        row.appendChild(createCell(student.grade || "-"));

        const statusCell = document.createElement("td");
        const statusBadge = document.createElement("span");
        const status = String(student.status || "Unknown").toLowerCase();

        statusBadge.textContent = status;
        statusBadge.className = "viewer-status " + status;

        statusCell.appendChild(statusBadge);
        row.appendChild(statusCell);

        studentTable.appendChild(row);
    });
}

// ACADEMIC RECORDS
function displayGrades(grades, students) {
    gradeTable.replaceChildren();

    if (grades.length === 0) {
        createEmptyRow(
            gradeTable,
            4,
            "No academic records are currently available."
        );
        return;
    }

    grades.forEach(record => {
        const row = document.createElement("tr");

        const studentName = getStudentLabel(students, record);

        const subject = getValue(record, [
            "subject",
            "subjectName",
            "course"
        ]);

        const assessment = getValue(record, [
            "assessment",
            "assessmentName",
            "examName",
            "testName",
            "term"
        ]);

        const score = getValue(record, [
            "score",
            "marks",
            "percentage",
            "total",
            "grade"
        ]);

        row.appendChild(createCell(studentName));
        row.appendChild(createCell(subject || "-"));
        row.appendChild(createCell(assessment || "-"));
        row.appendChild(createCell(score || "-"));

        gradeTable.appendChild(row);
    });
}

// FINANCIAL RECORD HELPERS
function getFeeAmount(fee) {
    return toAmount(getValue(fee, [
        "amount",
        "feeAmount",
        "amountDue",
        "totalAmount",
        "cost"
    ]));
}

function getPaymentAmount(payment) {
    return toAmount(getValue(payment, [
        "amount",
        "paymentAmount",
        "paidAmount",
        "amountPaid"
    ]));
}

function getFeeId(fee) {
    return String(getValue(fee, [
        "id",
        "feeId",
        "assignmentId"
    ]));
}

function getPaymentFeeId(payment) {
    return String(getValue(payment, [
        "feeId",
        "assignedFeeId",
        "fee_id"
    ]));
}

// MATCH PAYMENTS TO THE EXACT FEE AND STUDENT
function getPaymentsForFee(fee, payments) {
    return payments.filter(payment => {
        return (
            getPaymentFeeId(payment) === getFeeId(fee) &&
            getRecordStudentId(payment) === getRecordStudentId(fee)
        );
    });
}

// CALCULATE THE BALANCE FOR ONE FEE
function getFeeBalance(fee, payments) {
    const feePayments = getPaymentsForFee(fee, payments);

    const amountPaid = feePayments.reduce(
        (total, payment) => total + getPaymentAmount(payment),
        0
    );

    return Math.max(0, getFeeAmount(fee) - amountPaid);
}

// CALCULATE ONE STUDENT'S FINANCIAL SUMMARY
function getFinancialSummary(student, fees, payments) {
    const studentId = getStudentId(student);

    const assignedFees = fees.filter(
        fee => getRecordStudentId(fee) === studentId
    );

    const totalFees = assignedFees.reduce(
        (total, fee) => total + getFeeAmount(fee),
        0
    );

    const totalPaid = assignedFees.reduce((total, fee) => {
        const feePayments = getPaymentsForFee(fee, payments);

        const feePaid = feePayments.reduce(
            (sum, payment) => sum + getPaymentAmount(payment),
            0
        );

        return total + feePaid;
    }, 0);

    const balance = assignedFees.reduce(
        (total, fee) => total + getFeeBalance(fee, payments),
        0
    );

    let status = "No Fees Assigned";

    if (totalFees > 0 && balance <= 0) {
        status = "Paid";
    } else if (totalPaid > 0 && balance > 0) {
        status = "Partial";
    } else if (totalFees > 0) {
        status = "Outstanding";
    }

    return {
        totalFees,
        totalPaid,
        balance,
        status
    };
}

// FINANCIAL STATEMENTS
function displayFinance(students, fees, payments) {
    financeTable.replaceChildren();

    if (students.length === 0) {
        createEmptyRow(
            financeTable,
            6,
            "No student financial statements are available."
        );
        return;
    }

    students.forEach(student => {
        const summary = getFinancialSummary(
            student,
            fees,
            payments
        );

        const row = document.createElement("tr");

        row.appendChild(createCell(getStudentId(student)));
        row.appendChild(createCell(getStudentName(student)));
        row.appendChild(createCell(formatMoney(summary.totalFees)));
        row.appendChild(createCell(formatMoney(summary.totalPaid)));
        row.appendChild(createCell(formatMoney(summary.balance)));

        const statusCell = document.createElement("td");
        const statusBadge = document.createElement("span");

        statusBadge.textContent = summary.status;
        statusBadge.className =
            "viewer-status " +
            summary.status.toLowerCase().replaceAll(" ", "-");

        statusCell.appendChild(statusBadge);
        row.appendChild(statusCell);

        financeTable.appendChild(row);
    });
}

// DASHBOARD SUMMARY
function updateSummary(data) {
    const activeStudents = data.students.filter(
        student => String(student.status || "").toLowerCase() === "active"
    ).length;

    const totalOutstanding = data.students.reduce((sum, student) => {
        return sum + getFinancialSummary(
            student,
            data.fees,
            data.payments
        ).balance;
    }, 0);

    const totalFees = data.fees.reduce(
        (sum, fee) => sum + getFeeAmount(fee),
        0
    );

    const totalPayments = data.fees.reduce((total, fee) => {
        const feePayments = getPaymentsForFee(fee, data.payments);

        const feePaid = feePayments.reduce(
            (sum, payment) => sum + getPaymentAmount(payment),
            0
        );

        return total + feePaid;
    }, 0);

    document.getElementById("viewer-total-students").textContent =
        data.students.length;

    document.getElementById("viewer-active-students").textContent =
        activeStudents;

    document.getElementById("viewer-total-grades").textContent =
        data.grades.length;

    document.getElementById("viewer-outstanding").textContent =
        formatMoney(totalOutstanding);

    document.getElementById("report-students").textContent =
        data.students.length;

    document.getElementById("report-grades").textContent =
        data.grades.length;

    document.getElementById("report-fees").textContent =
        formatMoney(totalFees);

    document.getElementById("report-payments").textContent =
        formatMoney(totalPayments);
}

// SEARCH
function filterRecords() {
    const data = getViewerData();
    const searchTerm = searchInput.value.trim().toLowerCase();

    if (!searchTerm) {
        displayStudents(data.students);
        displayGrades(data.grades, data.students);
        displayFinance(data.students, data.fees, data.payments);
        return;
    }

    const filteredStudents = data.students.filter(student => {
        return (
            getStudentId(student).toLowerCase().includes(searchTerm) ||
            getStudentName(student).toLowerCase().includes(searchTerm) ||
            String(student.grade || "").toLowerCase().includes(searchTerm)
        );
    });

    const matchingStudentIds = filteredStudents.map(getStudentId);

    const filteredGrades = data.grades.filter(record => {
        const studentId = getRecordStudentId(record);

        return (
            matchingStudentIds.includes(studentId) ||
            getStudentLabel(data.students, record).toLowerCase().includes(searchTerm) ||
            String(getValue(record, ["subject", "subjectName", "course"]))
                .toLowerCase().includes(searchTerm)
        );
    });

    const filteredFees = data.fees.filter(fee => {
        return matchingStudentIds.includes(getRecordStudentId(fee));
    });

    const filteredPayments = data.payments.filter(payment => {
        return filteredFees.some(fee =>
            getFeeId(fee) === getPaymentFeeId(payment) &&
            getRecordStudentId(fee) === getRecordStudentId(payment)
        );
    });

    displayStudents(filteredStudents);
    displayGrades(filteredGrades, data.students);
    displayFinance(filteredStudents, filteredFees, filteredPayments);
}

// INITIALISE DASHBOARD
function initialiseViewerDashboard() {
    const data = getViewerData();

    updateSummary(data);
    displayStudents(data.students);
    displayGrades(data.grades, data.students);
    displayFinance(data.students, data.fees, data.payments);
}

searchInput.addEventListener("input", filterRecords);

initialiseViewerDashboard();
