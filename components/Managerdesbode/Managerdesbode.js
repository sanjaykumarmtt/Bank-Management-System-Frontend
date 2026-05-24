// const APi_url = "http://localhost:8080/api";
const APi_url = "https://bankmanagementapi-springboot-1026895752040.europe-west1.run.app/api";
const role = document.getElementById("manager-dash-content");

function createMgrModalOverlay() {
    let overlay = document.getElementById('mgr-modal-overlay');
    if (!overlay) {
        overlay = document.createElement('div');
        overlay.id = 'mgr-modal-overlay';
        overlay.className = 'mgr-modal-overlay';
        document.body.appendChild(overlay);
    }
    return overlay;
}

window.closeMgrModal = function () {
    const activeModal = document.getElementById('mgr-modal-overlay');
    if (activeModal) {
        activeModal.remove();
    }
};

window.openCreateCustomerModal = function () {
    const overlay = createMgrModalOverlay();
    overlay.innerHTML = `<div class="mgr-modal-card">
            <span class="mgr-close-btn" onclick="window.closeMgrModal()">×</span>
            <h3>Create Customer</h3>
            <div id="mgr-modal-alert" class="mgr-alert"></div>
            <form id="create-customer-form">
                <div class="mgr-form-group">
                    <label>Name</label>
                    <input type="text" id="cust-name" required placeholder="Enter full name">
                </div>
                <div class="mgr-form-group">
                    <label>Email</label>
                    <input type="email" id="cust-email" required placeholder="Enter email address">
                </div>
                <div class="mgr-form-group">
                    <label>Mobile No</label>
                    <input type="tel" id="cust-mobile" required pattern="[0-9]{10}" placeholder="10-digit mobile number">
                </div>
                <div class="mgr-form-group">
                    <label>Address</label>
                    <input type="text" id="cust-address" required placeholder="Enter full address">
                </div>
                <div class="mgr-form-group">
                    <label>Account Type</label>
                    <select id="cust-type" required>
                        <option value="Savings">Savings</option>
                        <option value="Current">Current</option>
                    </select>
                </div>
              
                <button type="submit" class="mgr-btn btn-green" style="width: 100%;">Create Account</button>
            </form>
        </div>`;

    setTimeout(() => overlay.classList.add('active'), 10);

    document.getElementById('create-customer-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const alertBox = document.getElementById('mgr-modal-alert');
        alertBox.className = 'mgr-alert';

        const payload = {
            name: document.getElementById('cust-name').value,
            email: document.getElementById('cust-email').value,
            mobileNo: document.getElementById('cust-mobile').value,
            address: document.getElementById('cust-address').value,
            accountType: document.getElementById('cust-type').value,
            //initialBalance: parseFloat(document.getElementById('cust-balance').value)
            //   <div class="mgr-form-group">
            //         <label>Initial Balance</label>
            //         <input type="number" id="cust-balance" min="0" required placeholder="Starting balance">
            //     </div>
        };

        try {
            const response = await fetch(`${APi_url}/accounts/create`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            if (response.ok) {
                alertBox.textContent = 'Customer created successfully!';
                alertBox.classList.add('success');
                document.getElementById('create-customer-form').reset();
                setTimeout(() => {
                    window.closeMgrModal();
                    loadAllAccounts(); // refresh directory
                }, 2000);
            } else {
                const data = await response.json();
                alertBox.textContent = data.message || 'Failed to create customer.';
                alertBox.classList.add('error');
            }
        } catch (err) {
            console.log(err);
            alertBox.textContent = 'Error connecting to server.';
            alertBox.classList.add('error');
        }
    });
};

window.openSearchCustomerModal = function () {
    const overlay = createMgrModalOverlay();
    overlay.innerHTML = `
        <div class="mgr-modal-card">
            <span class="mgr-close-btn" onclick="window.closeMgrModal()">×</span>
            <h3>Search Customer</h3>
            <div id="mgr-modal-alert" class="mgr-alert"></div>
            <div id="search-input-area">
                <div class="mgr-form-group">
                    <label>Account Number</label>
                    <input type="text" id="search-account-no" required placeholder="Enter 12-digit account number">
                </div>
                <button class="mgr-btn btn-blue" style="width: 100%;" onclick="executeSearchCustomer()">Search</button>
            </div>
            <div id="search-result-area" class="customer-profile-card" style="display: none; margin-top: 20px;">
                <!-- Results rendered here -->
            </div>
        </div>`;
    setTimeout(() => overlay.classList.add('active'), 10);
};

