import Header from "./components/header/header.js";
import Content from "./components/content/content.js";
import UserInterface from "./components/userInterface/userInterface.js";
import "./components/userInterface/transaction/trantion.js";
import ManagerDashboard from "./components/Managerdesbode/Managerdesbode.js";
import UserEntry from "./components/userEntrey/userEntrey.js";

const API_URL = "https://bankmanagementapi-springboot-1026895752040.europe-west1.run.app/api";
function handleRoute() {
    const savedUser = localStorage.getItem("loggedInUser");
    const savedManager = localStorage.getItem("loggedInManager");

    if (savedUser) {
        // Handled by initialization block
        return;
    } else if (savedManager === "true") {
        // Handled by initialization block
        return;
    }

    const hash = window.location.hash;
    if (hash === "#/manager") {
        Header();
        Content();
        if (window.updateHeaderForDefault) {
            window.updateHeaderForDefault();
        }
    } else {
        // Default root route or #/user
        Header();
        if (window.loadUserEntry) {
            window.loadUserEntry();
        }
    }
}

function Index() {
    Header();
    UserInterface();
    ManagerDashboard();
    UserEntry();

    window.addEventListener("hashchange", handleRoute);

    const savedUser = localStorage.getItem("loggedInUser");
    const savedManager = localStorage.getItem("loggedInManager");

    if (savedUser) {
        const parsedUser = JSON.parse(savedUser);
        fetch(`${API_URL}/accounts/review/${parsedUser.accountNumber}`)
            .then(res => {
                if (res.ok) return res.json();
                throw new Error("Network response was not ok");
            })
            .then(freshUserData => {
                localStorage.setItem("loggedInUser", JSON.stringify(freshUserData));
                window.loadCustomerDashboard(freshUserData);
            })
            .catch(err => {
                console.error("Failed to fetch fresh user data, falling back to cache:", err);
                window.loadCustomerDashboard(parsedUser);
            });
    } else if (savedManager === "true") {
        window.loadManagerDashboard();
    } else {
        handleRoute(); // Execute initial route
    }
}

document.addEventListener("DOMContentLoaded", Index);