const users = [

{
username:"admin",
password:"admin123",
role:"admin"
},

{
username:"teacher1",
password:"teach123",
role:"teacher"
},

{
username:"viewer1",
password:"view123",
role:"viewer"
}

];

if(
!localStorage.getItem("users")
){

localStorage.setItem(
"users",
JSON.stringify(users)
);

}

