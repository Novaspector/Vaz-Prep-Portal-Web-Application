
 // VAZ PREPARATORY SCHOOL
 // AUTHENTICATION AND SESSION MANAGEMENT

const SESSION_KEY = "vazCurrentUser";

// LOGIN
function login(event) {
    event.preventDefault();

    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value;

    // Retrieve registered users
    const users = JSON.parse(localStorage.getItem("users") || "[]");

    // Find matching account
    const user = users.find(
        u => u.username === username && u.password === password
    );

    if (!user) {
        alert("Invalid Username or Password");
        return;
    }

    // Save logged-in user
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(user));

    // Redirect according to role
    if (user.role === "admin") {
        window.location.href = "admin/dashboard.html";
    } 
    else if (user.role === "teacher") {
        window.location.href = "teacher/teacher.html";
    } 
    else if (user.role === "viewer") {
        window.location.href = "viewer/dashboard.html";
    } 
    else {
        alert("Your account does not have a valid role.");
        sessionStorage.removeItem(SESSION_KEY);
    }
}

// LOGOUT
function logout() {
    sessionStorage.removeItem(SESSION_KEY);
    window.location.href = "../login.html";
}

// CHECK LOGIN AND USER ROLE
function checkAccess(requiredRole) {
    const currentUser = JSON.parse(
        sessionStorage.getItem(SESSION_KEY) || "null"
    );

    if (!currentUser) {
        window.location.href = "../login.html";
        return false;
    }

    if (requiredRole && currentUser.role !== requiredRole) {
        alert("Access denied. You do not have permission to view this page.");
        window.location.href = "../login.html";
        return false;
    }

    return true;
}