window.executeSearchCustomer = async function () {
    const accNo = document.getElementById('search-account-no').value;
    const alertBox = document.getElementById('mgr-modal-alert');
    const resultArea = document.getElementById('search-result-area');

    alertBox.className = 'mgr-alert';
    resultArea.style.display = 'none';

    if (!accNo) {
        alertBox.textContent = 'Please enter an account number.';
        alertBox.classList.add('error');
        return;
    }

    try {
        const response = await fetch(`${APi_url}/accounts/review/${accNo}`);
        if (response.ok) {
            const data = await response.json();
            resultArea.innerHTML = `
                <p><strong>Name:</strong> ${data.name}</p>
                <p><strong>Account No:</strong> ${data.accountNumber}</p>
                <p><strong>Email:</strong> ${data.email}</p>
                <p><strong>Mobile:</strong> ${data.mobileNo || data.mobile}</p>
                <p><strong>Account Type:</strong> ${data.accountType || 'SAVINGS'}</p>
                <p><strong>Current Balance:</strong> <span class="text-positive">₹${(data.initialBalance || data.balance || 0).toFixed(2)}</span></p>
            `;
            resultArea.style.display = 'block';
        } else {
            alertBox.textContent = 'Customer not found.';
            alertBox.classList.add('error');
        }
    } catch (err) {
        alertBox.textContent = 'Error connecting to server.';
        alertBox.classList.add('error');
    }
};

window.openSearchTransactionsModal = function () {
    const overlay = createMgrModalOverlay();
    overlay.innerHTML = `
        <div class="mgr-modal-card" style="max-width: 700px;">
            <span class="mgr-close-btn" onclick="window.closeMgrModal()">×</span>
            <h3>Search Transactions</h3>
            <div id="mgr-modal-alert" class="mgr-alert"></div>
            <div id="search-tx-input-area" style="display:flex; gap: 10px; margin-bottom: 20px;">
                <input type="text" id="search-tx-account" placeholder="Enter Account Number" class="mgr-form-group" style="flex: 1; margin:0; padding:10px; border-radius:8px; border:1px solid #ccc;">
                <button class="mgr-btn btn-purple" onclick="executeSearchTransactions()">Search</button>
            </div>
            <div class="table-container" style="max-height: 400px; overflow-y: auto;">
                <table class="mgr-table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Type</th>
                            <th>Amount</th>
                            <th>Balance</th>
                            <th>Date</th>
                        </tr>
                    </thead>
                    <tbody id="search-tx-body">
                        <tr><td colspan="5" style="text-align: center;">Enter an account number to search.</td></tr>
                    </tbody>
                </table>
            </div>
        </div>`;
    setTimeout(() => overlay.classList.add('active'), 10);
};

window.executeSearchTransactions = async function () {
    const accNo = document.getElementById('search-tx-account').value;
    const alertBox = document.getElementById('mgr-modal-alert');
    const tbody = document.getElementById('search-tx-body');

    alertBox.className = 'mgr-alert';

    if (!accNo) {
        alertBox.textContent = 'Please enter an account number.';
        alertBox.classList.add('error');
        return;
    }

    try {
        const response = await fetch(`${APi_url}/accounts/transactions/review/${accNo}`);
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
                    const balance = tx.currentbalance;
                    const dateStr = tx.transactionDate ? new Date(tx.transactionDate).toLocaleDateString() : tx.currentDate;

                    return `
                        <tr>
                            <td>${tx.transactionId}</td>
                            <td>${tx.transacType}</td>
                            <td class="${amountClass}">${amountPrefix}$${Math.abs(amount).toFixed(2)}</td>
                            <td>$${Number(balance).toFixed(2)}</td>
                            <td>${dateStr}</td>
                        </tr>`;
                }).join('');
            }
        } else {
            alertBox.textContent = 'Account not found or no transactions.';
            alertBox.classList.add('error');
            tbody.innerHTML = '<tr><td colspan="5" style="text-align: center;">No results.</td></tr>';
        }
    } catch (err) {
        alertBox.textContent = 'Error connecting to server.';
        alertBox.classList.add('error');
    }
};

