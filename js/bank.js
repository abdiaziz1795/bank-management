/**
 * SecureBank - Bank Management System
 * Main JavaScript File
 * Uses Local Storage for Data Persistence
 */

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    // Check which page we're on and initialize accordingly
    const path = window.location.pathname;
    const page = path.split('/').pop();
    
    // Initialize based on current page
    switch(page) {
        case 'index.html':
        case '':
            initHomePage();
            break;
        case 'login.html':
            initLoginPage();
            break;
        case 'register.html':
            initRegisterPage();
            break;
        case 'dashboard.html':
            initDashboard();
            break;
        case 'accounts.html':
            initAccountsPage();
            break;
        case 'transactions.html':
            initTransactionsPage();
            break;
        case 'transfer.html':
            initTransferPage();
            break;
        case 'profile.html':
            initProfilePage();
            break;
    }
    
    // Check authentication for protected pages
    const protectedPages = ['dashboard.html', 'accounts.html', 'transactions.html', 'transfer.html', 'profile.html'];
    if (protectedPages.includes(page)) {
        checkAuthentication();
    }
});

// ============================================
// UTILITY FUNCTIONS
// ============================================

/**
 * Show a toast notification
 * @param {string} message - The message to display
 * @param {string} type - The type of toast (success, error, warning)
 */
function showToast(message, type = 'success') {
    // Remove existing toast
    const existingToast = document.querySelector('.toast');
    if (existingToast) {
        existingToast.remove();
    }
    
    // Create toast element
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.textContent = message;
    
    // Add to DOM
    document.body.appendChild(toast);
    
    // Remove after 3 seconds
    setTimeout(() => {
        toast.style.opacity = '0';
        setTimeout(() => {
            if (toast.parentNode) {
                toast.parentNode.removeChild(toast);
            }
        }, 300);
    }, 3000);
}

/**
 * Format currency
 * @param {number} amount - The amount to format
 * @returns {string} Formatted currency string
 */
function formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 2
    }).format(amount);
}

/**
 * Generate a random account number
 * @returns {string} Random account number
 */
function generateAccountNumber() {
    return 'ACC' + Math.floor(1000000000 + Math.random() * 9000000000);
}

/**
 * Generate a random transaction ID
 * @returns {string} Random transaction ID
 */
function generateTransactionId() {
    return 'TXN' + Date.now() + Math.floor(Math.random() * 1000);
}

/**
 * Get current user from localStorage
 * @returns {Object|null} Current user object or null
 */
function getCurrentUser() {
    const user = localStorage.getItem('currentUser');
    return user ? JSON.parse(user) : null;
}

/**
 * Get all users from localStorage
 * @returns {Array} Array of users
 */
function getAllUsers() {
    const users = localStorage.getItem('users');
    return users ? JSON.parse(users) : [];
}

/**
 * Get accounts for current user
 * @returns {Array} Array of accounts
 */
function getUserAccounts() {
    const user = getCurrentUser();
    if (!user) return [];
    
    const allAccounts = JSON.parse(localStorage.getItem('accounts') || '[]');
    return allAccounts.filter(account => account.userId === user.id);
}

/**
 * Get transactions for current user
 * @returns {Array} Array of transactions
 */
function getUserTransactions() {
    const user = getCurrentUser();
    if (!user) return [];
    
    const allTransactions = JSON.parse(localStorage.getItem('transactions') || '[]');
    return allTransactions.filter(transaction => transaction.userId === user.id);
}

/**
 * Update account balance
 * @param {string} accountId - Account ID
 * @param {number} amount - Amount to add (positive) or subtract (negative)
 */
function updateAccountBalance(accountId, amount) {
    const accounts = JSON.parse(localStorage.getItem('accounts') || '[]');
    const accountIndex = accounts.findIndex(acc => acc.id === accountId);
    
    if (accountIndex !== -1) {
        accounts[accountIndex].balance += amount;
        localStorage.setItem('accounts', JSON.stringify(accounts));
        return accounts[accountIndex];
    }
    
    return null;
}

/**
 * Add a new transaction
 * @param {Object} transaction - Transaction object
 */
function addTransaction(transaction) {
    const transactions = JSON.parse(localStorage.getItem('transactions') || '[]');
    transactions.unshift(transaction);
    localStorage.setItem('transactions', JSON.stringify(transactions));
}

// ============================================
// AUTHENTICATION FUNCTIONS
// ============================================

/**
 * Initialize login page
 */
function initLoginPage() {
    const loginForm = document.getElementById('loginForm');
    const togglePasswordBtn = document.getElementById('togglePassword');
    const passwordInput = document.getElementById('password');
    
    if (togglePasswordBtn && passwordInput) {
        togglePasswordBtn.addEventListener('click', function() {
            const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
            passwordInput.setAttribute('type', type);
            this.querySelector('i').classList.toggle('fa-eye');
            this.querySelector('i').classList.toggle('fa-eye-slash');
        });
    }
    
    if (loginForm) {
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;
            const messageDiv = document.getElementById('loginMessage');
            
            // Get all users
            const users = getAllUsers();
            const user = users.find(u => u.email === email && u.password === password);
            
            if (user) {
                // Set current user
                localStorage.setItem('currentUser', JSON.stringify(user));
                
                // Update last login
                user.lastLogin = new Date().toISOString();
                const userIndex = users.findIndex(u => u.id === user.id);
                users[userIndex] = user;
                localStorage.setItem('users', JSON.stringify(users));
                
                // Show success message
                messageDiv.className = 'bg-green-100 text-green-700 p-4 rounded-lg mb-6 text-center font-medium';
                messageDiv.textContent = 'Login successful! Redirecting...';
                messageDiv.classList.remove('hidden');
                
                // Redirect to dashboard
                setTimeout(() => {
                    window.location.href = 'dashboard.html';
                }, 1000);
            } else {
                messageDiv.className = 'bg-red-100 text-red-700 p-4 rounded-lg mb-6 text-center font-medium';
                messageDiv.textContent = 'Invalid email or password. Please try again.';
                messageDiv.classList.remove('hidden');
            }
        });
    }
}

/**
 * Initialize register page
 */
function initRegisterPage() {
    const registerForm = document.getElementById('registerForm');
    
    if (registerForm) {
        registerForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const firstName = document.getElementById('firstName').value;
            const lastName = document.getElementById('lastName').value;
            const email = document.getElementById('regEmail').value;
            const password = document.getElementById('regPassword').value;
            const confirmPassword = document.getElementById('confirmPassword').value;
            const phone = document.getElementById('phone').value;
            const messageDiv = document.getElementById('registerMessage');
            
            // Validate passwords match
            if (password !== confirmPassword) {
                messageDiv.className = 'bg-red-100 text-red-700 p-4 rounded-lg mb-6 text-center font-medium';
                messageDiv.textContent = 'Passwords do not match. Please try again.';
                messageDiv.classList.remove('hidden');
                return;
            }
            
            // Check if user already exists
            const users = getAllUsers();
            const existingUser = users.find(u => u.email === email);
            
            if (existingUser) {
                messageDiv.className = 'bg-red-100 text-red-700 p-4 rounded-lg mb-6 text-center font-medium';
                messageDiv.textContent = 'An account with this email already exists.';
                messageDiv.classList.remove('hidden');
                return;
            }
            
            // Create new user
            const newUser = {
                id: 'user_' + Date.now(),
                firstName,
                lastName,
                email,
                password,
                phone,
                createdAt: new Date().toISOString(),
                lastLogin: new Date().toISOString(),
                isActive: true
            };
            
            // Add to users array
            users.push(newUser);
            localStorage.setItem('users', JSON.stringify(users));
            
            // Set as current user
            localStorage.setItem('currentUser', JSON.stringify(newUser));
            
            // Create a default account for the user
            const defaultAccount = {
                id: 'acc_' + Date.now(),
                userId: newUser.id,
                accountNumber: generateAccountNumber(),
                name: 'Main Checking Account',
                type: 'checking',
                balance: 5000.00,
                color: 'blue',
                createdAt: new Date().toISOString()
            };
            
            const accounts = JSON.parse(localStorage.getItem('accounts') || '[]');
            accounts.push(defaultAccount);
            localStorage.setItem('accounts', JSON.stringify(accounts));
            
            // Show success message
            messageDiv.className = 'bg-green-100 text-green-700 p-4 rounded-lg mb-6 text-center font-medium';
            messageDiv.textContent = 'Account created successfully! Redirecting...';
            messageDiv.classList.remove('hidden');
            
            // Redirect to dashboard
            setTimeout(() => {
                window.location.href = 'dashboard.html';
            }, 1500);
        });
    }
}

/**
 * Check authentication for protected pages
 */
function checkAuthentication() {
    const user = getCurrentUser();
    
    if (!user) {
        // Redirect to login page
        window.location.href = 'login.html';
        return;
    }
    
    // Update user display
    updateUserDisplay(user);
}

