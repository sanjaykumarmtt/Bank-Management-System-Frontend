const content = document.getElementById("content");
//const API_URL = "http://localhost:8080/api";        
  const API_URL = "https://bankmanagementapi-springboot-1026895752040.europe-west1.run.app/api";              
const defaultLandingHTML = `
    <div class="content-left">
        <div id="register-card" class="glass-card active">
            <h2>Manager Registration</h2>
            <div id="register-alert" class="alert-banner"></div>
            <form id="register-form">
                <div class="form-group">
                    <label for="reg-name">Name</label>
                    <input type="text" id="reg-name" required minlength="4" placeholder="Enter your name">
                </div>
                <div class="form-group">
                    <label for="reg-email">Email</label>
                    <input type="email" id="reg-email" required placeholder="Enter your email">
                </div>
                <div class="form-group">
                    <label for="reg-mobile">Mobile</label>
                    <input type="tel" id="reg-mobile" required pattern="[0-9]{10}" title="Exactly 10 digits required" placeholder="10-digit mobile number">
                </div>
                <div class="form-group">
                    <label for="reg-password">Password</label>
                    <input type="password" id="reg-password" required minlength="8" placeholder="Enter a strong password">
                </div>
                <button type="submit" class="submit-btn">Register as Manager</button>
            </form>
        </div>
        
        <div id="login-card" class="glass-card">
            <h2>Manager Login</h2>
            <div id="login-alert" class="alert-banner"></div>
            <form id="login-form">
                <div class="form-group">
                    <label for="login-email">Email</label>
                    <input type="email" id="login-email" required placeholder="Enter your email">
                </div>
                <div class="form-group">
                    <label for="login-password">Password</label>
                    <input type="password" id="login-password" required placeholder="Enter your password">
                </div>
                <button type="submit" class="submit-btn">Login to Portal</button>
            </form>
        </div>

        <div id="user-login-card" class="glass-card">
            <h2>User Login</h2>
            <div id="user-login-alert" class="alert-banner"></div>
            <form id="user-login-form">
                <div class="form-group">
                    <label for="user-account-number">Account Number</label>
                    <input type="text" id="user-account-number" required minlength="12" placeholder="Enter your 12-digit account number">
                </div>
                <button type="submit" class="submit-btn">Login as Customer</button>
            </form>
        </div>
    </div>
    <div class="content-right"></div>
`;

function attachLandingListeners() {
    const registerForm = document.getElementById('register-form');
    const loginForm = document.getElementById('login-form');
    const userLoginForm = document.getElementById('user-login-form');

    if (registerForm) {
        registerForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const alertBox = document.getElementById('register-alert');
            alertBox.className = 'alert-banner';

            const name = document.getElementById('reg-name').value;
            const email = document.getElementById('reg-email').value;
            const mobileNo = document.getElementById('reg-mobile').value;
            const password = document.getElementById('reg-password').value;

            console.log({ name, email, mobileNo, password });
// {
//   "name": "Kumar s",
//   "password": "Kumar@03",
//   "dob": 22,
//   "email": "kumar@gmail.com",
//   "mobileNo": "6911082984"
//}
            try {
                const response = await fetch(API_URL + `/auth/signup`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ name, email, mobileNo, password })
                });

                if (response.ok) {
                    alertBox.textContent = 'Registration successful!';
                    alertBox.classList.add('success');
                    registerForm.reset();
                } else {
                    const data = await response.json();
                    alertBox.textContent = data.message || 'Registration failed.';
                    alertBox.classList.add('error');
                }
            } catch (error) {
                alertBox.textContent = 'Error connecting to the server.';
                alertBox.classList.add('error');
            }
        });
    }

    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const alertBox = document.getElementById('login-alert');
            alertBox.className = 'alert-banner';

            const email = document.getElementById('login-email').value;
            const password = document.getElementById('login-password').value;

            try {
                const response = await fetch(API_URL + `/auth/signin`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email, password })
                });

                if (response.ok) {
                    const data = await response.text();
                    console.log(data);
                    alertBox.textContent = 'Login successful!';
                    alertBox.classList.add('success');

                    localStorage.setItem("loggedInManager", "true");

                    setTimeout(() => {
                        if (window.loadManagerDashboard) {
                            window.loadManagerDashboard();
                        }
                    }, 2000);
                } else {
                    const data = await response.text();
                    alertBox.textContent = data || 'Invalid credentials.';
                    alertBox.classList.add('error');
                }
            } catch (error) {
                alertBox.textContent = 'Error connecting to the server.';
                alertBox.classList.add('error');
            }
        });
    }

    if (userLoginForm) {
        userLoginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const alertBox = document.getElementById('user-login-alert');
            alertBox.className = 'alert-banner';

            const accountNumber = document.getElementById('user-account-number').value;

            try {
                const response = await fetch(API_URL + `/accounts/review/` + accountNumber, {
                    method: 'GET',
                    headers: { 'Content-Type': 'application/json' }
                });

                if (response.ok) {
                    const data = await response.json();
                    alertBox.textContent = `Login Successful! Welcome, ${data.name || 'Customer'}. Redirecting...`;
                    alertBox.classList.add('success');

                    localStorage.setItem("loggedInUser", JSON.stringify(data));

                    setTimeout(() => {
                        if (window.loadCustomerDashboard) {
                            window.loadCustomerDashboard(data);
                        }
                    }, 2000);
                } else {
                    alertBox.textContent = 'Invalid Account Number. Access Denied!';
                    alertBox.classList.add('error');
                }
            } catch (error) {
                alertBox.textContent = 'Error connecting to the server.';
                alertBox.classList.add('error');
            }
        });
    }
}

// Global function to toggle forms
window.showForm = function (type) {
    const regCard = document.getElementById('register-card');
    const loginCard = document.getElementById('login-card');
    const userLoginCard = document.getElementById('user-login-card');

    if (!regCard) return;

    regCard.classList.remove('active');
    loginCard.classList.remove('active');
    userLoginCard.classList.remove('active');

    if (type === 'register') {
        regCard.classList.add('active');
    } else if (type === 'login') {
        loginCard.classList.add('active');
    } else if (type === 'user-login') {
        userLoginCard.classList.add('active');
    }
};

window.renderLandingPage = function () {
    content.innerHTML = defaultLandingHTML;
    attachLandingListeners();
};

function Content() {
    window.renderLandingPage();
}

export default Content;
