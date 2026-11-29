
// VAZ PREPARATORY SCHOOL
// TEACHER DASHBOARD
// Shared Student and Grade Management

// STORAGE KEYS
const STUDENT_STORAGE_KEY = "vazStudents";
const GRADE_STORAGE_KEY = "vazGrades";

// TEACHER INFORMATION
const logged_in_teacher = "Mrs. Brown";

const teacherNameElement = document.getElementById("teacher_name");

if (teacherNameElement) {
    teacherNameElement.textContent = logged_in_teacher;
}

// PAGE ELEMENTS
const class_dropdown = document.getElementById("class_dropdown");
const subject_dropdown = document.getElementById("subject_dropdown");
const report_student = document.getElementById("report_student");

const submit_grades = document.getElementById("submit_grades");
const generate_report = document.getElementById("generate_report");
const report_card = document.getElementById("report_card");
const print_report = document.getElementById("print_report");

const load_students = document.getElementById("load_students");
const student_list = document.getElementById("student_list");
const grade_student_list = document.getElementById("grade_student_list");

const selection_error = document.getElementById("selection_error");
const term_dropdown = document.getElementById("term_dropdown");

// CLASS AND SUBJECT INFORMATION
const class_data = {
    "Grade 1": ["Mathematics", "English Language", "Science"],
    "Grade 2": ["Mathematics", "English Language", "Science"],
    "Grade 3": ["Mathematics", "English Language", "Science"],
    "Grade 4": ["Mathematics", "English Language", "Science"],
    "Grade 5": ["Mathematics", "English Language", "Science"],
    "Grade 6": ["Mathematics", "English Language", "Science"]
};

// SHARED STORAGE FUNCTIONS

function getStudents() {
    try {
        const students = JSON.parse(
            localStorage.getItem(STUDENT_STORAGE_KEY) || "[]"
        );

        return Array.isArray(students) ? students : [];

    } catch (error) {
        console.error("Unable to load student records:", error);
        return [];
    }
}

function getGrades() {
    try {
        const grades = JSON.parse(
            localStorage.getItem(GRADE_STORAGE_KEY) || "[]"
        );

        return Array.isArray(grades) ? grades : [];

    } catch (error) {
        console.error("Unable to load grade records:", error);
        return [];
    }
}

function saveGrades(grades) {
    try {
        localStorage.setItem(
            GRADE_STORAGE_KEY,
            JSON.stringify(grades)
        );

        return true;

    } catch (error) {
        console.error("Unable to save grades:", error);
        alert("Unable to save grades. Please try again.");
        return false;
    }
}

// STUDENT INFORMATION HELPERS

function getStudentId(student) {
    return String(
        student.studentId ||
        student.id ||
        student.admissionNumber ||
        ""
    );
}

function getStudentName(student) {
    if (student.name) return student.name;
    if (student.fullName) return student.fullName;
    if (student.studentName) return student.studentName;

    return (
        (student.firstName || "") +
        " " +
        (student.lastName || "")
    ).trim();
}

function getStudentGrade(student) {
    return String(student.grade || student.class || "");
}

// LOAD STUDENTS INTO REPORT DROPDOWN

function loadReportStudents() {

    const students = getStudents();

    report_student.innerHTML =
        '<option value="">Choose a Student</option>';

    students.forEach(function(student) {

        const option = document.createElement("option");

        option.value = getStudentId(student);
        option.textContent =
            getStudentName(student) +
            " (" + getStudentId(student) + ")";

        report_student.appendChild(option);

    });
}

// LOAD CLASSES FROM REGISTERED STUDENTS

function loadAvailableClasses() {

    const students = getStudents();

    const availableGrades = [
        ...new Set(
            students
                .map(getStudentGrade)
                .filter(grade => grade !== "")
        )
    ];

    class_dropdown.innerHTML =
        '<option value="">Choose a Class</option>';

    availableGrades.forEach(function(grade) {

        const option = document.createElement("option");

        option.value = grade;
        option.textContent = grade;

        class_dropdown.appendChild(option);

    });

    if (availableGrades.length === 0) {

        selection_error.textContent =
            "No registered students were found. Please register students through the Admin dashboard.";

    } else {

        selection_error.textContent = "";

    }
}

// CLASS DROPDOWN