/**
 * Update user display in navigation
 * @param {Object} user - User object
 */
function updateUserDisplay(user) {
    // Update avatar
    const avatarElements = document.querySelectorAll('#userAvatar, #profileAvatar');
    avatarElements.forEach(el => {
        if (el) {
            el.textContent = user.firstName.charAt(0) + user.lastName.charAt(0);
        }
    });
    
    // Update user name
    const nameElements = document.querySelectorAll('#userName, #profileName, #dashboardGreeting');
    nameElements.forEach(el => {
        if (el) {
            if (el.id === 'dashboardGreeting') {
                const hour = new Date().getHours();
                let greeting = 'Good morning';
                if (hour >= 12 && hour < 18) greeting = 'Good afternoon';
                if (hour >= 18) greeting = 'Good evening';
                el.textContent = `${greeting}, ${user.firstName}!`;
            } else {
                el.textContent = `${user.firstName} ${user.lastName}`;
            }
        }
    });
    
    // Update profile info
    document.getElementById('profileEmail')?.textContent = user.email;
    document.getElementById('infoFirstName')?.textContent = user.firstName;
    document.getElementById('infoLastName')?.textContent = user.lastName;
    document.getElementById('infoEmail')?.textContent = user.email;
    document.getElementById('infoPhone')?.textContent = user.phone;
    document.getElementById('profilePhone')?.textContent = user.phone;
    
    // Format member since date
    const memberSince = document.getElementById('memberSince');
    if (memberSince && user.createdAt) {
        const date = new Date(user.createdAt);
        memberSince.textContent = date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    }
}

// ============================================
// DASHBOARD FUNCTIONS
// ============================================

/**
 * Initialize dashboard page
 */
function initDashboard() {
    const user = getCurrentUser();
    if (!user) return;
    
    // Load dashboard data
    loadDashboardData();
    
    // Setup logout button
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function(e) {
            e.preventDefault();
            localStorage.removeItem('currentUser');
            window.location.href = 'login.html';
        });
    }
    
    // Setup account click events
    document.addEventListener('click', function(e) {
        if (e.target.closest('.account-card')) {
            const accountId = e.target.closest('.account-card').dataset.accountId;
            if (accountId) {
                viewAccountDetails(accountId);
            }
        }
    });
}

/**
 * Load dashboard data
 */
function loadDashboardData() {
    const accounts = getUserAccounts();
    const transactions = getUserTransactions();
    
    // Update total balance
    const totalBalance = accounts.reduce((sum, account) => sum + account.balance, 0);
    const totalBalanceElements = document.querySelectorAll('#totalBalance, #totalAccountsBalance');
    totalBalanceElements.forEach(el => {
        if (el) el.textContent = formatCurrency(totalBalance);
    });
    
    // Load accounts list
    loadAccountsList(accounts);
    
    // Load recent transactions
    loadRecentTransactions(transactions);
    
    // Calculate statistics
    calculateDashboardStatistics(transactions);
    
    // Load quick contacts
    loadQuickContacts();
    
    // Update last login
    const lastLoginElement = document.getElementById('lastLogin');
    if (lastLoginElement && user.lastLogin) {
        const lastLogin = new Date(user.lastLogin);
        const now = new Date();
        const diffHours = Math.floor((now - lastLogin) / (1000 * 60 * 60));
        
        if (diffHours < 1) {
            lastLoginElement.textContent = 'Just now';
        } else if (diffHours < 24) {
            lastLoginElement.textContent = `${diffHours} hours ago`;
        } else {
            lastLoginElement.textContent = lastLogin.toLocaleDateString();
        }
    }
}

/**
 * Load accounts list on dashboard
 * @param {Array} accounts - Array of account objects
 */
function loadAccountsList(accounts) {
    const accountsList = document.getElementById('accountsList');
    if (!accountsList) return;
    
    if (accounts.length === 0) {
        accountsList.innerHTML = `
            <div class="text-center py-8 text-gray-500">
                <i class="fas fa-wallet text-4xl mb-4 opacity-50"></i>
                <p>No accounts found</p>
            </div>
        `;
        return;
    }
    
    let html = '';
    accounts.slice(0, 3).forEach(account => {
        const colorClass = getAccountColorClass(account.color);
        const typeIcon = getAccountTypeIcon(account.type);
        
        html += `
            <div class="account-card bg-white rounded-xl p-6 mb-4 shadow-md hover:shadow-lg transition cursor-pointer" data-account-id="${account.id}">
                <div class="flex justify-between items-start mb-4">
                    <div>
                        <div class="flex items-center">
                            <div class="w-10 h-10 ${colorClass} rounded-full flex items-center justify-center mr-3">
                                <i class="${typeIcon} text-white"></i>
                            </div>
                            <div>
                                <h3 class="font-bold text-gray-800">${account.name}</h3>
                                <p class="text-sm text-gray-600">${account.accountNumber}</p>
                            </div>
                        </div>
                    </div>
                    <div class="text-right">
                        <div class="text-2xl font-bold text-gray-900">${formatCurrency(account.balance)}</div>
                        <div class="text-sm text-gray-600">${account.type.charAt(0).toUpperCase() + account.type.slice(1)}</div>
                    </div>
                </div>
                <div class="flex justify-between text-sm text-gray-600">
                    <div>
                        <i class="fas fa-calendar-alt mr-1"></i>
                        Created ${formatDate(account.createdAt)}
                    </div>
                    <a href="accounts.html" class="text-blue-600 hover:text-blue-800 font-medium">
                        View Details →
                    </a>
                </div>
            </div>
        `;
    });
    
    accountsList.innerHTML = html;
}

/**
 * Load recent transactions
 * @param {Array} transactions - Array of transaction objects
 */
function loadRecentTransactions(transactions) {
    const recentTransactions = document.getElementById('recentTransactions');
    if (!recentTransactions) return;
    
    if (transactions.length === 0) {
        recentTransactions.innerHTML = `
            <div class="text-center py-8 text-gray-500">
                <i class="fas fa-exchange-alt text-4xl mb-4 opacity-50"></i>
                <p>No transactions yet</p>
            </div>
        `;
        return;
    }
    
    let html = '';
    transactions.slice(0, 5).forEach(transaction => {
        const isPositive = transaction.type === 'deposit' || transaction.type === 'received';
        const amountClass = isPositive ? 'text-green-600' : 'text-red-600';
        const amountPrefix = isPositive ? '+' : '-';
        const icon = getTransactionIcon(transaction.type);
        const statusClass = getStatusClass(transaction.status);
        
        html += `
            <div class="flex items-center justify-between py-4 border-b border-gray-100 last:border-0">
                <div class="flex items-center">
                    <div class="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mr-4">
                        <i class="${icon} text-gray-600"></i>
                    </div>
                    <div>
                        <div class="font-medium text-gray-800">${transaction.description}</div>
                        <div class="text-sm text-gray-600">${formatDate(transaction.date)} • ${transaction.accountName}</div>
                    </div>
                </div>
                <div class="text-right">
                    <div class="${amountClass} font-bold">${amountPrefix}${formatCurrency(Math.abs(transaction.amount))}</div>
                    <div class="text-xs ${statusClass} px-2 py-1 rounded-full inline-block mt-1">${transaction.status}</div>
                </div>
            </div>
        `;
    });
    
    recentTransactions.innerHTML = html;
}

/**
 * Calculate dashboard statistics
 * @param {Array} transactions - Array of transaction objects
 */
function calculateDashboardStatistics(transactions) {
    const now = new Date();
    const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    
    const monthlyTransactions = transactions.filter(t => {
        const transactionDate = new Date(t.date);
        return transactionDate >= firstDayOfMonth;
    });
    
    const deposits = monthlyTransactions.filter(t => t.type === 'deposit');
    const withdrawals = monthlyTransactions.filter(t => t.type === 'withdrawal');
    const transfers = monthlyTransactions.filter(t => t.type === 'transfer');
    
    const totalDeposits = deposits.reduce((sum, t) => sum + t.amount, 0);
    const totalWithdrawals = withdrawals.reduce((sum, t) => sum + Math.abs(t.amount), 0);
    
    document.getElementById('monthIncome')?.textContent = formatCurrency(totalDeposits);
    document.getElementById('monthExpenses')?.textContent = formatCurrency(totalWithdrawals);
    
    const totalIncome = totalDeposits;
    const totalExpenses = totalWithdrawals;
    const savingsRate = totalIncome > 0 ? ((totalIncome - totalExpenses) / totalIncome) * 100 : 0;
    
    document.getElementById('savingsRate')?.textContent = `${Math.max(0, savingsRate).toFixed(1)}%`;
}

/**
 * Load quick contacts
 */
