
// VAZ PREPARATORY SCHOOL
// FINANCE MODULE


// Storage keys
const FEE_STORAGE_KEY = "vazFees";
const STUDENT_STORAGE_KEY = "vazStudents";

// Temporary demonstration students
const demoStudents = [
    { id: "DEMO-001", name: "John Brown", grade: "Grade 1" },
    { id: "DEMO-002", name: "Sarah Williams", grade: "Grade 2" },
    { id: "DEMO-003", name: "Michael Smith", grade: "Grade 3" },
    { id: "DEMO-004", name: "Grace Johnson", grade: "Grade 4" },
    { id: "DEMO-005", name: "Daniel Campbell", grade: "Grade 5" }
];

// Page elements
const feeForm = document.getElementById("feeForm");
const feeStudent = document.getElementById("feeStudent");
const feeType = document.getElementById("feeType");
const feeAmount = document.getElementById("feeAmount");
const feeTerm = document.getElementById("feeTerm");
const feeMessage = document.getElementById("feeMessage");
const feeTableBody = document.getElementById("feeTableBody");


// LOAD STUDENTS


function getStudents() {
    try {
        const savedStudents = JSON.parse(
            localStorage.getItem(STUDENT_STORAGE_KEY)
        );

        // Use registered students when available
        if (Array.isArray(savedStudents) && savedStudents.length > 0) {
            return savedStudents;
        }
    } catch (error) {
        console.error("Unable to load student records:", error);
    }

    // Use demonstration records until Student 3's registry is ready
    return demoStudents;
}

// Convert student information into a display name
function getStudentName(student) {
    return student.name ||
        student.fullName ||
        student.studentName ||
        [student.firstName, student.lastName].filter(Boolean).join(" ") ||
        "Unnamed Student";
}

// Populate the student dropdown
function loadStudentDropdown() {
    const students = getStudents();

    feeStudent.innerHTML = '<option value="">Select a student</option>';

    students.forEach(function(student, index) {
        const studentId =
            student.id ??
            student.studentId ??
            student.admissionNumber ??
            index;

        const option = document.createElement("option");

        option.value = String(studentId);
        option.textContent = getStudentName(student);

        feeStudent.appendChild(option);
    });
}


// LOAD SAVED FEES


function getSavedFees() {
    try {
        const savedFees = JSON.parse(
            localStorage.getItem(FEE_STORAGE_KEY) || "[]"
        );

        if (Array.isArray(savedFees)) {
            return savedFees;
        }

        console.error("Invalid fee storage format.");
    } catch (error) {
        console.error("Unable to load fee records:", error);
    }

    return [];
}


// DISPLAY FEE RECORDS


function displayFees() {
    const fees = getSavedFees();

    feeTableBody.innerHTML = "";

    if (fees.length === 0) {
        const row = document.createElement("tr");
        const cell = document.createElement("td");

        cell.colSpan = 5;
        cell.textContent = "No fee records have been assigned yet.";

        row.appendChild(cell);
        feeTableBody.appendChild(row);

        return;
    }

    fees.forEach(function(fee) {
        const row = document.createElement("tr");

        const values = [
            fee.studentName,
            fee.feeType,
            "J$" + Number(fee.amount).toLocaleString("en-JM", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
            }),
            fee.term,
            fee.dateAssigned
        ];

        values.forEach(function(value) {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        feeTableBody.appendChild(row);
    });
}

// ASSIGN A NEW FEE

feeForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const students = getStudents();

    const selectedStudent = students.find(function(student, index) {
        const studentId =
            student.id ??
            student.studentId ??
            student.admissionNumber ??
            index;

        return String(studentId) === feeStudent.value;
    });

    const amount = Number(feeAmount.value);

    if (!selectedStudent) {
        feeMessage.textContent = "Please select a valid student.";
        return;
    }

    if (!Number.isFinite(amount) || amount <= 0) {
        feeMessage.textContent = "Please enter a valid fee amount.";
        return;
    }

    const newFee = {
        id: Date.now(),
        studentId: feeStudent.value,
        studentName: getStudentName(selectedStudent),
        feeType: feeType.value,
        amount: amount,
        term: feeTerm.value,
        dateAssigned: new Date().toLocaleDateString("en-JM")
    };

    try {
        const fees = getSavedFees();

        fees.push(newFee);

        localStorage.setItem(
            FEE_STORAGE_KEY,
            JSON.stringify(fees)
        );

        feeMessage.textContent = "Fee assigned successfully!";

        feeForm.reset();

        displayFees();
        updateDashboard();

    } catch (error) {
        console.error("Unable to save fee:", error);
        feeMessage.textContent =
            "Unable to save the fee. Please try again.";
    }
});