class_dropdown.addEventListener("change", function() {

    const selected_class = class_dropdown.value;

    selection_error.textContent = "";

    subject_dropdown.innerHTML =
        '<option value="">Choose a Subject</option>';

    const subjects = class_data[selected_class];

    if (!subjects) return;

    subjects.forEach(function(subject) {

        const option = document.createElement("option");

        option.value = subject;
        option.textContent = subject;

        subject_dropdown.appendChild(option);

    });

});

// CLEAR ERROR WHEN SUBJECT IS SELECTED

subject_dropdown.addEventListener("change", function() {

    if (
        class_dropdown.value !== "" &&
        subject_dropdown.value !== ""
    ) {
        selection_error.textContent = "";
    }

});

// LOAD STUDENTS FOR SELECTED CLASS

load_students.addEventListener("click", function() {

    const selected_class = class_dropdown.value;
    const selected_subject = subject_dropdown.value;

    if (selected_class === "" || selected_subject === "") {

        selection_error.textContent =
            "Please select a class and subject before loading students.";

        return;
    }

    student_list.innerHTML = "";
    grade_student_list.innerHTML = "";

    const students = getStudents();

    const filtered_students = students.filter(function(student) {

        return getStudentGrade(student) === selected_class;

    });

    if (filtered_students.length === 0) {

        student_list.innerHTML =
            "<tr><td colspan='5'>No students found in this class.</td></tr>";

        grade_student_list.innerHTML =
            "<tr><td colspan='5'>No students available for grade entry.</td></tr>";

        return;
    }

    filtered_students.forEach(function(student) {

        const student_id = getStudentId(student);
        const student_name = getStudentName(student);

        // STUDENT LIST TABLE
        const student_row = document.createElement("tr");

        const id_cell = document.createElement("td");
        id_cell.textContent = student_id;

        const name_cell = document.createElement("td");
        name_cell.textContent = student_name;

        const class_cell = document.createElement("td");
        class_cell.textContent = selected_class;

        student_row.appendChild(id_cell);
        student_row.appendChild(name_cell);
        student_row.appendChild(class_cell);

        student_list.appendChild(student_row);

        // GRADE ENTRY TABLE
        const grade_row = document.createElement("tr");

        const grade_id_cell = document.createElement("td");
        grade_id_cell.textContent = student_id;

        const grade_name_cell = document.createElement("td");
        grade_name_cell.textContent = student_name;

        grade_row.appendChild(grade_id_cell);
        grade_row.appendChild(grade_name_cell);

        ["classwork", "test", "examination"].forEach(function(type) {

            const cell = document.createElement("td");

            const input = document.createElement("input");

            input.type = "number";
            input.className = type;
            input.min = "0";
            input.max = "100";
            input.step = "0.01";
            input.required = true;
            input.placeholder = "0-100";

            cell.appendChild(input);
            grade_row.appendChild(cell);

        });

        grade_student_list.appendChild(grade_row);

    });

});

// SUBMIT STUDENT GRADES

submit_grades.addEventListener("click", function() {

    const rows = grade_student_list.querySelectorAll("tr");

    if (rows.length === 0) {

        alert("Please load students first.");
        return;
    }

    const selected_term = term_dropdown.value;

    if (selected_term === "") {

        alert("Please select an academic term.");
        return;
    }

    const selected_class = class_dropdown.value;
    const selected_subject = subject_dropdown.value;

    const new_grades = [];

    // VALIDATE ALL MARKS BEFORE SAVING
    for (const row of rows) {

        const classwork = row.querySelector(".classwork").value;
        const test = row.querySelector(".test").value;
        const examination = row.querySelector(".examination").value;

        if (
            classwork === "" ||
            test === "" ||
            examination === ""
        ) {

            alert("Please enter all student marks.");
            return;
        }

        const marks = [
            Number(classwork),
            Number(test),
            Number(examination)
        ];

        if (
            marks.some(mark =>
                !Number.isFinite(mark) ||
                mark < 0 ||
                mark > 100
            )
        ) {

            alert("Marks must be between 0 and 100.");
            return;
        }

        const student_id = row.cells[0].textContent;
        const student_name = row.cells[1].textContent;

        const average = (
            marks[0] + marks[1] + marks[2]
        ) / 3;

        const grade_record = {

            // Shared student identification
            studentId: student_id,
            student_id: student_id,
            studentName: student_name,
            student_name: student_name,

            // Academic information
            grade: selected_class,
            class: selected_class,
            subject: selected_subject,
            term: selected_term,

            // Assessment marks
            classwork: marks[0],
            test: marks[1],
            examination: marks[2],

            // Calculated result
            score: Number(average.toFixed(2)),
            average: Number(average.toFixed(2))
        };

        new_grades.push(grade_record);

    }

    // LOAD EXISTING SHARED GRADES
    const student_grades = getGrades();

    // UPDATE OR ADD GRADES
    new_grades.forEach(function(new_grade) {

        const existing_index = student_grades.findIndex(function(grade) {

            const existing_student_id =
                String(grade.studentId || grade.student_id || "");

            return (
                existing_student_id === new_grade.studentId &&
                grade.subject === new_grade.subject &&
                grade.term === new_grade.term
            );

        });

        if (existing_index !== -1) {

            student_grades[existing_index] = {
                ...student_grades[existing_index],
                ...new_grade
            };

        } else {

            student_grades.push(new_grade);

        }

    });

    // SAVE TO SHARED STORAGE
    if (!saveGrades(student_grades)) return;

    alert("Grades submitted successfully!");

});