function loadQuickContacts() {
    const quickContacts = document.getElementById('quickContacts');
    if (!quickContacts) return;
    
    // This would normally come from a contacts API
    const contacts = [
        { name: 'Jane Smith', type: 'internal', account: 'ACC-4567' },
        { name: 'John Wilson', type: 'external', bank: 'Other Bank' },
        { name: 'Sarah Johnson', type: 'internal', account: 'ACC-7890' }
    ];
    
    let html = '';
    contacts.forEach(contact => {
        html += `
            <div class="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                <div class="flex items-center">
                    <div class="w-10 h-10 bg-white rounded-full flex items-center justify-center mr-3">
                        <i class="fas fa-user text-blue-600"></i>
                    </div>
                    <div>
                        <div class="font-medium text-white">${contact.name}</div>
                        <div class="text-sm text-blue-200">
                            ${contact.type === 'internal' ? contact.account : contact.bank}
                        </div>
                    </div>
                </div>
                <button class="text-white hover:text-blue-200">
                    <i class="fas fa-paper-plane"></i>
                </button>
            </div>
        `;
    });
    
    quickContacts.innerHTML = html;
}

// ============================================
// ACCOUNTS PAGE FUNCTIONS
// ============================================

/**
 * Initialize accounts page
 */
function initAccountsPage() {
    const user = getCurrentUser();
    if (!user) return;
    
    // Load accounts
    loadAccountsPage();
    
    // Setup modals
    setupAccountModals();
    
    // Setup logout button
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function(e) {
            e.preventDefault();
            localStorage.removeItem('currentUser');
            window.location.href = 'login.html';
        });
    }
}

/**
 * Load accounts page data
 */
function loadAccountsPage() {
    const accounts = getUserAccounts();
    const transactions = getUserTransactions();
    
    // Update total balance
    const totalBalance = accounts.reduce((sum, account) => sum + account.balance, 0);
    document.getElementById('totalAccountsBalance').textContent = formatCurrency(totalBalance);
    
    // Load accounts grid
    loadAccountsGrid(accounts);
    
    // Load account activity
    loadAccountActivity(transactions);
}

/**
 * Load accounts grid
 * @param {Array} accounts - Array of account objects
 */
function loadAccountsGrid(accounts) {
    const accountsContainer = document.getElementById('accountsContainer');
    if (!accountsContainer) return;
    
    if (accounts.length === 0) {
        accountsContainer.innerHTML = `
            <div class="text-center py-12 col-span-3 text-gray-500">
                <i class="fas fa-wallet text-5xl mb-4 opacity-50"></i>
                <p class="text-xl">No accounts yet</p>
                <p class="mt-2">Click "Add New Account" to create your first account</p>
            </div>
        `;
        return;
    }
    
    let html = '';
    accounts.forEach(account => {
        const colorClass = getAccountColorClass(account.color);
        const typeIcon = getAccountTypeIcon(account.type);
        
        html += `
            <div class="account-card bg-white rounded-xl shadow-lg hover-lift p-6 cursor-pointer" data-account-id="${account.id}">
                <div class="flex justify-between items-start mb-6">
                    <div class="flex items-center">
                        <div class="w-12 h-12 ${colorClass} rounded-xl flex items-center justify-center mr-4">
                            <i class="${typeIcon} text-white text-xl"></i>
                        </div>
                        <div>
                            <h3 class="font-bold text-gray-800 text-lg">${account.name}</h3>
                            <p class="text-sm text-gray-600">${account.accountNumber}</p>
                        </div>
                    </div>
                    <div class="text-right">
                        <span class="inline-block px-3 py-1 text-xs font-semibold rounded-full bg-gray-100 text-gray-800">
                            ${account.type}
                        </span>
                    </div>
                </div>
                
                <div class="mb-6">
                    <div class="text-3xl font-bold text-gray-900 mb-1">${formatCurrency(account.balance)}</div>
                    <div class="text-sm text-gray-600">Current Balance</div>
                </div>
                
                <div class="flex justify-between items-center pt-4 border-t border-gray-100">
                    <div class="text-sm text-gray-600">
                        <i class="fas fa-calendar-alt mr-1"></i>
                        ${formatDate(account.createdAt)}
                    </div>
                    <button class="text-blue-600 hover:text-blue-800 font-medium view-account-btn" data-account-id="${account.id}">
                        View Details →
                    </button>
                </div>
            </div>
        `;
    });
    
    accountsContainer.innerHTML = html;
    
    // Add event listeners to account cards and view buttons
    document.querySelectorAll('.account-card, .view-account-btn').forEach(element => {
        element.addEventListener('click', function(e) {
            e.stopPropagation();
            const accountId = this.dataset.accountId;
            if (accountId) {
                viewAccountDetails(accountId);
            }
        });
    });
}

/**
 * View account details
 * @param {string} accountId - Account ID
 */
function viewAccountDetails(accountId) {
    const accounts = JSON.parse(localStorage.getItem('accounts') || '[]');
    const account = accounts.find(acc => acc.id === accountId);
    
    if (!account) return;
    
    const user = getCurrentUser();
    const transactions = getUserTransactions();
    const accountTransactions = transactions.filter(t => t.accountId === accountId).slice(0, 5);
    
    const colorClass = getAccountColorClass(account.color);
    const typeIcon = getAccountTypeIcon(account.type);
    
    let transactionsHtml = '';
    if (accountTransactions.length > 0) {
        accountTransactions.forEach(transaction => {
            const isPositive = transaction.type === 'deposit';
            const amountClass = isPositive ? 'text-green-600' : 'text-red-600';
            const amountPrefix = isPositive ? '+' : '-';
            
            transactionsHtml += `
                <div class="flex justify-between items-center py-3 border-b border-gray-100 last:border-0">
                    <div>
                        <div class="font-medium text-gray-800">${transaction.description}</div>
                        <div class="text-sm text-gray-600">${formatDate(transaction.date)}</div>
                    </div>
                    <div class="${amountClass} font-bold">
                        ${amountPrefix}${formatCurrency(Math.abs(transaction.amount))}
                    </div>
                </div>
            `;
        });
    } else {
        transactionsHtml = `
            <div class="text-center py-4 text-gray-500">
                <p>No transactions for this account yet</p>
            </div>
        `;
    }
    
    const modalContent = document.getElementById('modalContent');
    if (modalContent) {
        modalContent.innerHTML = `
            <div class="mb-8">
                <div class="flex items-center mb-6">
                    <div class="w-16 h-16 ${colorClass} rounded-xl flex items-center justify-center mr-4">
                        <i class="${typeIcon} text-white text-2xl"></i>
                    </div>
                    <div>
                        <h4 class="text-2xl font-bold text-gray-900">${account.name}</h4>
                        <p class="text-gray-600">${account.accountNumber}</p>
                    </div>
                </div>
                
                <div class="grid grid-cols-2 gap-4 mb-8">
                    <div class="bg-gray-50 p-4 rounded-lg">
                        <div class="text-sm text-gray-600 mb-1">Account Type</div>
                        <div class="font-bold text-gray-900">${account.type.charAt(0).toUpperCase() + account.type.slice(1)}</div>
                    </div>
                    <div class="bg-gray-50 p-4 rounded-lg">
                        <div class="text-sm text-gray-600 mb-1">Account Status</div>
                        <div class="font-bold text-green-600">Active</div>
                    </div>
                </div>
                
                <div class="bg-gradient-to-r ${colorClass.replace('bg-', 'from-')} ${colorClass.replace('bg-', 'to-').replace('500', '600')} p-6 rounded-xl text-white mb-8">
                    <div class="text-sm mb-2">Current Balance</div>
                    <div class="text-4xl font-bold">${formatCurrency(account.balance)}</div>
                </div>
                
                <div>
                    <h5 class="text-lg font-bold text-gray-900 mb-4">Recent Transactions</h5>
                    <div class="max-h-64 overflow-y-auto">
                        ${transactionsHtml}
                    </div>
                </div>
            </div>
            
            <div class="flex space-x-4">
                <button class="flex-1 bg-blue-600 text-white font-semibold py-3 rounded-lg hover:bg-blue-700 transition" onclick="window.location.href='transfer.html'">
                    <i class="fas fa-paper-plane mr-2"></i> Transfer Funds
                </button>
                <button id="closeModalBtn" class="flex-1 border border-gray-300 text-gray-700 font-semibold py-3 rounded-lg hover:bg-gray-50 transition">
                    Close
                </button>
            </div>
        `;
        
        // Show modal
        document.getElementById('accountModal').classList.remove('hidden');
        document.getElementById('accountModal').classList.add('flex');
        
        // Add event listener to close button in modal content
        setTimeout(() => {
            const closeBtn = document.querySelector('#modalContent #closeModalBtn');
            if (closeBtn) {
                closeBtn.addEventListener('click', () => {
                    document.getElementById('accountModal').classList.add('hidden');
                    document.getElementById('accountModal').classList.remove('flex');
                });
            }
        }, 100);
    }
}

/**
 * Setup account modals
 */
