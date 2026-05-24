// const API_URL = "http://localhost:8080/api";

const API_URL = "https://bankmanagementapi-springboot-1026895752040.europe-west1.run.app/api";

window.loadUserEntry = function () {
    // 1. Header Layout Sync
    // Ensure "My Bank" title is visible
    const headerTitle = document.getElementById("header-title");
    if (headerTitle) {
        headerTitle.textContent = "My Bank";
    }

    // Clear the right side of the header
    const headerContainer = document.getElementById("header-container");
    if (headerContainer) {
        headerContainer.innerHTML = '';
    }

    // 2. Render Split-Screen Body Layout into #content
    const content = document.getElementById("content");
    if (!content) return;

    content.style.display = 'flex';
    content.innerHTML = `
        <div class="ue-container">
            <div class="ue-left"></div>
            <div class="ue-right">
                <div class="ue-glass-card">
                    <h2>Customer Login</h2>
                    <div id="ue-login-alert" class="ue-alert"></div>
                    <form id="ue-login-form">
                        <div class="ue-form-group">
                            <label for="ue-account-number">Account Number</label>
                            <input type="text" id="ue-account-number" required minlength="12" placeholder="Enter your 12-digit account number">
                        </div>
                        <button type="submit" class="ue-submit-btn">Login to Account</button>
                    </form>
                </div>
            </div>
        </div>
    `;

    // 3. Vanilla JS Event Handling & API Call
    const loginForm = document.getElementById('ue-login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            const alertBox = document.getElementById('ue-login-alert');
            alertBox.className = 'ue-alert'; // reset classes

            const accountNumber = document.getElementById('ue-account-number').value;

            try {
                const response = await fetch(`${API_URL}/accounts/review/${accountNumber}`, {
                    method: 'GET',
                    headers: { 'Content-Type': 'application/json' }
                });

                if (response.ok) {
                    const userData = await response.json();

                    alertBox.textContent = `Login Successful! Welcome, ${userData.name || 'Customer'}. Redirecting...`;
                    alertBox.classList.add('success');

                    localStorage.setItem("loggedInUser", JSON.stringify(userData));

                    setTimeout(() => {
                        content.innerHTML = ''; // completely clear the landing view
                        if (window.loadCustomerDashboard) {
                            window.loadCustomerDashboard(userData);
                        }
                    }, 3000);
                } else {
                    alertBox.textContent = 'Invalid Account Number. Access Denied!';
                    alertBox.classList.add('error');
                }
            } catch (error) {
                console.error("Login Error:", error);
                alertBox.textContent = 'Error connecting to the server.';
                alertBox.classList.add('error');
            }
        });
    }
};

export default function UserEntry() {
    // Component initialization if needed.
    // The main flow is triggered via window.loadUserEntry()
}