// GENERATE STUDENT REPORT CARD

generate_report.addEventListener("click", function() {

    const selected_student = report_student.value;

    if (selected_student === "") {

        alert("Please select a student.");
        return;
    }

    const students = getStudents();

    const student = students.find(function(student) {

        return getStudentId(student) === selected_student;

    });

    if (!student) {

        alert("Student record could not be found.");
        return;
    }

    const student_grades = getGrades();

    const student_results = student_grades.filter(function(grade) {

        const grade_student_id =
            String(grade.studentId || grade.student_id || "");

        return grade_student_id === selected_student;

    });

    if (student_results.length === 0) {

        alert("No grades found for this student.");
        return;
    }

    let total_average = 0;
    let report_content = "";

    student_results.forEach(function(grade) {

        const subject_average = (
            Number(grade.classwork || 0) +
            Number(grade.test || 0) +
            Number(grade.examination || 0)
        ) / 3;

        total_average += subject_average;

        report_content += `
            <tr>
                <td>${grade.subject || "-"}</td>
                <td>${grade.term || "-"}</td>
                <td>${grade.classwork ?? "-"}</td>
                <td>${grade.test ?? "-"}</td>
                <td>${grade.examination ?? "-"}</td>
                <td>${subject_average.toFixed(2)}%</td>
            </tr>
        `;

    });

    const overall_average =
        total_average / student_results.length;

    const student_name = getStudentName(student);
    const student_id = getStudentId(student);
    const student_class = getStudentGrade(student);

    report_card.innerHTML = `
        <h3>VAZ PREPARATORY SCHOOL</h3>
        <h4>STUDENT REPORT CARD</h4>

        <p>Student Name: ${student_name}</p>
        <p>Student ID: ${student_id}</p>
        <p>Class: ${student_class}</p>

        <h4>Academic Performance</h4>

        <table>
            <thead>
                <tr>
                    <th>Subject</th>
                    <th>Term</th>
                    <th>Classwork</th>
                    <th>Test</th>
                    <th>Examination</th>
                    <th>Average</th>
                </tr>
            </thead>

            <tbody>
                ${report_content}
            </tbody>
        </table>

        <h4>Overall Average: ${overall_average.toFixed(2)}%</h4>
    `;

});

// PRINT REPORT CARD

print_report.addEventListener("click", function() {

    if (
        !report_card.innerHTML ||
        report_card.innerHTML.trim() === "" ||
        report_card.innerHTML === "<h3>Student Report Card</h3>"
    ) {

        alert("Please generate a report card first.");
        return;
    }

    window.print();

});

// TEACHER DASHBOARD NAVIGATION HIGHLIGHT

const teacherNavLinks = document.querySelectorAll(".nav-links a");

teacherNavLinks.forEach(function(link) {

    link.addEventListener("click", function() {

        if (this.getAttribute("href")?.startsWith("#")) {

            teacherNavLinks.forEach(function(navLink) {

                navLink.classList.remove("active");

            });

            this.classList.add("active");

        }

    });

});

// INITIALISE TEACHER DASHBOARD

loadAvailableClasses();
loadReportStudents();
