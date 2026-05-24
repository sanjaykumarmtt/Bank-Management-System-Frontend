const userDashContent = document.getElementById("user-dash-content");
const managerDashContent = document.getElementById("manager-dash-content");
// const API_URL = "http://localhost:8080/api";
const API_URL = "https://bankmanagementapi-springboot-1026895752040.europe-west1.run.app/api";

window.loadCustomerDashboard = async function (userData) {
    // hide landing content
    document.getElementById("content").style.display = "none";
    userDashContent.style.display = "block";

    // Header logic
    if (window.updateHeaderForDashboard) {
        window.updateHeaderForDashboard();
    }

    userDashContent.innerHTML = `
        <div class="ui-dashboard">
            <div class="dash-main">
                <div class="dash-left">
                    <div class="dash-box dash-top-actions">
                    <button class="dash-btn btn-purple" onclick="window.openTransferModal('${userData.accountNumber}')">Send / Transfer</button>
                    <button class="dash-btn btn-blue" onclick="window.openDepositModal('${userData.accountNumber}')">Receive / Deposit</button>
                    <button class="dash-btn btn-red" onclick="window.openWithdrawModal('${userData.accountNumber}')">Execute / Withdraw</button>
                    </div>
                    <div class="dash-box profile-card">
                        <h3>Customer Profile</h3>
                        <div class="profile-details">
                            <p><strong>Name:</strong> ${userData.name}</p>
                            <p><strong>Account:</strong> ${userData.accountNumber}</p>
                            <p><strong>Email:</strong> ${userData.email}</p>
                            <p><strong>Phone:</strong> ${userData.mobileNo || userData.mobile}</p>
                            <p><strong>Type:</strong> <span class="badge">${userData.accountType || 'SAVINGS'}</span></p>
                            <p><strong>Current Balance:</strong> <span class="balance-text-big">$${(userData.initialBalance || userData.balance || 0).toFixed(2)}</span></p>
                        </div>
                    </div>
                </div>
                <div class="dash-right">
                    <div class="history-card">
                        <h3>Transaction History</h3>
                        <table class="transaction-table">
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Type</th>
                                    <th>Amount</th>
                                    <th>Balance</th>
                                    <th>Date</th>
                                </tr>
                            </thead>
                            <tbody id="tx-history-body">
                                <tr><td colspan="5" style="text-align: center;">Loading transactions...</td></tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    `;

    try {
        const response = await fetch(`${API_URL}/accounts/transactions/review/${userData.accountNumber}`);
        const tbody = document.getElementById('tx-history-body');

        if (response.ok) {
            const transactions = await response.json();
            if (transactions.length === 0) {
                tbody.innerHTML = '<tr><td colspan="5" style="text-align: center;">No transactions found.</td></tr>';
            } else {
                tbody.innerHTML = transactions.map(tx => {
                    const isDeposit = tx.transacAmount > 0;
                    const amountClass = isDeposit ? 'text-positive' : 'text-negative';
                    const amountPrefix = isDeposit ? '+' : '-';
                    const amount = tx.transacAmount;
                    // CRITICAL FIX: Ensure mapped to lowercase tx.currentbalance as per requirement
                    const balance = tx.currentbalance;
                    const dateStr = tx.transactionDate ? new Date(tx.transactionDate).toLocaleDateString() : tx.currentDate;

                    return `
                        <tr>
                            <td>${tx.transactionId}</td>
                            <td>${tx.transacType}</td>
                            <td class="${amountClass}">${amountPrefix}$${Math.abs(amount).toFixed(2)}</td>
                            <td>$${Number(balance).toFixed(2)}</td>
                            <td>${dateStr}</td>
                        </tr>
                    `;
                }).join('');
            }
        } else {
            tbody.innerHTML = '<tr><td colspan="5" style="text-align: center; color: red;">Failed to load transactions.</td></tr>';
        }
    } catch (error) {
        console.log(error);
        const tbody = document.getElementById('tx-history-body');
        if (tbody) tbody.innerHTML = '<tr><td colspan="5" style="text-align: center; color: red;">Error connecting to server.</td></tr>';
    }
};

window.performLogout = function () {
    localStorage.removeItem("loggedInUser");
    localStorage.removeItem("loggedInManager");
    window.location.hash = ''; // Clear any hashes
    window.location.reload();  // Completely reset the app state to default route
};

export default function UserInterface() {
    userDashContent.style.display = 'none';
    managerDashContent.style.display = 'none';
}