// FINANCIAL DASHBOARD CALCULATIONS

function updateDashboard() {

    const fees = getSavedFees();
    const payments = getSavedPayments();

    // Only count payments linked to the correct fee and student
    const validPayments = payments.filter(function(payment) {
        return fees.some(function(fee) {
            return String(fee.id) === String(payment.feeId) &&
                String(fee.studentId) === String(payment.studentId);
        });
    });

    // Calculate total assigned fees
    const totalFees = fees.reduce(function(total, fee) {
        return total + Number(fee.amount || 0);
    }, 0);

    // Calculate verified payments
    const totalPayments = validPayments.reduce(function(total, payment) {
        return total + Number(payment.amount || 0);
    }, 0);

    // Calculate outstanding balance per fee
    const outstanding = fees.reduce(function(total, fee) {
        return total + getFeeBalance(fee);
    }, 0);

    document.getElementById("totalFees").textContent =
        formatCurrency(totalFees);

    document.getElementById("totalPayments").textContent =
        formatCurrency(totalPayments);

    document.getElementById("outstandingBalance").textContent =
        formatCurrency(outstanding);

    document.getElementById("paymentCount").textContent =
        validPayments.length;
}


// LOAD SAVED PAYMENTS

function getSavedPayments() {
    try {
        const savedPayments = JSON.parse(
            localStorage.getItem("vazPayments") || "[]"
        );

        if (Array.isArray(savedPayments)) {
            return savedPayments;
        }

        console.error("Invalid payment storage format.");

    } catch (error) {
        console.error("Unable to load payment records:", error);
    }

    return [];
}

 // PAYMENT MANAGEMENT

const paymentForm = document.getElementById("paymentForm");
const paymentFeeSelect = document.getElementById("paymentFee");
const paymentAmountInput = document.getElementById("paymentAmount");
const paymentMethodSelect = document.getElementById("paymentMethod");
const paymentMessage = document.getElementById("paymentMessage");
const paymentTableBody = document.getElementById("paymentTableBody");

// Selected fee information
const selectedStudentDisplay = document.getElementById("selectedStudent");
const selectedFeeTypeDisplay = document.getElementById("selectedFeeType");
const selectedFeeAmountDisplay = document.getElementById("selectedFeeAmount");
const selectedAmountPaidDisplay = document.getElementById("selectedAmountPaid");
const selectedBalanceDisplay = document.getElementById("selectedBalance");


// Calculate payments belonging to a specific fee
function getPaymentsForFee(fee) {
    return getSavedPayments().filter(function(payment) {
        return String(payment.feeId) === String(fee.id) &&
            String(payment.studentId) === String(fee.studentId);
    });
}


// Calculate the outstanding balance of one fee
function getFeeBalance(fee) {
    const payments = getPaymentsForFee(fee);

    const amountPaid = payments.reduce(function(total, payment) {
        return total + Number(payment.amount || 0);
    }, 0);

    return Math.max(0, Number(fee.amount) - amountPaid);
}


