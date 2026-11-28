const form = document.getElementById("student-form");
const table = document.getElementById("students-table-body");
const message = document.getElementById("form-message");
const search = document.getElementById("search-input");
const total = document.getElementById("total-students");
const active = document.getElementById("active-students");
const inactive = document.getElementById("inactive-students");

const submitButton = document.getElementById("submit-button");
const resetButton = document.getElementById("reset-button");

const heading = document.getElementById("form-heading");
const editIndex = document.getElementById("edit-index");

let students = JSON.parse(localStorage.getItem("students")) || [];

form.addEventListener("submit", function (event) {
    event.preventDefault();

    let id = document.getElementById("student-id").value.trim();
    let firstName = document.getElementById("first-name").value.trim();
    let lastName = document.getElementById("last-name").value.trim();
    let dob = document.getElementById("date-of-birth").value;
    let gender = document.getElementById("gender").value;
    let grade = document.getElementById("grade").value;
    let parentName = document.getElementById("parent-name").value.trim();
    let contact = document.getElementById("parent-contact").value.trim();
    let status = document.getElementById("status").value;

    
    for (let i = 0; i < students.length; i++) {
        if (students[i].id === id && String(i) !== editIndex.value) {
            message.textContent = "Student ID already exists.";
            message.style.color = "red";
            return;
        }
    }

    let student = {
        id: id,
        firstName: firstName,
        lastName: lastName,
        dob: dob,
        gender: gender,
        grade: grade,
        parentName: parentName,
        contact: contact,
        status: status
    };

    if (editIndex.value === "") {
        students.push(student);
        message.textContent = "Student has been registered successfully.";
    } else {
        students[editIndex.value] = student;
        message.textContent = "Student profile has been updated.";
    }
    message.style.color = "green";

    localStorage.setItem("students", JSON.stringify(students));
    search.value = "";
    displayStudents();

    form.reset();
    editIndex.value = "";
    heading.textContent = "Register New Student";
    submitButton.textContent = "Register Student";
});


function renderRows(list) {
    table.innerHTML = "";

    if (list.length === 0) {
        table.innerHTML = `
            <tr>
                <td colspan="10" class="no-data">No students found.</td>
            </tr>
        `;
        return;
    }

    for (let i = 0; i < list.length; i++) {
        let student = list[i].student;
        let index = list[i].index;

        let row = document.createElement("tr");
        row.innerHTML = `
            <td>${student.id}</td>
            <td>${student.firstName}</td>
            <td>${student.lastName}</td>
            <td>${student.dob}</td>
            <td>${student.gender}</td>
            <td>${student.grade}</td>
            <td>${student.parentName}</td>
            <td>${student.contact}</td>
            <td>${student.status}</td>
            <td>
                <button type="button" onclick="editStudent(${index})">Edit</button>
                <button type="button" onclick="deleteStudent(${index})">Delete</button>
            </td>
        `;
        table.appendChild(row);
    }
}

function displayStudents() {
    let totalCount = 0;
    let activeCount = 0;
    let inactiveCount = 0;
    let list = [];

    for (let i = 0; i < students.length; i++) {
        totalCount++;

        if (students[i].status === "active") {
            activeCount++;
        } else if (students[i].status === "inactive") {
            inactiveCount++;
        }

        list.push({ student: students[i], index: i });
    }

    renderRows(list);

    total.textContent = totalCount;
    active.textContent = activeCount;
    inactive.textContent = inactiveCount;

    if (students.length === 0) {
        table.innerHTML = `
            <tr>
                <td colspan="10" class="no-data">No students have been registered as yet.</td>
            </tr>
        `;
    }
}

function editStudent(index) {
    let student = students[index];

    document.getElementById("student-id").value = student.id;
    document.getElementById("first-name").value = student.firstName;
    document.getElementById("last-name").value = student.lastName;
    document.getElementById("date-of-birth").value = student.dob;
    document.getElementById("gender").value = student.gender;
    document.getElementById("grade").value = student.grade;
    document.getElementById("parent-name").value = student.parentName;
    document.getElementById("parent-contact").value = student.contact;
    document.getElementById("status").value = student.status;

    editIndex.value = index;

    heading.textContent = "Update Student Information";
    submitButton.textContent = "Update Student";
    message.textContent = "";

    form.scrollIntoView({ behavior: "smooth" });
}

function deleteStudent(index) {
    let confirmDelete = confirm("Are you sure you want to delete this student?");

    if (confirmDelete === true) {
        students.splice(index, 1);
        localStorage.setItem("students", JSON.stringify(students));

        
        if (editIndex.value !== "") {
            form.reset();
            editIndex.value = "";
            heading.textContent = "Register New Student";
            submitButton.textContent = "Register Student";
        }

        search.value = "";
        displayStudents();
    }
}

resetButton.addEventListener("click", function () {
    form.reset();
    editIndex.value = "";
    heading.textContent = "Register New Student";
    submitButton.textContent = "Register Student";
    message.textContent = "";
});

search.addEventListener("input", function () {
    let searchValue = search.value.toLowerCase().trim();
    let results = [];

    for (let i = 0; i < students.length; i++) {
        let student = students[i];
        let fullName = student.firstName + " " + student.lastName;

        if (
            student.id.toLowerCase().includes(searchValue) ||
            fullName.toLowerCase().includes(searchValue) ||
            student.grade.toLowerCase().includes(searchValue)
        ) {
            results.push({ student: student, index: i });
        }
    }

    renderRows(results);
});

displayStudents();