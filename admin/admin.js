
// =========================================
// VAZ PREPARATORY SCHOOL
// ADMINISTRATIVE STUDENT MANAGEMENT


const STUDENT_STORAGE_KEY = "vazStudents";

// Only administrators may access this dashboard.
if (!checkAccess("admin")) {
    throw new Error("Administrator access required.");
}


// =========================================
// HTML ELEMENTS
// =========================================

const studentForm = document.getElementById("student-form");

const studentIdInput = document.getElementById("student-id");
const firstNameInput = document.getElementById("first-name");
const lastNameInput = document.getElementById("last-name");
const dateOfBirthInput = document.getElementById("date-of-birth");
const genderInput = document.getElementById("gender");
const gradeInput = document.getElementById("grade");
const parentNameInput = document.getElementById("parent-name");
const parentContactInput = document.getElementById("parent-contact");
const statusInput = document.getElementById("status");

const editIndexInput = document.getElementById("edit-index");
const studentsTableBody = document.getElementById("students-table-body");

const totalStudentsElement = document.getElementById("total-students");
const activeStudentsElement = document.getElementById("active-students");
const inactiveStudentsElement = document.getElementById("inactive-students");

const formHeading = document.getElementById("form-heading");
const submitButton = document.getElementById("submit-button");
const resetButton = document.getElementById("reset-button");

const formMessage = document.getElementById("form-message");
const searchInput = document.getElementById("search-input");


// =========================================
// STORAGE FUNCTIONS
// =========================================

function getStudents() {
    try {
        const savedStudents = JSON.parse(
            localStorage.getItem(STUDENT_STORAGE_KEY) || "[]"
        );

        if (Array.isArray(savedStudents)) {
            return savedStudents;
        }

        console.error("Invalid student storage format.");

    } catch (error) {
        console.error("Unable to load students:", error);
    }

    return [];
}


function saveStudents(students) {
    try {
        localStorage.setItem(
            STUDENT_STORAGE_KEY,
            JSON.stringify(students)
        );

        return true;

    } catch (error) {
        console.error("Unable to save students:", error);

        showMessage(
            "Unable to save student records. Please try again.",
            "error"
        );

        return false;
    }
}


// =========================================
// STUDENT INFORMATION HELPERS
// =========================================

function getStudentId(student) {
    return String(
        student.studentId ||
        student.id ||
        student.admissionNumber ||
        ""
    );
}


function getFirstName(student) {
    if (student.firstName) {
        return student.firstName;
    }

    const name =
        student.name ||
        student.fullName ||
        student.studentName ||
        "";

    return name.split(" ")[0] || "";
}


function getLastName(student) {
    if (student.lastName) {
        return student.lastName;
    }

    const name =
        student.name ||
        student.fullName ||
        student.studentName ||
        "";

    return name.split(" ").slice(1).join(" ");
}


function getStudentName(student) {
    return (
        student.name ||
        student.fullName ||
        student.studentName ||
        (getFirstName(student) + " " + getLastName(student)).trim()
    );
}


// =========================================
// MESSAGES
// =========================================

function showMessage(message, type) {
    formMessage.textContent = message;
    formMessage.className = "form-message " + type;
}


// =========================================
// STUDENT SUMMARY
// =========================================

function updateSummary() {
    const students = getStudents();

    const active = students.filter(
        student => String(student.status || "").toLowerCase() === "active"
    ).length;

    const inactive = students.filter(
        student => String(student.status || "").toLowerCase() === "inactive"
    ).length;

    totalStudentsElement.textContent = students.length;
    activeStudentsElement.textContent = active;
    inactiveStudentsElement.textContent = inactive;
}


// =========================================
// TABLE CELL CREATION
// =========================================

function createCell(value) {
    const cell = document.createElement("td");
    cell.textContent = value || "-";
    return cell;
}


// =========================================
// DISPLAY STUDENTS
// =========================================

function displayStudents(studentList = null) {
    const allStudents = getStudents();

    // Keep the original array index for Edit and Delete.
    const entries = studentList === null
        ? allStudents.map((student, index) => ({ student, index }))
        : studentList.map(student => ({
            student,
            index: allStudents.findIndex(
                original =>
                    getStudentId(original) === getStudentId(student)
            )
        }));

    studentsTableBody.replaceChildren();

    if (entries.length === 0) {
        const row = document.createElement("tr");
        const cell = document.createElement("td");

        cell.colSpan = 10;
        cell.className = "no-data";
        cell.textContent = "No students registered yet.";

        row.appendChild(cell);
        studentsTableBody.appendChild(row);

        return;
    }

    entries.forEach(({ student, index }) => {
        const row = document.createElement("tr");

        row.appendChild(createCell(getStudentId(student)));
        row.appendChild(createCell(getFirstName(student)));
        row.appendChild(createCell(getLastName(student)));

        row.appendChild(
            createCell(student.dateOfBirth || student.dob || "")
        );

        row.appendChild(createCell(student.gender));
        row.appendChild(createCell(student.grade));

        row.appendChild(
            createCell(student.parentName || student.guardianName || "")
        );

        row.appendChild(
            createCell(student.parentContact || student.guardianContact || "")
        );

        // Status
        const statusCell = document.createElement("td");
        const statusBadge = document.createElement("span");

        const status = String(student.status || "inactive").toLowerCase();

        statusBadge.textContent = status;

        statusBadge.className = status === "active"
            ? "status-badge status-active"
            : "status-badge status-inactive";

        statusCell.appendChild(statusBadge);
        row.appendChild(statusCell);

        // Actions
        const actionCell = document.createElement("td");
        const actionContainer = document.createElement("div");

        actionContainer.className = "action-buttons";

        const editButton = document.createElement("button");
        editButton.type = "button";
        editButton.textContent = "Edit";
        editButton.className = "edit-btn";

        editButton.addEventListener("click", () => editStudent(index));

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";

        deleteButton.addEventListener("click", () => deleteStudent(index));

        actionContainer.appendChild(editButton);
        actionContainer.appendChild(deleteButton);

        actionCell.appendChild(actionContainer);
        row.appendChild(actionCell);

        studentsTableBody.appendChild(row);
    });
}