// Format Jamaican currency
function formatCurrency(amount) {
    return "J$" + Number(amount).toLocaleString("en-JM", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
}


// Load fees that still have outstanding balances
function loadPaymentFeeDropdown() {
    const fees = getSavedFees();

    paymentFeeSelect.innerHTML =
        '<option value="">Select an assigned fee</option>';

    fees.forEach(function(fee) {
        const balance = getFeeBalance(fee);

        // Do not display fully paid fees
        if (balance <= 0) {
            return;
        }

        const option = document.createElement("option");

        option.value = String(fee.id);

        option.textContent =
            fee.studentName + " - " +
            fee.feeType + " - " +
            "Balance: " + formatCurrency(balance);

        paymentFeeSelect.appendChild(option);
    });
}


// Find the selected fee record
function getSelectedFee() {
    return getSavedFees().find(function(fee) {
        return String(fee.id) === paymentFeeSelect.value;
    });
}


// Display information about the selected fee
function displaySelectedFee() {
    const fee = getSelectedFee();

    if (!fee) {
        selectedStudentDisplay.textContent = "Not selected";
        selectedFeeTypeDisplay.textContent = "Not selected";
        selectedFeeAmountDisplay.textContent = "J$0.00";
        selectedAmountPaidDisplay.textContent = "J$0.00";
        selectedBalanceDisplay.textContent = "J$0.00";

        paymentAmountInput.removeAttribute("max");
        return;
    }

    const payments = getPaymentsForFee(fee);

    const amountPaid = payments.reduce(function(total, payment) {
        return total + Number(payment.amount || 0);
    }, 0);

    const balance = getFeeBalance(fee);

    selectedStudentDisplay.textContent = fee.studentName;
    selectedFeeTypeDisplay.textContent = fee.feeType;
    selectedFeeAmountDisplay.textContent = formatCurrency(fee.amount);
    selectedAmountPaidDisplay.textContent = formatCurrency(amountPaid);
    selectedBalanceDisplay.textContent = formatCurrency(balance);

    paymentAmountInput.max = balance.toFixed(2);
}


// Display payment history
function displayPaymentHistory() {
    const fees = getSavedFees();
    const payments = getSavedPayments();

    paymentTableBody.innerHTML = "";

    // Only display payments linked to an existing fee
    const validPayments = payments.filter(function(payment) {
        return fees.some(function(fee) {
            return String(fee.id) === String(payment.feeId) &&
                String(fee.studentId) === String(payment.studentId);
        });
    });

    if (validPayments.length === 0) {
        const row = document.createElement("tr");
        const cell = document.createElement("td");

        cell.colSpan = 5;
        cell.textContent = "No payments have been recorded yet.";

        row.appendChild(cell);
        paymentTableBody.appendChild(row);

        return;
    }

    validPayments.forEach(function(payment) {
        const fee = fees.find(function(item) {
            return String(item.id) === String(payment.feeId);
        });

        const row = document.createElement("tr");

        const values = [
            fee.studentName,
            fee.feeType,
            formatCurrency(payment.amount),
            payment.paymentMethod,
            payment.datePaid
        ];

        values.forEach(function(value) {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        paymentTableBody.appendChild(row);
    });
}


// Update selected fee when dropdown changes
paymentFeeSelect.addEventListener("change", function() {
    paymentMessage.textContent = "";
    displaySelectedFee();
});


// Record a payment
paymentForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const selectedFee = getSelectedFee();
    const amount = Number(paymentAmountInput.value);
    const paymentMethod = paymentMethodSelect.value;

    if (!selectedFee) {
        paymentMessage.textContent =
            "Please select a valid fee record.";
        return;
    }

    if (!Number.isFinite(amount) || amount <= 0) {
        paymentMessage.textContent =
            "Please enter a valid payment amount.";
        return;
    }

    const outstanding = getFeeBalance(selectedFee);

    if (outstanding <= 0) {
        paymentMessage.textContent =
            "This fee has already been paid in full.";
        return;
    }

    if (amount > outstanding) {
        paymentMessage.textContent =
            "Payment exceeds the outstanding balance of " +
            formatCurrency(outstanding) + ".";
        return;
    }

    if (!paymentMethod) {
        paymentMessage.textContent =
            "Please select a payment method.";
        return;
    }

    // Link payment to the exact selected fee and student
    const newPayment = {
        id: Date.now(),
        feeId: selectedFee.id,
        studentId: selectedFee.studentId,
        studentName: selectedFee.studentName,
        amount: amount,
        paymentMethod: paymentMethod,
        datePaid: new Date().toLocaleDateString("en-JM")
    };

    try {
        const payments = getSavedPayments();

        payments.push(newPayment);

        localStorage.setItem(
            "vazPayments",
            JSON.stringify(payments)
        );

        paymentMessage.textContent =
            "Payment recorded successfully!";

        paymentForm.reset();

        displaySelectedFee();
        loadPaymentFeeDropdown();
        displayPaymentHistory();
        updateDashboard();

    } catch (error) {
        console.error("Unable to save payment:", error);

        paymentMessage.textContent =
            "Unable to save payment. Please try again.";
    }
});

// ==========================================
// SEARCH FINANCIAL RECORDS
// ==========================================

const searchStudent = document.getElementById("searchStudent");
const searchRecordType = document.getElementById("searchRecordType");
const searchTerm = document.getElementById("searchTerm");
const searchFeeType = document.getElementById("searchFeeType");

const searchRecordsBtn = document.getElementById("searchRecordsBtn");
const clearSearchBtn = document.getElementById("clearSearchBtn");
const searchResultsBody = document.getElementById("searchResultsBody");


// Perform financial record search
function searchFinancialRecords() {

    const studentQuery = searchStudent.value.trim().toLowerCase();
    const recordType = searchRecordType.value;
    const selectedTerm = searchTerm.value;
    const selectedFeeType = searchFeeType.value;

    const fees = getSavedFees();
    const payments = getSavedPayments();

    const results = [];

    // Search assigned fees
    if (recordType === "all" || recordType === "fees") {

        fees.forEach(function(fee) {

            const matchesStudent =
                fee.studentName.toLowerCase().includes(studentQuery);

            const matchesTerm =
                selectedTerm === "all" || fee.term === selectedTerm;

            const matchesFeeType =
                selectedFeeType === "all" || fee.feeType === selectedFeeType;

            if (matchesStudent && matchesTerm && matchesFeeType) {

                results.push({
                    student: fee.studentName,
                    type: "Assigned Fee",
                    feeType: fee.feeType,
                    amount: fee.amount,
                    term: fee.term,
                    date: fee.dateAssigned,
                    status: getFeeBalance(fee) === 0
                        ? "Fully Paid"
                        : getFeeBalance(fee) < Number(fee.amount)
                            ? "Partially Paid"
                            : "Unpaid"
                });
            }
        });
    }

    // Search recorded payments
    if (recordType === "all" || recordType === "payments") {

        payments.forEach(function(payment) {

            const fee = fees.find(function(item) {
                return String(item.id) === String(payment.feeId) &&
                    String(item.studentId) === String(payment.studentId);
            });

            if (!fee) return;

            const matchesStudent =
                fee.studentName.toLowerCase().includes(studentQuery);

            const matchesTerm =
                selectedTerm === "all" || fee.term === selectedTerm;

            const matchesFeeType =
                selectedFeeType === "all" || fee.feeType === selectedFeeType;

            if (matchesStudent && matchesTerm && matchesFeeType) {

                results.push({
                    student: fee.studentName,
                    type: "Payment",
                    feeType: fee.feeType,
                    amount: payment.amount,
                    term: fee.term,
                    date: payment.datePaid,
                    status: "Recorded"
                });
            }
        });
    }

    displaySearchResults(results);
}


// Display search results
function displaySearchResults(results) {

    searchResultsBody.innerHTML = "";

    if (results.length === 0) {

        const row = document.createElement("tr");
        const cell = document.createElement("td");

        cell.colSpan = 7;
        cell.textContent = "No matching financial records found.";

        row.appendChild(cell);
        searchResultsBody.appendChild(row);

        return;
    }

    results.forEach(function(record) {

        const row = document.createElement("tr");

        const values = [
            record.student,
            record.type,
            record.feeType,
            formatCurrency(record.amount),
            record.term,
            record.date,
            record.status
        ];

        values.forEach(function(value) {

            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);

        });

        searchResultsBody.appendChild(row);

    });
}


