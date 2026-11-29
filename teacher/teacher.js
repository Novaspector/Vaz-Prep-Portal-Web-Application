const logged_in_teacher = "Mrs. Brown";

teacher_name.textContent = logged_in_teacher;


// This is getting the class dropdown
const class_dropdown = document.getElementById("class_dropdown");

// This is getting the subject dropdown
const subject_dropdown = document.getElementById("subject_dropdown");

// This is getting the student report dropdown
const report_student = document.getElementById("report_student");

const submit_grades = document.getElementById("submit_grades");

// Gets the Generate Report Card button
const generate_report = document.getElementById("generate_report");

// Gets the report card display area
const report_card = document.getElementById("report_card");

const print_report = document.getElementById("print_report");


// Temporary class and subject information for now...Will connect it to member 2 shared storage later
const class_data = {
    "Grade 1": ["Mathematics", "English Language", "Science"],
    "Grade 2": ["Mathematics", "English Language", "Science"],
    "Grade 3": ["Mathematics", "English Language", "Science"],
    "Grade 4": ["Mathematics", "English Language", "Science"],
    "Grade 5": ["Mathematics", "English Language", "Science"],
    "Grade 6": ["Mathematics", "English Language", "Science"]

    
};

// Temporary student records
const students = [
    {
        id: "ST001",
        name: "Student One",
        class: "Grade 4",
        subjects: ["Mathematics", "Science"]
    },
    {
        id: "ST002",
        name: "Student Two",
        class: "Grade 4",
        subjects: ["Mathematics", "English Language"]
    },
    {
        id: "ST003",
        name: "Student Three",
        class: "Grade 5",
        subjects: ["Mathematics", "Science"]
    }
];

// Load students into the report card dropdown
students.forEach(function(student) {

    const option = document.createElement("option");

    option.value = student.id;
    option.textContent = student.name;

    report_student.appendChild(option);

});

// Stores submitted student grades...temporary storage will connect to Local Storage later
let student_grades = JSON.parse(localStorage.getItem("student_grades")) || [];


class_dropdown.addEventListener("change", function() {

    // Grabbing the selected class
    const selected_class = class_dropdown.value;

    // Clear error message when teacher selects a class
    selection_error.textContent = "";

    // Getting the subjects for the class
    const subjects = class_data[selected_class];

    // Clearing the subject dropdown
    subject_dropdown.innerHTML = '<option value="">Choose a Subject</option>';
    if (!subjects) {
    return;
}
    // Adding the available subjects
    subjects.forEach(function(subject) {

        const option = document.createElement("option");

        option.value = subject;
        option.textContent = subject;

        subject_dropdown.appendChild(option);

    });

});

// Clear error when teacher selects a subject
subject_dropdown.addEventListener("change", function() {

    if (class_dropdown.value !== "" &&
        subject_dropdown.value !== "") {

        selection_error.textContent = "";

    }

});

const load_students = document.getElementById("load_students");

const student_list = document.getElementById("student_list");
const grade_student_list = document.getElementById("grade_student_list");
const selection_error = document.getElementById("selection_error");


load_students.addEventListener("click", function() {

    // Get the selected class and subject
    const selected_class = class_dropdown.value;
    const selected_subject = subject_dropdown.value;

    if (selected_class === "" || selected_subject === "") {

          selection_error.textContent =
        "Please select a class and subject before loading students.";
    return;
}

    // Clear the previous student list
    student_list.innerHTML = "";
    grade_student_list.innerHTML = "";

    // Find students matching the selected class and subject
    const filtered_students = students.filter(function(student) {
        return student.class === selected_class &&
               student.subjects.includes(selected_subject);
    });

    // Display a message if no students are found
    if (filtered_students.length === 0) {
        student_list.innerHTML = "<tr><td colspan='5'>No students found.</td></tr>";
        return;
    }

    
filtered_students.forEach(function(student) {

    // Create a row for the Student List table
    const student_row = document.createElement("tr");

    student_row.innerHTML = `
        <td>${student.id}</td>
        <td>${student.name}</td>
        <td>${student.class}</td>
    `;

    student_list.appendChild(student_row);


    // Create a row for the Grade Entry table
    const grade_row = document.createElement("tr");

    grade_row.innerHTML = `
        <td>${student.id}</td>
        <td>${student.name}</td>
        <td><input type="number" class="classwork" min="0" max="100"></td>
        <td><input type="number" class="test" min="0" max="100"></td>
        <td><input type="number" class="examination" min="0" max="100"></td>
    `;

    grade_student_list.appendChild(grade_row);

});

});


