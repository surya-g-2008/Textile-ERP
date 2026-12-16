
document.addEventListener("DOMContentLoaded", function () {

    // INITIALIZE ICONS
    lucide.createIcons();

    // CURRENT DATE
    const currentDate = document.getElementById("currentDate");

    currentDate.textContent = new Date().toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });


    // MOBILE SIDEBAR
    const sidebar = document.getElementById("sidebar");
    const menuToggle = document.getElementById("menuToggle");

    menuToggle.addEventListener("click", function () {
        sidebar.classList.toggle("open");
    });


    // SIDEBAR MENU ACTIVE STATE
    document.querySelectorAll(".menu-item").forEach(item => {

        item.addEventListener("click", function (event) {
            event.preventDefault();

            document.querySelectorAll(".menu-item").forEach(link => {
                link.classList.remove("active");
            });

            this.classList.add("active");

            if (window.innerWidth <= 850) {
                sidebar.classList.remove("open");
            }

            const moduleName = this.querySelector("span").textContent;

            if (moduleName !== "Dashboard") {
                alert(moduleName + " module will be developed next.");
            }
        });

    });


    // SALES CHART
    const chartCanvas = document.getElementById("salesChart");

    const chartLabels = {
        week: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
        month: ["Week 1", "Week 2", "Week 3", "Week 4"],
        year: ["Jan", "Feb", "Mar", "Apr", "May", "Jun",
               "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
    };

    const chartValues = {
        week: [12000, 18000, 15000, 25000, 22000, 30000, 28000],
        month: [85000, 105000, 92000, 125000],
        year: [65000, 78000, 72000, 95000, 88000, 110000,
               105000, 120000, 115000, 135000, 128000, 150000]
    };

    const salesChart = new Chart(chartCanvas, {
        type: "line",

        data: {
            labels: chartLabels.month,

            datasets: [{
                label: "Revenue",
                data: chartValues.month,
                borderColor: "#2563eb",
                backgroundColor: "rgba(37, 99, 235, 0.10)",
                fill: true,
                tension: 0.4,
                borderWidth: 3,
                pointRadius: 4,
                pointBackgroundColor: "#2563eb"
            }]
        },

        options: {
            responsive: true,
            maintainAspectRatio: false,

            plugins: {
                legend: {
                    display: false
                }
            },

            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: value => "₹" + value.toLocaleString("en-IN")
                    },
                    grid: {
                        color: "#f1f5f9"
                    }
                },

                x: {
                    grid: {
                        display: false
                    }
                }
            }
        }
    });


    // CHART PERIOD FILTER
    document.getElementById("salesPeriod").addEventListener("change", function () {

        const period = this.value;

        salesChart.data.labels = chartLabels[period];
        salesChart.data.datasets[0].data = chartValues[period];

        salesChart.update();

    });


    // ORDER SEARCH
    const orderSearch = document.getElementById("orderSearch");

    orderSearch.addEventListener("input", function () {

        const searchValue = this.value.toLowerCase();

        document.querySelectorAll("#ordersTable tr").forEach(row => {

            const rowText = row.textContent.toLowerCase();

            row.style.display = rowText.includes(searchValue) ? "" : "none";

        });

    });


    // INVENTORY BUTTON
    document.querySelectorAll("[data-module]").forEach(button => {

        button.addEventListener("click", function () {
            alert(this.dataset.module + " module will be developed next.");
        });

    });


    // EXPORT ORDERS TO CSV
    document.getElementById("reportBtn").addEventListener("click", function () {

        const rows = [
            ["Order ID", "Customer", "Date", "Amount", "Status"]
        ];

        document.querySelectorAll("#ordersTable tr").forEach(row => {

            if (row.style.display === "none") return;

            const values = Array.from(row.querySelectorAll("td"))
                .map(cell => cell.innerText.trim());

            if (values.length) rows.push(values);

        });

        const csv = rows.map(row =>
            row.map(value => `"${value.replace(/"/g, '""')}"`).join(",")
        ).join("\n");

        const blob = new Blob(["\uFEFF" + csv], {
            type: "text/csv;charset=utf-8;"
        });

        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");

        link.href = url;
        link.download = "textile-erp-orders.csv";
        link.click();

        URL.revokeObjectURL(url);

    });


    // LOGOUT
    document.getElementById("logoutBtn").addEventListener("click", async function () {

        if (!confirm("Are you sure you want to logout?")) return;

        try {

            const response = await fetch("/api/auth/logout", {
                method: "POST"
            });

            if (response.ok) {
                window.location.href = "/";
            } else {
                alert("Logout failed. Please try again.");
            }

        } catch (error) {
            alert("Unable to connect to server.");
        }

    });

});
