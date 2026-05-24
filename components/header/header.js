
const header = document.getElementById("header");

function Header() {
    header.innerHTML = `
    <h1 id="header-title">My Bank</h1>
    <div id="header-container">
        <button id="register" onclick="window.showForm('register')">Register</button>
        <button id="login" onclick="window.showForm('login')">Login</button>
        <button id="user-login" onclick="window.location.hash = '#/user'">User Login</button>
    </div>
    `
}

window.updateHeaderForDashboard = function() {
    const container = document.getElementById("header-container");
    if (container) {
        container.innerHTML = `<button id="logout" onclick="window.performLogout()" style="background-color: #dc3545;">Logout</button>`;
    }
};

window.updateHeaderForDefault = function() {
    const container = document.getElementById("header-container");
    if (container) {
        container.innerHTML = `
            <button id="register" onclick="window.showForm('register')">Register</button>
            <button id="login" onclick="window.showForm('login')">Login</button>
            <button id="user-login" onclick="window.location.hash = '#/user'">User Login</button>
        `;
    }
};

export default Header;