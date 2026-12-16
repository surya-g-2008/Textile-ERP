
const adminButton = document.getElementById("adminBtn");
const userButton = document.getElementById("userBtn");

const loginForm = document.getElementById("loginForm");
const email = document.getElementById("email");
const password = document.getElementById("password");

const togglePassword = document.getElementById("togglePassword");
const loginButton = document.getElementById("loginBtn");
const message = document.getElementById("message");
const googleButton = document.getElementById("googleBtn");

let loginMode = "admin";

// SELECT LOGIN MODE
adminButton?.addEventListener("click", function () {
    loginMode = "admin";
    adminButton.classList.add("active");
    userButton?.classList.remove("active");
});

userButton?.addEventListener("click", function () {
    loginMode = "user";
    userButton.classList.add("active");
    adminButton?.classList.remove("active");
});

// SHOW / HIDE PASSWORD
togglePassword?.addEventListener("click", function () {
    password.type = password.type === "password" ? "text" : "password";
    togglePassword.textContent =
        password.type === "password" ? "Show" : "Hide";
});

// LOGIN API
loginForm?.addEventListener("submit", async function (event) {
    event.preventDefault();

    message.textContent = "";
    loginButton.disabled = true;
    loginButton.textContent = "Signing in...";

    try {
        const response = await fetch("/api/auth/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                email: email.value.trim(),
                password: password.value,
                login_mode: loginMode
            })
        });

        const data = await response.json();

        if (!response.ok) {
            message.style.color = "red";
            message.textContent = data.message || "Login failed.";
            return;
        }

        message.style.color = "green";
        message.textContent = "Login successful!";

        const dashboard = {
            admin: "/admin/dashboard",
            customer: "/user/home"
        };

        const destination = dashboard[data.user.role];

        if (destination) {
            window.location.href = destination;
        } else {
            message.style.color = "red";
            message.textContent = "Invalid user role.";
        }

    } catch (error) {
        console.error("Login error:", error);
        message.style.color = "red";
        message.textContent = "Unable to connect to server.";
    } finally {
        loginButton.disabled = false;
        loginButton.textContent = "Sign In";
    }
});

// GOOGLE SIGN-IN
googleButton?.addEventListener("click", function () {
    message.style.color = "#777";
    message.textContent = "Google Sign-In will be available soon.";
});