function setupAccountModals() {
    const addAccountBtn = document.getElementById('addAccountBtn');
    const closeModalBtn = document.getElementById('closeModalBtn');
    const closeAddModalBtn = document.getElementById('closeAddModalBtn');
    const cancelAddAccountBtn = document.getElementById('cancelAddAccountBtn');
    const addAccountForm = document.getElementById('addAccountForm');
    const accountModal = document.getElementById('accountModal');
    const addAccountModal = document.getElementById('addAccountModal');
    
    // Open add account modal
    if (addAccountBtn) {
        addAccountBtn.addEventListener('click', () => {
            addAccountModal.classList.remove('hidden');
            addAccountModal.classList.add('flex');
        });
    }
    
    // Close modals
    [closeModalBtn, closeAddModalBtn, cancelAddAccountBtn].forEach(btn => {
        if (btn) {
            btn.addEventListener('click', () => {
                accountModal.classList.add('hidden');
                accountModal.classList.remove('flex');
                addAccountModal.classList.add('hidden');
                addAccountModal.classList.remove('flex');
            });
        }
    });
    
    // Close modals when clicking outside
    [accountModal, addAccountModal].forEach(modal => {
        if (modal) {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    modal.classList.add('hidden');
                    modal.classList.remove('flex');
                }
            });
        }
    });
    
    // Handle add account form submission
    if (addAccountForm) {
        addAccountForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const user = getCurrentUser();
            if (!user) return;
            
            const accountName = document.getElementById('accountName').value;
            const accountType = document.getElementById('accountType').value;
            const initialBalance = parseFloat(document.getElementById('initialBalance').value) || 0;
            const accountColor = document.querySelector('input[name="accountColor"]:checked').value;
            
            const newAccount = {
                id: 'acc_' + Date.now(),
                userId: user.id,
                accountNumber: generateAccountNumber(),
                name: accountName,
                type: accountType,
                balance: initialBalance,
                color: accountColor,
                createdAt: new Date().toISOString()
            };
            
            // Save account
            const accounts = JSON.parse(localStorage.getItem('accounts') || '[]');
            accounts.push(newAccount);
            localStorage.setItem('accounts', JSON.stringify(accounts));
            
            // Show success message
            showToast('Account created successfully!', 'success');
            
            // Close modal
            addAccountModal.classList.add('hidden');
            addAccountModal.classList.remove('flex');
            
            // Reset form
            addAccountForm.reset();
            
            // Reload accounts
            setTimeout(() => {
                loadAccountsPage();
            }, 500);
        });
    }
}

// ============================================
// TRANSACTIONS PAGE FUNCTIONS
// ============================================

/**
 * Initialize transactions page
 */
function initTransactionsPage() {
    const user = getCurrentUser();
    if (!user) return;
    
    // Load transactions
    loadTransactionsPage();
    
    // Setup filters
    setupTransactionFilters();
    
    // Setup logout button
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function(e) {
            e.preventDefault();
            localStorage.removeItem('currentUser');
            window.location.href = 'login.html';
        });
    }
}

/**
 * Load transactions page data
 */
function loadTransactionsPage() {
    const transactions = getUserTransactions();
    const accounts = getUserAccounts();
    
    // Update statistics
    updateTransactionStatistics(transactions);
    
    // Load transactions table
    loadTransactionsTable(transactions);
    
    // Populate account filter
    populateAccountFilter(accounts);
    
    // Update transaction count
    document.getElementById('transactionCount').textContent = `Showing ${transactions.length} transactions`;
}

/**
 * Update transaction statistics
 * @param {Array} transactions - Array of transaction objects
 */
function updateTransactionStatistics(transactions) {
    const totalDeposits = transactions
        .filter(t => t.type === 'deposit')
        .reduce((sum, t) => sum + t.amount, 0);
    
    const totalWithdrawals = transactions
        .filter(t => t.type === 'withdrawal')
        .reduce((sum, t) => sum + Math.abs(t.amount), 0);
    
    const totalTransfers = transactions
        .filter(t => t.type === 'transfer')
        .reduce((sum, t) => sum + Math.abs(t.amount), 0);
    
    document.getElementById('totalDeposits').textContent = formatCurrency(totalDeposits);
    document.getElementById('totalWithdrawals').textContent = formatCurrency(totalWithdrawals);
    document.getElementById('totalTransfers').textContent = formatCurrency(totalTransfers);
}

/**
 * Load transactions table
 * @param {Array} transactions - Array of transaction objects
 * @param {Object} filters - Filter options
 */
