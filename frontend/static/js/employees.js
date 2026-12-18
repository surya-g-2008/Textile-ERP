
const API_URL = "/api/employees";

const employeeForm = document.getElementById("employeeForm");
const employeeModal = document.getElementById("employeeModal");
const employeeTable = document.getElementById("employeeTable");

const searchInput = document.getElementById("searchEmployee");
const departmentFilter = document.getElementById("departmentFilter");

let employeeData = {};

// ---------------- MODAL ----------------

function openModal() {
    employeeModal.classList.add("show");
}

function closeModal() {
    employeeModal.classList.remove("show");
    employeeForm.reset();
}

document.getElementById("openModal").addEventListener("click", openModal);
document.getElementById("closeModal").addEventListener("click", closeModal);
document.getElementById("cancelModal").addEventListener("click", closeModal);

// ---------------- ADD EMPLOYEE ----------------

employeeForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const employee = {
        employee_id: document.getElementById("employeeId").value.trim(),
        name: document.getElementById("employeeName").value.trim(),
        designation: document.getElementById("designation").value.trim(),
        department: document.getElementById("department").value,
        phone: document.getElementById("phone").value.trim(),
        email: document.getElementById("email").value.trim(),
        joining_date: document.getElementById("joiningDate").value,
        salary: document.getElementById("salary").value,
        status: document.getElementById("status").value,
        address: document.getElementById("address").value.trim()
    };

    const saveButton = document.getElementById("saveEmployee");
    saveButton.disabled = true;
    saveButton.textContent = "Saving...";

    try {
        const response = await fetch(`${API_URL}/add`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(employee)
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Unable to add employee");
        }

        alert(result.message);
        closeModal();
        await loadEmployees();

    } catch (error) {
        alert(error.message);
    } finally {
        saveButton.disabled = false;
        saveButton.textContent = "Save Employee";
    }
});

// ---------------- LOAD EMPLOYEES ----------------

async function loadEmployees() {
    employeeTable.innerHTML = `
        <tr>
            <td colspan="8" class="empty-message">
                Loading employees...
            </td>
        </tr>
    `;

    try {
        const response = await fetch(`${API_URL}/`);

        if (!response.ok) {
            throw new Error("Unable to load employees");
        }

        employeeData = await response.json();
        displayEmployees();

    } catch (error) {
        employeeTable.innerHTML = `
            <tr>
                <td colspan="8" class="empty-message">
                    ${error.message}
                </td>
            </tr>
        `;
    }
}

// ---------------- DISPLAY EMPLOYEES ----------------

function displayEmployees() {
    employeeTable.replaceChildren();

    const searchValue = searchInput.value.toLowerCase();
    const departmentValue = departmentFilter.value;

    const filteredEmployees = Object.entries(employeeData).filter(
        ([id, emp]) => {
            const matchesSearch =
                id.toLowerCase().includes(searchValue) ||
                emp.name.toLowerCase().includes(searchValue);

            const matchesDepartment =
                !departmentValue ||
                emp.department === departmentValue;

            return matchesSearch && matchesDepartment;
        }
    );

    // Update dashboard statistics
    const allEmployees = Object.values(employeeData);

    document.getElementById("totalEmployees").textContent =
        allEmployees.length;

    document.getElementById("totalDepartments").textContent =
        new Set(allEmployees.map(emp => emp.department)).size;

    document.getElementById("activeEmployees").textContent =
        allEmployees.filter(emp => emp.status === "Active").length;

    if (filteredEmployees.length === 0) {
        const row = document.createElement("tr");
        const cell = document.createElement("td");

        cell.colSpan = 8;
        cell.className = "empty-message";
        cell.textContent = "No employees found.";

        row.appendChild(cell);
        employeeTable.appendChild(row);
        return;
    }

    filteredEmployees.forEach(([id, emp]) => {
        const row = document.createElement("tr");

        function addCell(value) {
            const cell = document.createElement("td");
            cell.textContent = value || "-";
            row.appendChild(cell);
            return cell;
        }

        // Employee name and email
        const nameCell = document.createElement("td");
        row.appendChild(nameCell);
        const name = document.createElement("span");
        name.className = "employee-name";
        name.textContent = emp.name;

        const email = document.createElement("span");
        email.className = "employee-email";
        email.textContent = emp.email || "";

        nameCell.append(name, email);

        addCell(id);
        addCell(emp.designation);
        addCell(emp.department);
        addCell(emp.phone);
        addCell(emp.joining_date);

        // Status
        const statusCell = addCell("");
        const status = document.createElement("span");

        status.className = "status " + emp.status.toLowerCase();
        status.textContent = emp.status;

        statusCell.appendChild(status);

        // Actions
        const actionCell = addCell("");

        const statusSelect = document.createElement("select");
        ["Active", "Inactive"].forEach(value => {
            const option = document.createElement("option");
            option.value = value;
            option.textContent = value;
            statusSelect.appendChild(option);
        });

        statusSelect.value = emp.status;
        statusSelect.addEventListener("change", () => {
            updateStatus(id, statusSelect.value);
        });

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-btn";
        deleteButton.textContent = "Delete";
        deleteButton.addEventListener("click", () => {
            deleteEmployee(id);
        });

        actionCell.append(statusSelect, deleteButton);

        employeeTable.appendChild(row);
    });
}

// ---------------- UPDATE STATUS ----------------

async function updateStatus(id, status) {
    try {
        const response = await fetch(
            `${API_URL}/update/${encodeURIComponent(id)}`,
            {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ status })
            }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Unable to update status");
        }

        await loadEmployees();

    } catch (error) {
        alert(error.message);
        await loadEmployees();
    }
}

// ---------------- DELETE EMPLOYEE ----------------

async function deleteEmployee(id) {
    if (!confirm(`Delete employee ${id}?`)) return;

    try {
        const response = await fetch(
            `${API_URL}/delete/${encodeURIComponent(id)}`,
            { method: "DELETE" }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Unable to delete employee");
        }

        alert(result.message);
        await loadEmployees();

    } catch (error) {
        alert(error.message);
    }
}

// ---------------- SEARCH AND FILTER ----------------

searchInput.addEventListener("input", displayEmployees);
departmentFilter.addEventListener("change", displayEmployees);

// ---------------- INITIAL LOAD ----------------

loadEmployees();