// Search button
searchRecordsBtn.addEventListener("click", searchFinancialRecords);


// Clear search filters
clearSearchBtn.addEventListener("click", function() {

    searchStudent.value = "";
    searchRecordType.value = "all";
    searchTerm.value = "all";
    searchFeeType.value = "all";

    searchResultsBody.innerHTML = `
        <tr>
            <td colspan="7">Enter your search criteria.</td>
        </tr>
    `;

});

// ==========================================
// FINANCIAL REPORTS
// ==========================================

const reportTotalFees = document.getElementById("reportTotalFees");
const reportTotalPayments = document.getElementById("reportTotalPayments");
const reportOutstanding = document.getElementById("reportOutstanding");
const reportPaymentCount = document.getElementById("reportPaymentCount");

const generateReportBtn = document.getElementById("generateReportBtn");
const printReportBtn = document.getElementById("printReportBtn");

const reportTableBody = document.getElementById("reportTableBody");
const reportDate = document.getElementById("reportDate");


// Generate financial report
function generateFinancialReport() {

    const fees = getSavedFees();
    const payments = getSavedPayments();

    const validPayments = payments.filter(function(payment) {
        return fees.some(function(fee) {
            return String(fee.id) === String(payment.feeId) &&
                String(fee.studentId) === String(payment.studentId);
        });
    });

    const totalFees = fees.reduce(function(total, fee) {
        return total + Number(fee.amount || 0);
    }, 0);

    const totalPayments = validPayments.reduce(function(total, payment) {
        return total + Number(payment.amount || 0);
    }, 0);

    const outstanding = fees.reduce(function(total, fee) {
        return total + getFeeBalance(fee);
    }, 0);

    reportTotalFees.textContent = formatCurrency(totalFees);
    reportTotalPayments.textContent = formatCurrency(totalPayments);
    reportOutstanding.textContent = formatCurrency(outstanding);
    reportPaymentCount.textContent = validPayments.length;

    reportDate.textContent =
        "Report generated: " + new Date().toLocaleDateString("en-JM");

    reportTableBody.innerHTML = "";

    if (fees.length === 0) {
        const row = document.createElement("tr");
        const cell = document.createElement("td");

        cell.colSpan = 6;
        cell.textContent = "No financial records available.";

        row.appendChild(cell);
        reportTableBody.appendChild(row);

        return;
    }

    fees.forEach(function(fee) {

        const amountPaid = getPaymentsForFee(fee).reduce(
            function(total, payment) {
                return total + Number(payment.amount || 0);
            },
            0
        );

        const outstandingBalance = getFeeBalance(fee);

        const row = document.createElement("tr");

        const values = [
            fee.studentName,
            fee.feeType,
            formatCurrency(fee.amount),
            formatCurrency(amountPaid),
            formatCurrency(outstandingBalance),
            fee.term
        ];

        values.forEach(function(value) {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        reportTableBody.appendChild(row);

    });
}


// Generate report button
generateReportBtn.addEventListener("click", generateFinancialReport);


// Print report button
printReportBtn.addEventListener("click", function() {

    generateFinancialReport();

    window.print();

});

// INITIALISE FINANCE MODULE

loadStudentDropdown();
displayFees();
loadPaymentFeeDropdown();
displaySelectedFee();
displayPaymentHistory();
updateDashboard();

