//const API_URL = "http://localhost:8080/api";
const API_URL = "https://bankmanagementapi-springboot-1026895752040.europe-west1.run.app/api";

function createModalOverlay() {
    let overlay = document.getElementById('transaction-modal-overlay');
    if (!overlay) {
        overlay = document.createElement('div');
        overlay.id = 'transaction-modal-overlay';
        overlay.className = 'modal-overlay';
        document.body.appendChild(overlay);
    }
    return overlay;
}

window.closeActiveModal = function() {
    const activeModal = document.querySelector('.modal-overlay') || document.querySelector('.transaction-modal-overlay');
    if (activeModal) {
        activeModal.remove();
    }
};

window.fetchUserTransactionHistory = async function (accountNumber) {
    try {
        const response = await fetch(`${API_URL}/accounts/transactions/review/${accountNumber}`);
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
                    const balance = tx.currentbalance;
                    const dateStr = tx.transactionDate ? new Date(tx.transactionDate).toLocaleDateString() : tx.currentDate;

                    return ` <tr>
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
            if (tbody) tbody.innerHTML = '<tr><td colspan="5" style="text-align: center; color: red;">Failed to load transactions.</td></tr>';
        }
    } catch (error) {
        const tbody = document.getElementById('tx-history-body');
        if (tbody) tbody.innerHTML = '<tr><td colspan="5" style="text-align: center; color: red;">Error connecting to server.</td></tr>';
    }
};

async function handleTransactionSuccess(accountNumber) {
    // Refresh user balance dynamically
    try {
        const reviewRes = await fetch(`${API_URL}/accounts/review/${accountNumber}`);
        if (reviewRes.ok) {
            const updatedUser = await reviewRes.json();
            sessionStorage.setItem("loggedInUser", JSON.stringify(updatedUser));
            const balEl = document.querySelector('.balance-text-big');
            if (balEl) {
                balEl.textContent = '$' + (updatedUser.initialBalance || updatedUser.balance || 0).toFixed(2);
            }
        }
    } catch (err) {
        console.error("Failed to update profile balance", err);
    }

    // Refresh transaction history table
    await window.fetchUserTransactionHistory(accountNumber);
}

window.openDepositModal = function (accountNumber) {
    const overlay = createModalOverlay();
    overlay.innerHTML = `
        <div class="modal-card">
            <span class="close-btn" onclick="window.closeActiveModal()">×</span>
            <h3>Deposit Money</h3>
            <div id="modal-alert" class="modal-alert"></div>
            <form id="deposit-form">
                <div class="modal-form-group">
                    <label>Account Number</label>
                    <input type="text" value="${accountNumber}" readonly>
                </div>
                <div class="modal-form-group">
                    <label>Amount to Deposit</label>
                    <input type="number" id="deposit-amount" min="1" required placeholder="Enter amount">
                </div>
                <button type="submit" class="modal-submit-btn btn-blue">Confirm Deposit</button>
            </form>
        </div>
    `;

    // Slight delay to allow DOM insertion before transition
    setTimeout(() => overlay.classList.add('active'), 10);

    document.getElementById('deposit-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const amount = document.getElementById('deposit-amount').value;
        const alertBox = document.getElementById('modal-alert');
        alertBox.className = 'modal-alert'; // reset classes

        try {
            const response = await fetch(`${API_URL}/accounts/deposit`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ accountNumber, amount: parseFloat(amount) })
            });

            if (response.ok) {
                alertBox.textContent = 'Deposit Successful!';
                alertBox.classList.add('success');
                await handleTransactionSuccess(accountNumber);
                setTimeout(window.closeActiveModal, 2000);
            } else {
                const data = await response.json();
                alertBox.textContent = data.message || 'Deposit failed.';
                alertBox.classList.add('error');
            }
        } catch (err) {
            alertBox.textContent = 'Error connecting to server.';
            alertBox.classList.add('error');
        }
    });
};

window.openWithdrawModal = function (accountNumber) {
    const overlay = createModalOverlay();
    overlay.innerHTML = `
        <div class="modal-card">
            <span class="close-btn" onclick="window.closeActiveModal()">×</span>
            <h3>Withdraw Money</h3>
            <div id="modal-alert" class="modal-alert"></div>
            <form id="withdraw-form">
                <div class="modal-form-group">
                    <label>Account Number</label>
                    <input type="text" value="\${accountNumber}" readonly>
                </div>
                <div class="modal-form-group">
                    <label>Amount to Withdraw</label>
                    <input type="number" id="withdraw-amount" min="1" required placeholder="Enter amount">
                </div>
                <button type="submit" class="modal-submit-btn btn-red">Confirm Withdraw</button>
            </form>
        </div>
    `;

    setTimeout(() => overlay.classList.add('active'), 10);

    document.getElementById('withdraw-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const amount = document.getElementById('withdraw-amount').value;
        const alertBox = document.getElementById('modal-alert');
        alertBox.className = 'modal-alert';

        try {
            const response = await fetch(`${API_URL}/accounts/withdraw`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ accountNumber, amount: parseFloat(amount) })
            });

            if (response.ok) {
                alertBox.textContent = 'Withdrawal Successful!';
                alertBox.classList.add('success');
                await handleTransactionSuccess(accountNumber);
                setTimeout(window.closeActiveModal, 2000);
            } else {
                const data = await response.json();
                alertBox.textContent = data.message || 'Insufficient balance or error.';
                alertBox.classList.add('error');
            }
        } catch (err) {
            alertBox.textContent = 'Error connecting to server.';
            alertBox.classList.add('error');
        }
    });
};

window.openTransferModal = function (accountNumber) {
    const overlay = createModalOverlay();
    overlay.innerHTML = `
        <div class="modal-card">
            <span class="close-btn" onclick="window.closeActiveModal()">×</span>
            <h3>Fund Transfer</h3>
            <div id="modal-alert" class="modal-alert"></div>
            <form id="transfer-form">
                <div class="modal-form-group">
                    <label>Source Account Number</label>
                    <input type="text" value="${accountNumber}" readonly>
                </div>
                <div class="modal-form-group">
                    <label>Recipient Account Number</label>
                    <input type="text" id="target-account" required placeholder="Enter recipient account">
                </div>
                <div class="modal-form-group">
                    <label>Amount to Transfer</label>
                    <input type="number" id="transfer-amount" min="1" required placeholder="Enter amount">
                </div>
                <button type="submit" class="modal-submit-btn btn-purple">Confirm Transfer</button>
            </form>
        </div>
    `;
    setTimeout(() => overlay.classList.add('active'), 10);
    document.getElementById('transfer-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const targetAccountNo = document.getElementById('target-account').value;
        const amount = document.getElementById('transfer-amount').value;
        const alertBox = document.getElementById('modal-alert');
        alertBox.className = 'modal-alert';

        try {
            const response = await fetch(`${API_URL}/accounts/transfer`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ senderAccountNumber: accountNumber, receiverAccountNumber: targetAccountNo, amount: parseFloat(amount) })
            });

            if (response.ok) {
                alertBox.textContent = 'Transfer Successful!';
                alertBox.classList.add('success');
                await handleTransactionSuccess(accountNumber);
                setTimeout(window.closeActiveModal, 2000);
            } else {
                const data = await response.json();
                alertBox.textContent = data.message || 'Transfer failed.';
                alertBox.classList.add('error');
            }
        } catch (err) {
            alertBox.textContent = 'Error connecting to server.';
            alertBox.classList.add('error');
        }
    });
};