function loadTransactionsTable(transactions, filters = {}) {
    const tableBody = document.getElementById('transactionsTableBody');
    if (!tableBody) return;
    
    // Apply filters
    let filteredTransactions = [...transactions];
    
    if (filters.dateFilter && filters.dateFilter !== 'all') {
        const now = new Date();
        let startDate;
        
        switch(filters.dateFilter) {
            case 'today':
                startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
                break;
            case 'week':
                startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 7);
                break;
            case 'month':
                startDate = new Date(now.getFullYear(), now.getMonth(), 1);
                break;
        }
        
        filteredTransactions = filteredTransactions.filter(t => {
            const transactionDate = new Date(t.date);
            return transactionDate >= startDate;
        });
    }
    
    if (filters.typeFilter && filters.typeFilter !== 'all') {
        filteredTransactions = filteredTransactions.filter(t => t.type === filters.typeFilter);
    }
    
    if (filters.accountFilter && filters.accountFilter !== 'all') {
        filteredTransactions = filteredTransactions.filter(t => t.accountId === filters.accountFilter);
    }
    
    // Update transaction count
    document.getElementById('transactionCount').textContent = `Showing ${filteredTransactions.length} transactions`;
    
    if (filteredTransactions.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="6" class="px-6 py-12 text-center text-gray-500">
                    <i class="fas fa-exchange-alt text-4xl mb-4 opacity-50"></i>
                    <p class="text-lg">No transactions found</p>
                    <p class="mt-2">Make your first transaction to see it here</p>
                </td>
            </tr>
        `;
        return;
    }
    
    let html = '';
    filteredTransactions.forEach(transaction => {
        const isPositive = transaction.type === 'deposit';
        const amountClass = isPositive ? 'text-green-600' : 'text-red-600';
        const amountPrefix = isPositive ? '+' : '-';
        const typeLabel = transaction.type.charAt(0).toUpperCase() + transaction.type.slice(1);
        const statusClass = getStatusClass(transaction.status);
        
        html += `
            <tr class="table-row-hover cursor-pointer view-transaction" data-transaction-id="${transaction.id}">
                <td class="px-6 py-4 whitespace-nowrap">
                    <div class="text-sm text-gray-900">${formatDate(transaction.date)}</div>
                    <div class="text-sm text-gray-600">${formatTime(transaction.date)}</div>
                </td>
                <td class="px-6 py-4">
                    <div class="text-sm font-medium text-gray-900">${transaction.description}</div>
                    <div class="text-sm text-gray-600">Ref: ${transaction.id}</div>
                </td>
                <td class="px-6 py-4">
                    <div class="text-sm text-gray-900">${transaction.accountName}</div>
                    <div class="text-sm text-gray-600">${transaction.accountNumber}</div>
                </td>
                <td class="px-6 py-4">
                    <span class="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                        transaction.type === 'deposit' ? 'bg-green-100 text-green-800' :
                        transaction.type === 'withdrawal' ? 'bg-red-100 text-red-800' :
                        'bg-blue-100 text-blue-800'
                    }">
                        ${typeLabel}
                    </span>
                </td>
                <td class="px-6 py-4">
                    <div class="text-sm font-bold ${amountClass}">
                        ${amountPrefix}${formatCurrency(Math.abs(transaction.amount))}
                    </div>
                </td>
                <td class="px-6 py-4">
                    <span class="status-badge ${statusClass}">${transaction.status}</span>
                </td>
            </tr>
        `;
    });
    
    tableBody.innerHTML = html;
    
    // Add event listeners to view transaction rows
    document.querySelectorAll('.view-transaction').forEach(row => {
        row.addEventListener('click', function() {
            const transactionId = this.dataset.transactionId;
            viewTransactionDetails(transactionId);
        });
    });
}

/**
 * Setup transaction filters
 */
function setupTransactionFilters() {
    const filterBtn = document.getElementById('filterBtn');
    const filtersContainer = document.getElementById('filtersContainer');
    const applyFiltersBtn = document.getElementById('applyFiltersBtn');
    const exportBtn = document.getElementById('exportBtn');
    
    // Toggle filters visibility
    if (filterBtn && filtersContainer) {
        filterBtn.addEventListener('click', () => {
            filtersContainer.classList.toggle('hidden');
        });
    }
    
    // Apply filters
    if (applyFiltersBtn) {
        applyFiltersBtn.addEventListener('click', () => {
            const dateFilter = document.getElementById('dateFilter').value;
            const typeFilter = document.getElementById('typeFilter').value;
            const accountFilter = document.getElementById('accountFilter').value;
            
            const filters = {
                dateFilter,
                typeFilter,
                accountFilter
            };
            
            const transactions = getUserTransactions();
            loadTransactionsTable(transactions, filters);
            
            // Hide filters
            filtersContainer.classList.add('hidden');
        });
    }
    
    // Export transactions
    if (exportBtn) {
        exportBtn.addEventListener('click', () => {
            const transactions = getUserTransactions();
            exportTransactionsToCSV(transactions);
        });
    }
}

/**
 * Populate account filter
 * @param {Array} accounts - Array of account objects
 */
function populateAccountFilter(accounts) {
    const accountFilter = document.getElementById('accountFilter');
    if (!accountFilter) return;
    
    // Clear existing options except the first one
    while (accountFilter.options.length > 1) {
        accountFilter.remove(1);
    }
    
    // Add account options
    accounts.forEach(account => {
        const option = document.createElement('option');
        option.value = account.id;
        option.textContent = `${account.name} (${account.accountNumber})`;
        accountFilter.appendChild(option);
    });
}

/**
 * View transaction details
 * @param {string} transactionId - Transaction ID
 */
function viewTransactionDetails(transactionId) {
    const transactions = JSON.parse(localStorage.getItem('transactions') || '[]');
    const transaction = transactions.find(t => t.id === transactionId);
    
    if (!transaction) return;
    
    const transactionDetails = document.getElementById('transactionDetails');
    if (transactionDetails) {
        const isPositive = transaction.type === 'deposit';
        const amountClass = isPositive ? 'text-green-600' : 'text-red-600';
        const amountPrefix = isPositive ? '+' : '-';
        
        transactionDetails.innerHTML = `
            <div class="space-y-6">
                <div class="flex justify-between items-center">
                    <div>
                        <div class="text-2xl font-bold text-gray-900">${transaction.description}</div>
                        <div class="text-gray-600">${transaction.id}</div>
                    </div>
                    <div class="text-3xl font-bold ${amountClass}">
                        ${amountPrefix}${formatCurrency(Math.abs(transaction.amount))}
                    </div>
                </div>
                
                <div class="grid grid-cols-2 gap-4">
                    <div class="bg-gray-50 p-4 rounded-lg">
                        <div class="text-sm text-gray-600 mb-1">Date & Time</div>
                        <div class="font-bold text-gray-900">${formatDate(transaction.date)} ${formatTime(transaction.date)}</div>
                    </div>
                    <div class="bg-gray-50 p-4 rounded-lg">
                        <div class="text-sm text-gray-600 mb-1">Type</div>
                        <div class="font-bold text-gray-900">${transaction.type.charAt(0).toUpperCase() + transaction.type.slice(1)}</div>
                    </div>
                    <div class="bg-gray-50 p-4 rounded-lg">
                        <div class="text-sm text-gray-600 mb-1">Status</div>
                        <div class="font-bold ${getStatusClass(transaction.status).replace('status-', 'text-')}">${transaction.status}</div>
                    </div>
                    <div class="bg-gray-50 p-4 rounded-lg">
                        <div class="text-sm text-gray-600 mb-1">Account</div>
                        <div class="font-bold text-gray-900">${transaction.accountName}</div>
                    </div>
                </div>
                
                ${transaction.recipient ? `
                    <div class="border-t border-gray-200 pt-6">
                        <h4 class="text-lg font-bold text-gray-900 mb-3">Recipient Details</h4>
                        <div class="bg-gray-50 p-4 rounded-lg">
                            <div class="font-medium text-gray-900">${transaction.recipient.name}</div>
                            <div class="text-gray-600">${transaction.recipient.account}</div>
                            ${transaction.recipient.bank ? `<div class="text-gray-600">${transaction.recipient.bank}</div>` : ''}
                        </div>
                    </div>
                ` : ''}
                
                <div class="border-t border-gray-200 pt-6">
                    <h4 class="text-lg font-bold text-gray-900 mb-3">Additional Information</h4>
                    <div class="bg-gray-50 p-4 rounded-lg">
                        <div class="text-gray-900">${transaction.notes || 'No additional information'}</div>
                    </div>
                </div>
                
                <button id="closeTransactionModalBtn" class="w-full border border-gray-300 text-gray-700 font-semibold py-3 rounded-lg hover:bg-gray-50 transition">
                    Close
                </button>
            </div>
        `;
        
        // Show modal
        document.getElementById('transactionModal').classList.remove('hidden');
        document.getElementById('transactionModal').classList.add('flex');
    }
}

// ============================================
// TRANSFER PAGE FUNCTIONS
// ============================================

/**
 * Initialize transfer page
 */
function initTransferPage() {
    const user = getCurrentUser();
    if (!user) return;
    
    // Load transfer page
    loadTransferPage();
    
    // Setup transfer form
    setupTransferForm();
    
    // Setup logout button
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function(e) {
            e.preventDefault();
            localStorage.removeItem('currentUser');
            window.location.href = 'login.html';
        });
    }
}

/**
 * Load transfer page data
 */
function loadTransferPage() {
    const accounts = getUserAccounts();
    const transactions = getUserTransactions();
    
    // Load from account selection
    loadFromAccountSelection(accounts);
    
    // Load to account options
    loadToAccountOptions(accounts);
    
    // Load recent transfers
    loadRecentTransfers(transactions);
    
    // Setup transfer type toggle
    setupTransferTypeToggle();
}

/**
 * Load from account selection
 * @param {Array} accounts - Array of account objects
 */
function loadFromAccountSelection(accounts) {
    const fromAccountSelection = document.getElementById('fromAccountSelection');
    if (!fromAccountSelection) return;
    
    if (accounts.length === 0) {
        fromAccountSelection.innerHTML = `
            <div class="text-center py-6 col-span-2 text-gray-500">
                <i class="fas fa-wallet text-3xl mb-3 opacity-50"></i>
                <p>No accounts available</p>
            </div>
        `;
        return;
    }
    
    let html = '';
    accounts.forEach(account => {
        const colorClass = getAccountColorClass(account.color);
        const typeIcon = getAccountTypeIcon(account.type);
        
        html += `
            <div>
                <input type="radio" name="fromAccount" id="account_${account.id}" value="${account.id}" class="hidden peer" ${account.id === accounts[0].id ? 'checked' : ''}>
                <label for="account_${account.id}" class="block border-2 border-gray-200 rounded-xl p-4 cursor-pointer peer-checked:border-blue-500 peer-checked:bg-blue-50 transition">
                    <div class="flex items-center">
                        <div class="w-10 h-10 ${colorClass} rounded-lg flex items-center justify-center mr-3">
                            <i class="${typeIcon} text-white"></i>
                        </div>
                        <div class="flex-1">
                            <div class="font-bold text-gray-900">${account.name}</div>
                            <div class="text-sm text-gray-600">${account.accountNumber}</div>
                        </div>
                        <div class="text-right">
                            <div class="font-bold text-gray-900">${formatCurrency(account.balance)}</div>
                            <div class="text-xs text-gray-600">Available</div>
                        </div>
                    </div>
                </label>
            </div>
        `;
    });
    
    fromAccountSelection.innerHTML = html;
    
    // Add event listeners to update available balance
    document.querySelectorAll('input[name="fromAccount"]').forEach(radio => {
        radio.addEventListener('change', function() {
            const accountId = this.value;
            const account = accounts.find(acc => acc.id === accountId);
            if (account) {
                document.getElementById('availableBalance').textContent = formatCurrency(account.balance);
            }
        });
    });
    
    // Set initial available balance
    if (accounts.length > 0) {
        document.getElementById('availableBalance').textContent = formatCurrency(accounts[0].balance);
    }
}

/**
 * Load to account options
 * @param {Array} accounts - Array of account objects
 */
function loadToAccountOptions(accounts) {
    const toAccountSelect = document.getElementById('toAccount');
    if (!toAccountSelect) return;
    
    // Clear existing options except the first one
    while (toAccountSelect.options.length > 1) {
        toAccountSelect.remove(1);
    }
    
    // Add account options (excluding the currently selected from account)
    const fromAccount = document.querySelector('input[name="fromAccount"]:checked');
    const fromAccountId = fromAccount ? fromAccount.value : '';
    
    accounts.forEach(account => {
        if (account.id !== fromAccountId) {
            const option = document.createElement('option');
            option.value = account.id;
            option.textContent = `${account.name} (${account.accountNumber}) - ${formatCurrency(account.balance)}`;
            toAccountSelect.appendChild(option);
        }
    });
    
    // Update to account options when from account changes
    document.querySelectorAll('input[name="fromAccount"]').forEach(radio => {
        radio.addEventListener('change', () => {
            loadToAccountOptions(accounts);
        });
    });
}

/**
 * Setup transfer type toggle
 */
function setupTransferTypeToggle() {
    const internalBtn = document.getElementById('internalBtn');
    const externalBtn = document.getElementById('externalBtn');
    const internalTransfer = document.getElementById('internalTransfer');
    const externalTransfer = document.getElementById('externalTransfer');
    
    if (internalBtn && externalBtn && internalTransfer && externalTransfer) {
        internalBtn.addEventListener('click', () => {
            internalBtn.classList.add('border-blue-600', 'text-blue-600', 'bg-blue-50');
            internalBtn.classList.remove('border-gray-300', 'text-gray-700');
            externalBtn.classList.remove('border-blue-600', 'text-blue-600', 'bg-blue-50');
            externalBtn.classList.add('border-gray-300', 'text-gray-700');
            internalTransfer.classList.remove('hidden');
            externalTransfer.classList.add('hidden');
        });
        
        externalBtn.addEventListener('click', () => {
            externalBtn.classList.add('border-blue-600', 'text-blue-600', 'bg-blue-50');
            externalBtn.classList.remove('border-gray-300', 'text-gray-700');
            internalBtn.classList.remove('border-blue-600', 'text-blue-600', 'bg-blue-50');
            internalBtn.classList.add('border-gray-300', 'text-gray-700');
            externalTransfer.classList.remove('hidden');
            internalTransfer.classList.add('hidden');
        });
    }
}

/**
 * Setup transfer form
 */
function setupTransferForm() {
    const transferForm = document.getElementById('transferForm');
    const confirmationModal = document.getElementById('confirmationModal');
    const successModal = document.getElementById('successModal');
    const closeConfirmationBtn = document.getElementById('closeConfirmationBtn');
    const cancelTransferBtn = document.getElementById('cancelTransferBtn');
    const confirmTransferBtn = document.getElementById('confirmTransferBtn');
    const closeSuccessBtn = document.getElementById('closeSuccessBtn');
    const viewTransactionBtn = document.getElementById('viewTransactionBtn');
    
    if (!transferForm) return;
    
    transferForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        // Get form values
        const fromAccountId = document.querySelector('input[name="fromAccount"]:checked').value;
        const transferType = document.getElementById('internalBtn').classList.contains('border-blue-600') ? 'internal' : 'external';
        const amount = parseFloat(document.getElementById('amount').value);
        const description = document.getElementById('description').value;
        
        // Get accounts
        const accounts = JSON.parse(localStorage.getItem('accounts') || '[]');
        const fromAccount = accounts.find(acc => acc.id === fromAccountId);
        
        // Validate amount
        if (!amount || amount <= 0) {
            showToast('Please enter a valid amount', 'error');
            return;
        }
        
        if (amount > fromAccount.balance) {
            showToast('Insufficient funds', 'error');
            return;
        }
        
        if (amount > 5000) {
            showToast('Amount exceeds per transaction limit of $5,000', 'error');
            return;
        }
        
        // Get recipient details
        let recipient = null;
        let toAccountId = null;
        
        if (transferType === 'internal') {
            toAccountId = document.getElementById('toAccount').value;
            const toAccount = accounts.find(acc => acc.id === toAccountId);
            
            if (!toAccount) {
                showToast('Please select a recipient account', 'error');
                return;
            }
            
            if (fromAccountId === toAccountId) {
                showToast('Cannot transfer to the same account', 'error');
                return;
            }
            
            recipient = {
                name: 'Internal Transfer',
                account: toAccount.accountNumber,
                bank: 'SecureBank'
            };
        } else {
            const recipientName = document.getElementById('recipientName').value;
            const accountNumber = document.getElementById('accountNumber').value;
            const bankName = document.getElementById('bankName').value;
            
            if (!recipientName || !accountNumber || !bankName) {
                showToast('Please fill all recipient details', 'error');
                return;
            }
            
            recipient = {
                name: recipientName,
                account: accountNumber,
                bank: bankName
            };
        }
        
        // Prepare confirmation details
        const confirmationDetails = document.getElementById('confirmationDetails');
        if (confirmationDetails) {
            confirmationDetails.innerHTML = `
                <div class="space-y-4">
                    <div class="flex justify-between">
                        <span class="text-gray-600">From Account:</span>
                        <span class="font-bold">${fromAccount.name}</span>
                    </div>
                    <div class="flex justify-between">
                        <span class="text-gray-600">Amount:</span>
                        <span class="text-2xl font-bold text-blue-600">${formatCurrency(amount)}</span>
                    </div>
                    <div class="flex justify-between">
                        <span class="text-gray-600">Recipient:</span>
                        <span class="font-bold">${recipient.name}</span>
                    </div>
                    ${recipient.account ? `
                        <div class="flex justify-between">
                            <span class="text-gray-600">Account Number:</span>
                            <span class="font-mono">${recipient.account}</span>
                        </div>
                    ` : ''}
                    ${recipient.bank ? `
                        <div class="flex justify-between">
                            <span class="text-gray-600">Bank:</span>
                            <span>${recipient.bank}</span>
                        </div>
                    ` : ''}
                    <div class="flex justify-between">
                        <span class="text-gray-600">Description:</span>
                        <span>${description || 'No description'}</span>
                    </div>
                    <div class="pt-4 border-t border-gray-200">
                        <div class="flex justify-between font-bold">
                            <span>Total:</span>
                            <span>${formatCurrency(amount)}</span>
                        </div>
                    </div>
                </div>
            `;
        }
        
        // Store transfer data for confirmation
        window.pendingTransfer = {
            fromAccountId,
            toAccountId,
            transferType,
            amount,
            description,
            recipient
        };
        
        // Show confirmation modal
        confirmationModal.classList.remove('hidden');
        confirmationModal.classList.add('flex');
    });
    
    // Close confirmation modal
    [closeConfirmationBtn, cancelTransferBtn].forEach(btn => {
        if (btn) {
            btn.addEventListener('click', () => {
                confirmationModal.classList.add('hidden');
                confirmationModal.classList.remove('flex');
                delete window.pendingTransfer;
            });
        }
    });
    
    // Confirm transfer
    if (confirmTransferBtn) {
        confirmTransferBtn.addEventListener('click', () => {
            const pendingTransfer = window.pendingTransfer;
            if (!pendingTransfer) return;
            
            const user = getCurrentUser();
            const accounts = JSON.parse(localStorage.getItem('accounts') || '[]');
            
            // Update from account balance
            const fromAccount = updateAccountBalance(pendingTransfer.fromAccountId, -pendingTransfer.amount);
            
            // Update to account balance for internal transfers
            if (pendingTransfer.transferType === 'internal' && pendingTransfer.toAccountId) {
                updateAccountBalance(pendingTransfer.toAccountId, pendingTransfer.amount);
            }
            
            // Create transaction record
            const transaction = {
                id: generateTransactionId(),
                userId: user.id,
                accountId: pendingTransfer.fromAccountId,
                accountName: fromAccount.name,
                accountNumber: fromAccount.accountNumber,
                type: 'transfer',
                amount: -pendingTransfer.amount,
                description: pendingTransfer.description || 'Funds Transfer',
                recipient: pendingTransfer.recipient,
                date: new Date().toISOString(),
                status: 'completed',
                notes: `Transfer to ${pendingTransfer.recipient.name}`
            };
            
            addTransaction(transaction);
            
            // Show success details
            const successDetails = document.getElementById('successDetails');
            if (successDetails) {
                successDetails.innerHTML = `
                    <div class="text-center">
                        <div class="text-2xl font-bold text-gray-900 mb-2">${formatCurrency(pendingTransfer.amount)}</div>
                        <div class="text-gray-600">Successfully transferred to</div>
                        <div class="font-bold text-gray-900 mt-1">${pendingTransfer.recipient.name}</div>
                        <div class="text-sm text-gray-600 mt-2">Reference: ${transaction.id}</div>
                    </div>
                `;
            }
            
            // Store transaction ID for view button
            window.lastTransactionId = transaction.id;
            
            // Hide confirmation modal, show success modal
            confirmationModal.classList.add('hidden');
            confirmationModal.classList.remove('flex');
            successModal.classList.remove('hidden');
            successModal.classList.add('flex');
            
            // Clean up pending transfer
            delete window.pendingTransfer;
            
            // Update recent transfers
            const transactions = getUserTransactions();
            loadRecentTransfers(transactions);
            
            // Reset form
            document.getElementById('transferForm').reset();
            
            // Update available balance
            const accounts = getUserAccounts();
            const fromAccount = accounts.find(acc => acc.id === pendingTransfer.fromAccountId);
            if (fromAccount) {
                document.getElementById('availableBalance').textContent = formatCurrency(fromAccount.balance);
            }
        });
    }
    
    // Close success modal
    if (closeSuccessBtn) {
        closeSuccessBtn.addEventListener('click', () => {
            successModal.classList.add('hidden');
            successModal.classList.remove('flex');
        });
    }
    
    // View transaction button
    if (viewTransactionBtn) {
        viewTransactionBtn.addEventListener('click', () => {
            successModal.classList.add('hidden');
            successModal.classList.remove('flex');
            window.location.href = 'transactions.html';
        });
    }
    
    // Close modals when clicking outside
    [confirmationModal, successModal].forEach(modal => {
        if (modal) {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    modal.classList.add('hidden');
                    modal.classList.remove('flex');
                    if (modal === confirmationModal) {
                        delete window.pendingTransfer;
                    }
                }
            });
        }
    });
}

/**
 * Load recent transfers
 * @param {Array} transactions - Array of transaction objects
 */
function loadRecentTransfers(transactions) {
    const recentTransfers = document.getElementById('recentTransfers');
    if (!recentTransfers) return;
    
    const transferTransactions = transactions
        .filter(t => t.type === 'transfer')
        .slice(0, 3);
    
    if (transferTransactions.length === 0) {
        recentTransfers.innerHTML = `
            <div class="text-center py-6 text-gray-500">
                <i class="fas fa-exchange-alt text-3xl mb-3 opacity-50"></i>
                <p class="text-sm">No recent transfers</p>
            </div>
        `;
        return;
    }
    
    let html = '';
    transferTransactions.forEach(transaction => {
        const recipientName = transaction.recipient?.name || 'Unknown';
        
        html += `
            <div class="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div class="flex items-center">
                    <div class="w-10 h-10 bg-white rounded-full flex items-center justify-center mr-3">
                        <i class="fas fa-user text-blue-600"></i>
                    </div>
                    <div>
                        <div class="font-medium text-gray-900">${recipientName}</div>
                        <div class="text-sm text-gray-600">${formatDate(transaction.date)}</div>
                    </div>
                </div>
                <div class="text-right">
                    <div class="font-bold text-red-600">-${formatCurrency(Math.abs(transaction.amount))}</div>
                    <div class="text-xs text-green-600">Completed</div>
                </div>
            </div>
        `;
    });
    
    recentTransfers.innerHTML = html;
}

// ============================================
// PROFILE PAGE FUNCTIONS
// ============================================

/**
 * Initialize profile page
 */
function initProfilePage() {
    const user = getCurrentUser();
    if (!user) return;
    
    // Load profile data
    loadProfileData(user);
    
    // Setup profile modals
    setupProfileModals();
    
    // Setup logout button
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function(e) {
            e.preventDefault();
            localStorage.removeItem('currentUser');
            window.location.href = 'login.html';
        });
    }
}

/**
 * Load profile data
 * @param {Object} user - User object
 */
function loadProfileData(user) {
    // Update last password change (simulated)
    const lastPasswordChange = document.getElementById('lastPasswordChange');
    if (lastPasswordChange) {
        const changeDate = new Date(user.createdAt);
        const now = new Date();
        const diffMonths = Math.floor((now - changeDate) / (1000 * 60 * 60 * 24 * 30));
        lastPasswordChange.textContent = diffMonths === 0 ? 'Never' : `${diffMonths} months ago`;
    }
    
    // Update last login time
    const lastLoginTime = document.getElementById('lastLoginTime');
    if (lastLoginTime && user.lastLogin) {
        const lastLogin = new Date(user.lastLogin);
        const now = new Date();
        const diffHours = Math.floor((now - lastLogin) / (1000 * 60 * 60));
        
        if (diffHours < 1) {
            lastLoginTime.textContent = 'Just now';
        } else if (diffHours < 24) {
            lastLoginTime.textContent = `${diffHours} hours ago`;
        } else {
            lastLoginTime.textContent = lastLogin.toLocaleDateString();
        }
    }
    
    // Load linked accounts
    loadLinkedAccounts();
    
    // Setup preference toggles
    setupPreferenceToggles(user);
}

/**
 * Load linked accounts
 */
function loadLinkedAccounts() {
    const linkedAccounts = document.getElementById('linkedAccounts');
    if (!linkedAccounts) return;
    
    const accounts = getUserAccounts();
    
    if (accounts.length === 0) {
        linkedAccounts.innerHTML = `
            <div class="text-center py-8 text-gray-500">
                <i class="fas fa-link text-3xl mb-3 opacity-50"></i>
                <p>No linked accounts yet</p>
            </div>
        `;
        return;
    }
    
    let html = '';
    accounts.forEach(account => {
        const colorClass = getAccountColorClass(account.color);
        const typeIcon = getAccountTypeIcon(account.type);
        
        html += `
            <div class="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                <div class="flex items-center">
                    <div class="w-12 h-12 ${colorClass} rounded-lg flex items-center justify-center mr-4">
                        <i class="${typeIcon} text-white"></i>
                    </div>
                    <div>
                        <div class="font-bold text-gray-900">${account.name}</div>
                        <div class="text-sm text-gray-600">${account.accountNumber}</div>
                    </div>
                </div>
                <div class="text-right">
                    <div class="font-bold text-gray-900">${formatCurrency(account.balance)}</div>
                    <div class="text-sm text-gray-600">${account.type}</div>
                </div>
            </div>
        `;
    });
    
    linkedAccounts.innerHTML = html;
}

/**
 * Setup preference toggles
 * @param {Object} user - User object
 */
function setupPreferenceToggles(user) {
    // Load saved preferences
    const preferences = JSON.parse(localStorage.getItem(`preferences_${user.id}`) || '{}');
    
    // Set toggle states
    const emailToggle = document.getElementById('emailNotifications');
    const smsToggle = document.getElementById('smsNotifications');
    const twoFactorToggle = document.getElementById('twoFactorAuth');
    
    if (emailToggle) emailToggle.checked = preferences.emailNotifications !== false;
    if (smsToggle) smsToggle.checked = preferences.smsNotifications !== false;
    if (twoFactorToggle) twoFactorToggle.checked = preferences.twoFactorAuth === true;
    
    // Save preferences when toggles change
    [emailToggle, smsToggle, twoFactorToggle].forEach(toggle => {
        if (toggle) {
            toggle.addEventListener('change', function() {
                const preferences = JSON.parse(localStorage.getItem(`preferences_${user.id}`) || '{}');
                
                if (this.id === 'emailNotifications') {
                    preferences.emailNotifications = this.checked;
                } else if (this.id === 'smsNotifications') {
                    preferences.smsNotifications = this.checked;
                } else if (this.id === 'twoFactorAuth') {
                    preferences.twoFactorAuth = this.checked;
                }
                
                localStorage.setItem(`preferences_${user.id}`, JSON.stringify(preferences));
                showToast('Preferences updated', 'success');
            });
        }
    });
}

/**
 * Setup profile modals
 */
function setupProfileModals() {
    const editProfileBtn = document.getElementById('editProfileBtn');
    const editProfileModal = document.getElementById('editProfileModal');
    const closeEditProfileBtn = document.getElementById('closeEditProfileBtn');
    const cancelEditProfileBtn = document.getElementById('cancelEditProfileBtn');
    const editProfileForm = document.getElementById('editProfileForm');
    
    // Open edit profile modal
    if (editProfileBtn && editProfileModal) {
        editProfileBtn.addEventListener('click', () => {
            const user = getCurrentUser();
            if (!user) return;
            
            // Populate form with current user data
            document.getElementById('editFirstName').value = user.firstName;
            document.getElementById('editLastName').value = user.lastName;
            document.getElementById('editEmail').value = user.email;
            
            editProfileModal.classList.remove('hidden');
            editProfileModal.classList.add('flex');
        });
    }
    
    // Close edit profile modal
    [closeEditProfileBtn, cancelEditProfileBtn].forEach(btn => {
        if (btn && editProfileModal) {
            btn.addEventListener('click', () => {
                editProfileModal.classList.add('hidden');
                editProfileModal.classList.remove('flex');
            });
        }
    });
    
    // Close modal when clicking outside
    if (editProfileModal) {
        editProfileModal.addEventListener('click', (e) => {
            if (e.target === editProfileModal) {
                editProfileModal.classList.add('hidden');
                editProfileModal.classList.remove('flex');
            }
        });
    }
    
    // Handle edit profile form submission
    if (editProfileForm) {
        editProfileForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const user = getCurrentUser();
            if (!user) return;
            
            // Get updated values
            const firstName = document.getElementById('editFirstName').value;
            const lastName = document.getElementById('editLastName').value;
            const email = document.getElementById('editEmail').value;
            
            // Update user data
            const users = getAllUsers();
            const userIndex = users.findIndex(u => u.id === user.id);
            
            if (userIndex !== -1) {
                users[userIndex].firstName = firstName;
                users[userIndex].lastName = lastName;
                users[userIndex].email = email;
                
                // Save updated users
                localStorage.setItem('users', JSON.stringify(users));
                
                // Update current user
                localStorage.setItem('currentUser', JSON.stringify(users[userIndex]));
                
                // Update UI
                updateUserDisplay(users[userIndex]);
                
                // Show success message
                showToast('Profile updated successfully', 'success');
                
                // Close modal
                editProfileModal.classList.add('hidden');
                editProfileModal.classList.remove('flex');
            }
        });
    }
}

// ============================================
// HELPER FUNCTIONS
// ============================================

/**
 * Format date
 * @param {string} dateString - ISO date string
 * @returns {string} Formatted date
 */
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

/**
 * Format time
 * @param {string} dateString - ISO date string
 * @returns {string} Formatted time
 */
function formatTime(dateString) {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit'
    });
}

/**
 * Get account color class
 * @param {string} color - Color name
 * @returns {string} Tailwind CSS class
 */
function getAccountColorClass(color) {
    const colorMap = {
        blue: 'bg-blue-500',
        green: 'bg-green-500',
        purple: 'bg-purple-500',
        orange: 'bg-orange-500',
        red: 'bg-red-500',
        teal: 'bg-teal-500'
    };
    return colorMap[color] || 'bg-blue-500';
}

/**
 * Get account type icon
 * @param {string} type - Account type
 * @returns {string} FontAwesome icon class
 */
function getAccountTypeIcon(type) {
    const iconMap = {
        checking: 'fas fa-university',
        savings: 'fas fa-piggy-bank',
        business: 'fas fa-briefcase',
        investment: 'fas fa-chart-line',
        credit: 'fas fa-credit-card',
        loan: 'fas fa-hand-holding-usd'
    };
    return iconMap[type] || 'fas fa-wallet';
}

/**
 * Get transaction icon
 * @param {string} type - Transaction type
 * @returns {string} FontAwesome icon class
 */
function getTransactionIcon(type) {
    const iconMap = {
        deposit: 'fas fa-arrow-down',
        withdrawal: 'fas fa-arrow-up',
        transfer: 'fas fa-exchange-alt',
        received: 'fas fa-download',
        payment: 'fas fa-credit-card',
        refund: 'fas fa-undo'
    };
    return iconMap[type] || 'fas fa-exchange-alt';
}

/**
 * Get status class
 * @param {string} status - Status string
 * @returns {string} CSS class
 */
function getStatusClass(status) {
    const classMap = {
        completed: 'status-success',
        pending: 'status-pending',
        failed: 'status-failed',
        processing: 'status-pending',
        cancelled: 'status-failed'
    };
    return classMap[status] || 'status-pending';
}

/**
 * Export transactions to CSV
 * @param {Array} transactions - Array of transaction objects
 */
function exportTransactionsToCSV(transactions) {
    if (transactions.length === 0) {
        showToast('No transactions to export', 'warning');
        return;
    }
    
    // Convert transactions to CSV
    const headers = ['Date', 'Description', 'Account', 'Type', 'Amount', 'Status'];
    const csvRows = [headers.join(',')];
    
    transactions.forEach(transaction => {
        const row = [
            formatDate(transaction.date),
            `"${transaction.description}"`,
            `"${transaction.accountName}"`,
            transaction.type,
            transaction.amount,
            transaction.status
        ];
        csvRows.push(row.join(','));
    });
    
    const csvContent = csvRows.join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    
    a.setAttribute('hidden', '');
    a.setAttribute('href', url);
    a.setAttribute('download', `transactions_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    
    showToast('Transactions exported successfully', 'success');
}

