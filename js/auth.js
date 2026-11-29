function login(event){

event.preventDefault();

const username =
document.getElementById("username").value;

const password =
document.getElementById("password").value;

const users =
JSON.parse(
localStorage.getItem("users")
);

const user =
users.find(
u =>
u.username === username &&
u.password === password
);

if(!user){

alert("Invalid Username or Password");

return;

}

sessionStorage.setItem(
"currentUser",
JSON.stringify(user)
);

if(user.role === "admin"){
window.location.href =
"admin/dashboard.html";
}

if(user.role === "teacher"){
window.location.href =
"teacher/dashboard.html";
}

if(user.role === "viewer"){
window.location.href =
"viewer/dashboard.html";
}

}