submit_grades.addEventListener("click", function() {

    // Get all the student rows in the grade table
    const rows = grade_student_list.querySelectorAll("tr");

    // Check whether students have been loaded
    if (rows.length === 0) {
        alert("Please load students first.");
        return;
    }

    // Check whether an academic term has been selected
    const selected_term = document.getElementById("term_dropdown").value;

    if (selected_term === "") {
        alert("Please select an academic term.");
        return;
    }

    // Temporary array for the grades being submitted...will connect to Local Storage later
    const new_grades = [];
    let valid = true;


    // Go through each student's row
    rows.forEach(function(row) {

        const classwork = row.querySelector(".classwork").value;
        const test = row.querySelector(".test").value;
        const examination = row.querySelector(".examination").value;

        // Check that all marks have been entered
        if (classwork === "" || test === "" || examination === "") {
            alert("Please enter all student marks.");
            valid = false;
            return;
        }

        // Check that marks are between 0 and 100
        if (
            Number(classwork) < 0 || Number(classwork) > 100 ||
            Number(test) < 0 || Number(test) > 100 ||
            Number(examination) < 0 || Number(examination) > 100
        ) {
            alert("Marks must be between 0 and 100.");
            valid = false;
            return;
        }

        // Get student information from the row
        const student_id = row.cells[0].textContent;
        const student_name = row.cells[1].textContent;

        // Create a grade record
        const grade_record = {
            student_id: student_id,
            student_name: student_name,
            class: class_dropdown.value,
            subject: subject_dropdown.value,
            term: selected_term,
            classwork: Number(classwork),
            test: Number(test),
            examination: Number(examination)
        };

        new_grades.push(grade_record);

    });

   // Saving the submitted grades
if (!valid) {
    return;
}

// Check whether each grade already exists
new_grades.forEach(function(new_grade) {

    const existing_grade = student_grades.find(function(grade) {

        return grade.student_id === new_grade.student_id &&
               grade.subject === new_grade.subject &&
               grade.term === new_grade.term;

    });

    // Update existing grade if found
    if (existing_grade) {

        Object.assign(existing_grade, new_grade);

    } else {

        // Otherwise add a new grade
        student_grades.push(new_grade);

    }

});

// Save updated grades to Local Storage
localStorage.setItem(
    "student_grades",
    JSON.stringify(student_grades)
);

alert("Grades submitted successfully!");

});


generate_report.addEventListener("click", function() {

    // Get the selected student ID
    const selected_student = report_student.value;

    // Check whether a student was selected
    if (selected_student === "") {
        alert("Please select a student.");
        return;
    }

    // Find the selected student's information
    const student = students.find(function(student) {
        return student.id === selected_student;
    });

    // Get the student's saved grades
    const student_results = student_grades.filter(function(grade) {
        return grade.student_id === selected_student;
    });

    // Check whether the student has any grades
    if (student_results.length === 0) {
        alert("No grades found for this student.");
        return;
    }

    // Calculate the average for each subject
    let total_average = 0;

    let report_content = "";

    student_results.forEach(function(grade) {

        const subject_average = (
            grade.classwork +
            grade.test +
            grade.examination
        ) / 3;

        total_average += subject_average;

        report_content += `
            <tr>
                <td>${grade.subject}</td>
                <td>${grade.term}</td>
                <td>${grade.classwork}</td>
                <td>${grade.test}</td>
                <td>${grade.examination}</td>
                <td>${subject_average.toFixed(2)}%</td>
            </tr>
        `;

    });

    // Calculate the overall average
    const overall_average = total_average / student_results.length;

    // Display the report card
    report_card.innerHTML = `
        <h3>VAZ PREPARATORY SCHOOL</h3>
        <h4>STUDENT REPORT CARD</h4>

        <p>Student Name: ${student.name}</p>
        <p>Student ID: ${student.id}</p>
        <p>Class: ${student.class}</p>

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

// Print the generated report card
print_report.addEventListener("click", function() {

    if (report_card.innerHTML === "<h3>Student Report Card</h3>") {
        alert("Please generate a report card first.");
        return;
    }

    window.print();

});

// TEACHER DASHBOARD NAVIGATION HIGHLIGHT

const teacherNavLinks = document.querySelectorAll(".nav-links a");

teacherNavLinks.forEach(function(link) {
    link.addEventListener("click", function() {

        // Only change the highlight for dashboard section links
        if (this.getAttribute("href").startsWith("#")) {

            // Remove the highlight from the previous link
            teacherNavLinks.forEach(function(navLink) {
                navLink.classList.remove("active");
            });

            // Highlight the selected link
            this.classList.add("active");
        }
    });
});