async function loadAllAccounts() {
    try {
        const res = await fetch(`${APi_url}/accounts/review`);
        const tbody = document.getElementById('all-accounts-body');
        if (!tbody) return;

        if (res.ok) {
            const accounts = await res.json();
            if (accounts.length === 0) {
                tbody.innerHTML = '<tr><td colspan="4" style="text-align: center;">No accounts found.</td></tr>';
            } else {
                tbody.innerHTML = accounts.map(acc => `
                    <tr>
                        <td>${acc.accountNumber}</td>
                        <td>${acc.name}</td>
                        <td>${acc.accountType || 'SAVINGS'}</td>
                        <td>$${(acc.initialBalance || acc.balance || 0).toFixed(2)}</td>
                    </tr>`).join('');
            }
        }
    } catch (e) {
        console.error("Failed to fetch all accounts", e);
    }
}

async function loadAllTransactions() {
    try {
        const res = await fetch(`${APi_url}/accounts/transactions/all`);
        const tbody = document.getElementById('all-tx-body');
        if (!tbody) return;

        if (res.ok) {
            const txs = await res.json();
            if (txs.length === 0) {
                tbody.innerHTML = '<tr><td colspan="6" style="text-align: center;">No transactions found.</td></tr>';
            } else {
                tbody.innerHTML = txs.map(tx => {
                    const isDeposit = tx.transacAmount > 0;
                    const amountClass = isDeposit ? 'text-positive' : 'text-negative';
                    const amountPrefix = isDeposit ? '+' : '-';
                    const dateStr = tx.transactionDate ? new Date(tx.transactionDate).toLocaleDateString() : tx.currentDate;
                    const timeStr = tx.transactionDate ? new Date(tx.transactionDate).toLocaleTimeString() : tx.currentTime;

                    return `
                        <tr>
                            <td>${tx.transactionId}</td>
                            <td>${tx.accountNumber || tx.accountNo || 'N/A'}</td>
                            <td>${tx.transacType}</td>
                            <td class="${amountClass}">${amountPrefix}$${Math.abs(tx.transacAmount).toFixed(2)}</td>
                            <td>${dateStr}</td>
                            <td>${timeStr}</td>
                        </tr>`;
                }).join('');
            }
        }
    } catch (e) {
        console.error("Failed to fetch all transactions", e);
    }
}

window.loadManagerDashboard = function () {
    // Hide default landing
    document.getElementById("content").style.display = "none";
    role.style.display = "block";

    // Build Manager Dashboard Structure
    role.innerHTML = `
        <div class="mgr-dashboard">
            <div class="mgr-header">
                <h2>Manager Dashboard</h2>
                <div class="mgr-actions">
                    <button class="mgr-btn btn-green" onclick="window.openCreateCustomerModal()">Create Customer</button>
                    <button class="mgr-btn btn-blue" onclick="window.openSearchCustomerModal()">Search Customer</button>
                    <button class="mgr-btn btn-purple" onclick="window.openSearchTransactionsModal()">Search Transactions</button>
                    <button class="mgr-btn btn-red" onclick="window.performLogout()">Logout</button>
                </div>
            </div>
            <div class="mgr-main">
                <div class="mgr-left">
                    <div class="mgr-card">
                        <h3>All Accounts Directory</h3>
                        <div class="table-container">
                            <table class="mgr-table">
                                <thead>
                                    <tr>
                                        <th>Account No</th>
                                        <th>Name</th>
                                        <th>Type</th>
                                        <th>Balance</th>
                                    </tr>
                                </thead>
                                <tbody id="all-accounts-body">
                                    <tr><td colspan="4" style="text-align: center;">Loading...</td></tr>
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
                <div class="mgr-right">
                    <div class="mgr-card">
                        <h3>Master Transaction History</h3>
                        <div class="table-container">
                            <table class="mgr-table">
                                <thead>
                                    <tr>
                                        <th>ID</th>
                                        <th>Account No</th>
                                        <th>Type</th>
                                        <th>Amount</th>
                                        <th>Date</th>
                                        <th>Time</th>
                                    </tr>
                                </thead>
                                <tbody id="all-tx-body">
                                    <tr><td colspan="6" style="text-align: center;">LloadManagerDashboardoading...</td></tr>
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </div>`;

    // Fetch initial data
    loadAllAccounts();
    loadAllTransactions();
};

export default function ManagerDashboard() {
    role.style.display = 'none';
}