/**
 * Load account activity
 * @param {Array} transactions - Array of transaction objects
 */
function loadAccountActivity(transactions) {
    const accountActivity = document.getElementById('accountActivity');
    if (!accountActivity) return;
    
    const recentTransactions = transactions.slice(0, 5);
    
    if (recentTransactions.length === 0) {
        accountActivity.innerHTML = `
            <div class="text-center py-8 text-gray-500">
                <i class="fas fa-exchange-alt text-4xl mb-4 opacity-50"></i>
                <p>No account activity yet</p>
            </div>
        `;
        return;
    }
    
    let html = '';
    recentTransactions.forEach(transaction => {
        const isPositive = transaction.type === 'deposit';
        const amountClass = isPositive ? 'text-green-600' : 'text-red-600';
        const amountPrefix = isPositive ? '+' : '-';
        const icon = getTransactionIcon(transaction.type);
        
        html += `
            <div class="flex items-center justify-between py-4 border-b border-gray-100 last:border-0">
                <div class="flex items-center">
                    <div class="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mr-4">
                        <i class="${icon} text-gray-600"></i>
                    </div>
                    <div>
                        <div class="font-medium text-gray-800">${transaction.description}</div>
                        <div class="text-sm text-gray-600">${transaction.accountName} • ${formatDate(transaction.date)}</div>
                    </div>
                </div>
                <div class="text-right">
                    <div class="${amountClass} font-bold">${amountPrefix}${formatCurrency(Math.abs(transaction.amount))}</div>
                    <div class="text-xs text-gray-600">${transaction.status}</div>
                </div>
            </div>
        `;
    });
    
    accountActivity.innerHTML = html;
}

