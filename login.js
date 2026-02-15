const BIN_ID = "6813623e8960c979a59107ea";
const ACCESS_KEY = "$2a$10$bFQoj3R6EVGnY5HVwe.GeufVJbZxAQoMnnvemJ//NqjR1OGSd6wcC";
const API_URL = `https://api.jsonbin.io/v3/b/${BIN_ID}`;
const HEADERS = {
  "X-Access-Key": ACCESS_KEY,
  "Content-Type": "application/json",
  "X-Bin-Versioning": "false"
};

// Database operations for authentication
const authDB = {
    getCredentials: async () => {
        try {
            const response = await axios.get(API_URL, {
                headers: { "X-Access-Key": ACCESS_KEY }
            });
            return response.data.record.admin || {
                username: "Admin@",
                password: "1234"
            };
        } catch (error) {
            console.error("Error fetching credentials:", error);
            return {
                username: "Admin@",
                password: "1234"
            };
        }
    },

    verifyLogin: async (username, password) => {
        try {
            const credentials = await authDB.getCredentials();
            return username === credentials.username && password === credentials.password;
        } catch (error) {
            console.error("Login verification failed:", error);
            return false;
        }
    },

    updatePassword: async (newPassword) => {
        try {
            const currentData = await axios.get(API_URL, { headers: HEADERS });
            const updatedData = {
                ...currentData.data.record,
                admin: {
                    username: "Admin@",
                    password: newPassword
                }
            };
            
            await axios.put(API_URL, updatedData, { headers: HEADERS });
            return true;
        } catch (error) {
            console.error("Password update failed:", error);
            return false;
        }
    }
};

// Login Function
async function login() {
    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value;
    const errorElement = document.getElementById("error");
    const loginBtn = document.querySelector('.login-box button');

    // Clear previous errors
    errorElement.textContent = "";

    // Validate inputs
    if (!username || !password) {
        errorElement.textContent = "Please enter both username and password.";
        return;
    }

    try {
        // Show loading state
        loginBtn.disabled = true;
        loginBtn.textContent = "Logging in...";

        const isValid = await authDB.verifyLogin(username, password);
        
        if (isValid) {
            window.location.href = "admin.html";
        } else {
            errorElement.textContent = "Invalid username or password.";
        }
    } catch (error) {
        console.error("Login error:", error);
        errorElement.textContent = "Could not connect to server. Please try again later.";
    } finally {
        loginBtn.disabled = false;
        loginBtn.textContent = "Login";
    }
}

// Change Password Functions
const modal = document.getElementById("changePasswordModal");
const modalLink = document.getElementById("changePasswordLink");

function showChangePassword() {
    modal.style.display = "block";
}

function hideChangePassword() {
    modal.style.display = "none";
    document.getElementById("passwordError").textContent = "";
    document.getElementById("currentPassword").value = "";
    document.getElementById("newPassword").value = "";
    document.getElementById("confirmPassword").value = "";
}

async function changePassword() {
    const currentPassword = document.getElementById("currentPassword").value;
    const newPassword = document.getElementById("newPassword").value;
    const confirmPassword = document.getElementById("confirmPassword").value;
    const errorElement = document.getElementById("passwordError");
    const submitBtn = document.querySelector('.modal-footer button');

    errorElement.textContent = "";

    try {
        submitBtn.disabled = true;
        submitBtn.textContent = "Updating...";

        // Validate inputs
        if (newPassword !== confirmPassword) {
            errorElement.textContent = "New passwords don't match.";
            return;
        }

        if (newPassword.length < 4) {
            errorElement.textContent = "Password must be at least 4 characters.";
            return;
        }

        // Verify current password
        const credentials = await authDB.getCredentials();
        if (currentPassword !== credentials.password) {
            errorElement.textContent = "Current password is incorrect.";
            return;
        }

        // Update password
        const success = await authDB.updatePassword(newPassword);
        if (success) {
            hideChangePassword();
            alert("Password changed successfully!");
        } else {
            errorElement.textContent = "Failed to update password. Please try again.";
        }
    } catch (error) {
        console.error("Password change error:", error);
        errorElement.textContent = "Failed to connect to server. Please try again later.";
    } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = "Submit";
    }
}

// Initialize Event Listeners
document.addEventListener('DOMContentLoaded', () => {
    // Login form submit on Enter key
    document.getElementById('password').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            login();
        }
    });

    // Modal event listeners
    modalLink.addEventListener('click', (e) => {
        e.preventDefault();
        showChangePassword();
    });

    window.addEventListener('click', (event) => {
        if (event.target === modal) {
            hideChangePassword();
        }
    });
});

// Make functions available globally
window.login = login;
window.changePassword = changePassword;
window.showChangePassword = showChangePassword;
window.hideChangePassword = hideChangePassword;