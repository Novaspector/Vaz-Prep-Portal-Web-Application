# Vaz Preparatory School Portal

A responsive, interactive school website and portal developed for **Vaz Preparatory School**, located at 11½ Dunoon Road, Kingston 2, Jamaica.

This project was developed as part of the **CIT2011 – Web Programming** group assignment at the University of Technology, Jamaica.

The application provides a public-facing school website alongside role-based dashboards for administrators, teachers, and general authorised users.

---

## Project Overview

The Vaz Preparatory School Portal is designed to demonstrate how a school can manage student information, academic records, and financial information through one centralised platform.

The application uses HTML5, CSS3, and vanilla JavaScript. Browser `localStorage` and `sessionStorage` are used to simulate persistent database functionality without requiring a backend server.

## Main Features

### 1. Public School Website
- Home page with school information and navigation.
- About Us page containing school background and information.
- Contact Us page with a validated contact form.
- Portal login page for authorised users.

### 2. Administrator Dashboard
- Register new students.
- View the student registry.
- Update existing student information.
- Delete student records.
- Search and manage student information.
- Access administrative and financial management functions.

### 3. Teacher Dashboard
- Access the teacher workspace.
- View student and academic information.
- Work with assigned subjects and student lists.
- Enter and manage academic assessment records.
- Support report card generation.

### 4. Financial Management Module
- Assign fees to students.
- Track student fee balances.
- Record payments.
- Support partial and full payments.
- Display outstanding balances.
- Search financial records.
- Generate and print financial reports.

### 5. General User / Viewer Dashboard
- View student profiles.
- Search school records.
- View academic grades and assessment information.
- View student financial statements.
- Access school reporting information.
- Read-only access to displayed records.

Viewer accounts cannot edit or delete school records.

---

## User Roles and Access

| User Role | Main Responsibilities |
|---|---|
| Administrator | Student registration, student record management, and financial administration |
| Teacher | Subject-related workflows, academic records, and report cards |
| Viewer | Read-only access to student profiles, academic records, financial statements, and reports |

### Demonstration Login Accounts

The following accounts are provided for testing:

| Role | Username | Password |
|---|---|---|
| Administrator | admin | admin123 |
| Teacher | teacher1 | teach123 |
| Viewer | viewer1 | view123 |

All users access the application through the same login page. After successful authentication, the system redirects each user to the dashboard associated with their assigned role.

**Important:** These are demonstration credentials for an academic frontend project. They are not suitable for a production school system.

---

## Technologies Used

- **HTML5** – Website structure and semantic elements.
- **CSS3** – Styling, layouts, Flexbox, Grid, and responsive design.
- **JavaScript** – Authentication, validation, application logic, and dynamic content.
- **localStorage** – Persistent browser-based storage for application records.
- **sessionStorage** – Current user session information.
- **Git and GitHub** – Version control and collaborative development.
- **Visual Studio Code** – Development environment.

No backend server or external database is required for the demonstration.

---

## Project Structure

The project is organised into separate folders to keep the application manageable.

```text
Vaz-Prep-Portal-Web-Application/
│
├── index.html
├── about.html
├── contact.html
├── login.html
├── README.md
│
├── admin/
│   ├── dashboard.html
│   ├── style.css
│   └── admin.js
│
├── teacher/
│   ├── teacher.html
│   ├── teacher.css
│   └── teacher.js
│
├── finance/
│   ├── finance.html
│   ├── finance.css
│   └── finance.js
│
├── viewer/
│   ├── dashboard.html
│   ├── viewer.css
│   └── viewer.js
│
├── css/
│   ├── style.css
│   └── responsive.css
│
├── js/
│   ├── main.js
│   ├── auth.js
│   └── storage.js
│
└── images/
    └── logo.jpg
```

*Note: This is the intended project structure. Update the file list if your final repository contains additional files or different filenames.*

---

## Data Storage

The application uses browser storage to simulate a database.

| Storage Key | Purpose |
|---|---|
| `users` | Stores demonstration user accounts |
| `vazCurrentUser` | Stores the currently authenticated user session |
| `vazStudents` | Stores student information |
| `vazGrades` | Stores academic and assessment records |
| `vazFees` | Stores assigned student fees |
| `vazPayments` | Stores student payment transactions |

The modules use shared storage keys to ensure that student, academic, and financial information can be accessed across the application.

---

## Installation and Setup

### Requirements
- Visual Studio Code.
- A modern web browser such as Google Chrome.
- The Live Server extension for Visual Studio Code.
- Git, if cloning the repository.

### Running the Project

1. Clone or download the project repository.
2. Open the project folder in Visual Studio Code.
3. Install the Live Server extension if it is not already installed.
4. Open `index.html`.
5. Right-click the file and select **Open with Live Server**.
6. Navigate to the Portal Login page.
7. Sign in using one of the demonstration accounts.

The application will run locally in the browser.

---

## Authentication and Permissions

The portal uses a unified login system.

After a user enters their credentials, JavaScript checks the stored user records and identifies their assigned role.

The user is then redirected to the appropriate dashboard.

- Administrators access administrative functions.
- Teachers access academic functions.
- Viewers access read-only information.

The project demonstrates frontend role-based access and browser storage. Since it does not use a backend authentication service, its credentials and browser data are not secured to production standards.

---

## Responsive Design

The website is designed to work across different screen sizes, including:

- Desktop computers.
- Laptop computers.
- Tablets.
- Mobile phones.

CSS media queries, Flexbox, and CSS Grid are used to support responsive layouts.

---

## Development Team

| Team Member | Student ID | Project Role |
|---|---|---|
| Richard Carr | 2305843 | UI/UX and Core Master Layout Architect |Financial Accounting and Reporting Engineer
| Alyssa Atkinson  | 2505916 | Authentication and State Database Manager |
| Kemani Williams | 2303866 | Administrative Interface Developer |
| Danyl Morris | 2307222| Instructor Workflow Specialist |


**Programme:** BSc Computing and Information Technology  
**Institution:** University of Technology, Jamaica  
**Course:** CIT2011 – Web Programming  


---

## Project Links

- **GitHub Repository:** https://github.com/Novaspector/Vaz-Prep-Portal-Web-Application
- **Live Website:** https://novaspector.github.io/Vaz-Prep-Portal-Web-Application/

---

## Academic Project Disclaimer

This application was developed for educational and demonstration purposes as part of the CIT2011 Web Programming group assignment.

It demonstrates frontend web development, dynamic content rendering, form validation, browser-based data storage, authentication workflows, role-based interfaces, and responsive web design.

The application is not intended to replace a production school management system with secure server-side authentication and database infrastructure.

---

© 2026 Vaz Preparatory School Portal Project.