// ============================================
// HOME PAGE FUNCTIONS
// ============================================

/**
 * Initialize home page
 */
function initHomePage() {
    // Check if user is already logged in
    const user = getCurrentUser();
    if (user) {
        // Update login/signup buttons to dashboard link
        const loginLink = document.querySelector('a[href="login.html"]');
        const signupLink = document.querySelector('a[href="register.html"]');
        
        if (loginLink && signupLink) {
            loginLink.href = 'dashboard.html';
            loginLink.textContent = 'Dashboard';
            signupLink.href = 'dashboard.html';
            signupLink.textContent = 'Go to Dashboard';
            signupLink.classList.remove('bg-blue-600', 'hover:bg-blue-700');
            signupLink.classList.add('bg-green-600', 'hover:bg-green-700');
        }
    }
}

// ============================================
// INITIAL DATA SETUP (for demo purposes)
// ============================================

/**
 * Initialize demo data if needed
 */
function initDemoData() {
    // Check if demo data already exists
    if (localStorage.getItem('demoDataInitialized')) {
        return;
    }
    
    // Create demo user if no users exist
    const users = getAllUsers();
    if (users.length === 0) {
        const demoUser = {
            id: 'user_demo',
            firstName: 'John',
            lastName: 'Doe',
            email: 'john@example.com',
            password: 'password123',
            phone: '+1 (555) 123-4567',
            createdAt: new Date().toISOString(),
            lastLogin: new Date().toISOString(),
            isActive: true
        };
        
        users.push(demoUser);
        localStorage.setItem('users', JSON.stringify(users));
        
        // Create demo accounts
        const demoAccounts = [
            {
                id: 'acc_demo1',
                userId: 'user_demo',
                accountNumber: generateAccountNumber(),
                name: 'Main Checking Account',
                type: 'checking',
                balance: 12500.75,
                color: 'blue',
                createdAt: new Date('2023-01-15').toISOString()
            },
            {
                id: 'acc_demo2',
                userId: 'user_demo',
                accountNumber: generateAccountNumber(),
                name: 'Savings Account',
                type: 'savings',
                balance: 32500.50,
                color: 'green',
                createdAt: new Date('2023-02-20').toISOString()
            },
            {
                id: 'acc_demo3',
                userId: 'user_demo',
                accountNumber: generateAccountNumber(),
                name: 'Investment Portfolio',
                type: 'investment',
                balance: 87500.25,
                color: 'purple',
                createdAt: new Date('2023-03-10').toISOString()
            }
        ];
        
        localStorage.setItem('accounts', JSON.stringify(demoAccounts));
        
        // Create demo transactions
        const demoTransactions = [
            {
                id: generateTransactionId(),
                userId: 'user_demo',
                accountId: 'acc_demo1',
                accountName: 'Main Checking Account',
                accountNumber: demoAccounts[0].accountNumber,
                type: 'deposit',
                amount: 2500.00,
                description: 'Salary Deposit',
                date: new Date('2023-10-01').toISOString(),
                status: 'completed'
            },
            {
                id: generateTransactionId(),
                userId: 'user_demo',
                accountId: 'acc_demo1',
                accountName: 'Main Checking Account',
                accountNumber: demoAccounts[0].accountNumber,
                type: 'withdrawal',
                amount: -1200.50,
                description: 'Rent Payment',
                date: new Date('2023-10-03').toISOString(),
                status: 'completed'
            },
            {
                id: generateTransactionId(),
                userId: 'user_demo',
                accountId: 'acc_demo1',
                accountName: 'Main Checking Account',
                accountNumber: demoAccounts[0].accountNumber,
                type: 'transfer',
                amount: -500.00,
                description: 'Transfer to Savings',
                recipient: { name: 'Savings Account', account: demoAccounts[1].accountNumber },
                date: new Date('2023-10-05').toISOString(),
                status: 'completed'
            },
            {
                id: generateTransactionId(),
                userId: 'user_demo',
                accountId: 'acc_demo2',
                accountName: 'Savings Account',
                accountNumber: demoAccounts[1].accountNumber,
                type: 'deposit',
                amount: 500.00,
                description: 'Transfer from Checking',
                date: new Date('2023-10-05').toISOString(),
                status: 'completed'
            }
        ];
        
        localStorage.setItem('transactions', JSON.stringify(demoTransactions));
        
        // Mark demo data as initialized
        localStorage.setItem('demoDataInitialized', 'true');
        
        console.log('Demo data initialized successfully');
    }
}

// Initialize demo data on page load
initDemoData();