// =========================================
// REGISTER AND UPDATE STUDENTS
// =========================================

function registerStudent(event) {
    event.preventDefault();

    const students = getStudents();

    const studentId = studentIdInput.value.trim();
    const firstName = firstNameInput.value.trim();
    const lastName = lastNameInput.value.trim();
    const dateOfBirth = dateOfBirthInput.value;
    const gender = genderInput.value;
    const grade = gradeInput.value;
    const parentName = parentNameInput.value.trim();
    const parentContact = parentContactInput.value.trim();
    const status = statusInput.value;

    const editIndex = editIndexInput.value;

    // Prevent duplicate Student IDs.
    const duplicate = students.some((student, index) =>
        getStudentId(student).toLowerCase() === studentId.toLowerCase() &&
        String(index) !== editIndex
    );

    if (duplicate) {
        showMessage(
            "A student with this Student ID already exists.",
            "error"
        );
        return;
    }

    const studentName = (firstName + " " + lastName).trim();

    // Compatible with the Finance module's student lookups.
    const studentData = {
        id: studentId,
        studentId: studentId,

        name: studentName,
        fullName: studentName,

        firstName: firstName,
        lastName: lastName,

        dateOfBirth: dateOfBirth,
        gender: gender,
        grade: grade,

        parentName: parentName,
        guardianName: parentName,

        parentContact: parentContact,
        guardianContact: parentContact,

        status: status
    };

    // Update existing record.
    if (editIndex !== "") {
        const index = Number(editIndex);

        if (
            !Number.isInteger(index) ||
            index < 0 ||
            index >= students.length
        ) {
            showMessage("Student record could not be found.", "error");
            return;
        }

        students[index] = {
            ...students[index],
            ...studentData
        };

        if (!saveStudents(students)) return;

        showMessage(
            "Student information updated successfully.",
            "success"
        );
    }

    // Register new record.
    else {
        students.push(studentData);

        if (!saveStudents(students)) return;

        showMessage(
            "Student registered successfully.",
            "success"
        );
    }

    resetStudentForm();
    refreshDashboard();
}


// =========================================
// EDIT STUDENT
// =========================================

function editStudent(index) {
    const students = getStudents();
    const student = students[index];

    if (!student) return;

    studentIdInput.value = getStudentId(student);
    firstNameInput.value = getFirstName(student);
    lastNameInput.value = getLastName(student);

    dateOfBirthInput.value =
        student.dateOfBirth || student.dob || "";

    genderInput.value = String(student.gender || "").toLowerCase();
    gradeInput.value = student.grade || "";

    parentNameInput.value =
        student.parentName || student.guardianName || "";

    parentContactInput.value =
        student.parentContact || student.guardianContact || "";

    statusInput.value = String(student.status || "").toLowerCase();

    editIndexInput.value = index;

    formHeading.textContent = "Update Student Information";
    submitButton.textContent = "Update Student";

    showMessage(
        "You are editing " + getStudentName(student) + ".",
        "success"
    );

    studentForm.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}


// =========================================
// DELETE STUDENT
// =========================================

function deleteStudent(index) {
    const students = getStudents();
    const student = students[index];

    if (!student) return;

    const confirmed = confirm(
        "Are you sure you want to delete " +
        getStudentName(student) +
        " (" + getStudentId(student) + ")?"
    );

    if (!confirmed) return;

    students.splice(index, 1);

    if (!saveStudents(students)) return;

    resetStudentForm();

    showMessage(
        "Student record deleted successfully.",
        "success"
    );

    refreshDashboard();
}


// =========================================
// RESET FORM
// =========================================

function resetStudentForm() {
    studentForm.reset();

    editIndexInput.value = "";

    formHeading.textContent = "Register New Student";
    submitButton.textContent = "Register Student";
}


// =========================================
// SEARCH STUDENTS
// =========================================

function searchStudents() {
    const searchTerm = searchInput.value.trim().toLowerCase();
    const students = getStudents();

    if (searchTerm === "") {
        displayStudents();
        return;
    }

    const filteredStudents = students.filter(student => {
        const studentId = getStudentId(student).toLowerCase();
        const studentName = getStudentName(student).toLowerCase();
        const grade = String(student.grade || "").toLowerCase();

        return (
            studentId.includes(searchTerm) ||
            studentName.includes(searchTerm) ||
            grade.includes(searchTerm)
        );
    });

    displayStudents(filteredStudents);
}


// =========================================
// REFRESH DASHBOARD
// =========================================

function refreshDashboard() {
    updateSummary();
    displayStudents();
}


// =========================================
// EVENT LISTENERS
// =========================================

studentForm.addEventListener("submit", registerStudent);

resetButton.addEventListener("click", () => {
    resetStudentForm();
    showMessage("Form has been reset.", "success");
});

searchInput.addEventListener("input", searchStudents);


// =========================================
// INITIALISE DASHBOARD
// =========================================

refreshDashboard();
