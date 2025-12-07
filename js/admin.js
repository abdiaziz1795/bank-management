/**
 * SecureBank - Admin Panel JavaScript
 * Manages all admin functionality
 */

// Initialize admin panel when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    // Check admin authentication
    checkAdminAuthentication();
    
    // Check which admin page we're on
    const path = window.location.pathname;
    const page = path.split('/').pop();
    
    // Initialize based on current page
    switch(page) {
        case 'index.html':
        case '':
            initAdminDashboard();
            break;
        case 'users.html':
            initAdminUsers();
            break;
        case 'all-accounts.html':
            initAdminAccounts();
            break;
        case 'all-transactions.html':
            initAdminTransactions();
            break;
        case 'settings.html':
            initAdminSettings();
            break;
    }
});

// ============================================
// ADMIN AUTHENTICATION FUNCTIONS
// ============================================

/**
 * Check admin authentication
 */
function checkAdminAuthentication() {
    // Check if user is admin
    const admin = localStorage.getItem('adminUser');
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
    
    // Default admin credentials (for demo)
    const defaultAdmin = {
        id: 'admin_1',
        email: 'admin@securebank.com',
        password: 'admin123',
        firstName: 'Super',
        lastName: 'Admin',
        role: 'admin',
        isActive: true
    };
    
    // Create admin user if doesn't exist
    if (!admin) {
        localStorage.setItem('adminUser', JSON.stringify(defaultAdmin));
    }
    
    // Check if current user is admin
    if (currentUser.email === 'admin@securebank.com' || currentUser.role === 'admin') {
        return true;
    }
    
    // For demo purposes, we'll allow access from any page
    // In production, you would redirect to admin login
    return true;
}

/**
 * Get admin user
 * @returns {Object} Admin user object
 */
function getAdminUser() {
    const admin = localStorage.getItem('adminUser');
    return admin ? JSON.parse(admin) : null;
}

/**
 * Get all admin users
 * @returns {Array} Array of admin users
 */
function getAllAdmins() {
    const admins = localStorage.getItem('admins');
    return admins ? JSON.parse(admins) : [];
}

// ============================================
// ADMIN DASHBOARD FUNCTIONS
// ============================================

/**
 * Initialize admin dashboard
 */
function initAdminDashboard() {
    // Load dashboard data
    loadAdminDashboard();
    
    // Setup event listeners
    setupAdminDashboardEvents();
}

/**
 * Load admin dashboard data
 */
function loadAdminDashboard() {
    // Get all data
    const users = getAllUsers();
    const accounts = JSON.parse(localStorage.getItem('accounts') || '[]');
    const transactions = JSON.parse(localStorage.getItem('transactions') || '[]');
    
    // Update statistics
    updateAdminStatistics(users, accounts, transactions);
    
    // Load recent users
    loadRecentUsers(users);
    
    // Load system activity
    loadSystemActivity(transactions);
    
    // Load recent transactions
    loadAdminRecentTransactions(transactions);
}

/**
 * Update admin statistics
 * @param {Array} users - Array of users
 * @param {Array} accounts - Array of accounts
 * @param {Array} transactions - Array of transactions
 */
function updateAdminStatistics(users, accounts, transactions) {
    // Total users
    document.getElementById('totalUsers').textContent = users.length;
    
    // Calculate user growth (demo - 5% monthly growth)
    const userGrowth = Math.round(users.length * 0.05);
    document.getElementById('userGrowth').textContent = `${userGrowth}%`;
    
    // Total accounts
    document.getElementById('totalAccounts').textContent = accounts.length;
    
    // Calculate account growth
    const accountGrowth = Math.round(accounts.length * 0.08);
    document.getElementById('accountGrowth').textContent = `${accountGrowth}%`;
    
    // Total transactions
    document.getElementById('totalTransactions').textContent = transactions.length;
    
    // Calculate transaction growth
    const transactionGrowth = Math.round(transactions.length * 0.12);
    document.getElementById('transactionGrowth').textContent = `${transactionGrowth}%`;
    
    // Total bank balance
    const totalBalance = accounts.reduce((sum, account) => sum + account.balance, 0);
    document.getElementById('totalBalance').textContent = formatCurrency(totalBalance);
    
    // Calculate balance growth
    const balanceGrowth = Math.round((totalBalance / 1000000) * 100);
    document.getElementById('balanceGrowth').textContent = `${balanceGrowth}%`;
}

/**
 * Load recent users for admin dashboard
 * @param {Array} users - Array of users
 */
function loadRecentUsers(users) {
    const recentUsersTable = document.getElementById('recentUsersTable');
    if (!recentUsersTable) return;
    
    // Sort users by creation date (newest first)
    const recentUsers = [...users]
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 5);
    
    if (recentUsers.length === 0) {
        recentUsersTable.innerHTML = `
            <tr>
                <td colspan="5" class="px-4 py-8 text-center text-gray-500">
                    <i class="fas fa-users text-3xl mb-3 opacity-50"></i>
                    <p>No users found</p>
                </td>
            </tr>
        `;
        return;
    }
    
    let html = '';
    recentUsers.forEach(user => {
        // Get user's accounts
        const userAccounts = JSON.parse(localStorage.getItem('accounts') || '[]')
            .filter(account => account.userId === user.id);
        
        html += `
            <tr class="hover:bg-gray-50">
                <td class="px-4 py-3">
                    <div class="flex items-center">
                        <div class="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center mr-3">
                            <i class="fas fa-user text-blue-600"></i>
                        </div>
                        <div>
                            <div class="font-medium text-gray-900">${user.firstName} ${user.lastName}</div>
                        </div>
                    </div>
                </td>
                <td class="px-4 py-3">
                    <div class="text-sm text-gray-900">${user.email}</div>
                </td>
                <td class="px-4 py-3">
                    <div class="text-sm text-gray-900">${userAccounts.length}</div>
                </td>
                <td class="px-4 py-3">
                    <div class="text-sm text-gray-600">${formatDate(user.createdAt)}</div>
                </td>
                <td class="px-4 py-3">
                    <span class="inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        user.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                    }">
                        ${user.isActive ? 'Active' : 'Inactive'}
                    </span>
                </td>
            </tr>
        `;
    });
    
    recentUsersTable.innerHTML = html;
}

/**
 * Load system activity
 * @param {Array} transactions - Array of transactions
 */
function loadSystemActivity(transactions) {
    const systemActivity = document.getElementById('systemActivity');
    if (!systemActivity) return;
    
    // Get recent transactions (last 5)
    const recentTransactions = [...transactions]
        .sort((a, b) => new Date(b.date) - new Date(a.date))
        .slice(0, 5);
    
    if (recentTransactions.length === 0) {
        systemActivity.innerHTML = `
            <div class="text-center py-8 text-gray-500">
                <i class="fas fa-history text-3xl mb-3 opacity-50"></i>
                <p>No recent activity</p>
            </div>
        `;
        return;
    }
    
    let html = '';
    recentTransactions.forEach(transaction => {
        const isPositive = transaction.type === 'deposit';
        const amountClass = isPositive ? 'text-green-600' : 'text-red-600';
        const amountPrefix = isPositive ? '+' : '-';
        
        html += `
            <div class="flex items-center justify-between py-3 border-b border-gray-100 last:border-0">
                <div class="flex items-center">
                    <div class="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center mr-3">
                        <i class="fas fa-exchange-alt text-gray-600"></i>
                    </div>
                    <div>
                        <div class="font-medium text-gray-800">${transaction.description}</div>
                        <div class="text-sm text-gray-600">${formatDate(transaction.date)}</div>
                    </div>
                </div>
                <div class="text-right">
                    <div class="${amountClass} font-bold">${amountPrefix}${formatCurrency(Math.abs(transaction.amount))}</div>
                    <div class="text-xs text-gray-600">${transaction.status}</div>
                </div>
            </div>
        `;
    });
    
    systemActivity.innerHTML = html;
}

/**
 * Load recent transactions for admin dashboard
 * @param {Array} transactions - Array of transactions
 */
function loadAdminRecentTransactions(transactions) {
    const adminRecentTransactions = document.getElementById('adminRecentTransactions');
    if (!adminRecentTransactions) return;
    
    // Get recent transactions (last 3)
    const recentTransactions = [...transactions]
        .sort((a, b) => new Date(b.date) - new Date(a.date))
        .slice(0, 3);
    
    if (recentTransactions.length === 0) {
        adminRecentTransactions.innerHTML = `
            <div class="text-center py-6 text-gray-500">
                <i class="fas fa-exchange-alt text-3xl mb-3 opacity-50"></i>
                <p class="text-sm">No recent transactions</p>
            </div>
        `;
        return;
    }
    
    let html = '';
    recentTransactions.forEach(transaction => {
        const isPositive = transaction.type === 'deposit';
        const amountClass = isPositive ? 'text-green-600' : 'text-red-600';
        const amountPrefix = isPositive ? '+' : '-';
        
        html += `
            <div class="flex items-center justify-between py-3 border-b border-gray-100 last:border-0">
                <div class="flex items-center">
                    <div class="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center mr-2">
                        <i class="fas fa-exchange-alt text-gray-600 text-sm"></i>
                    </div>
                    <div>
                        <div class="font-medium text-gray-800 text-sm">${transaction.description.substring(0, 20)}${transaction.description.length > 20 ? '...' : ''}</div>
                        <div class="text-xs text-gray-600">${formatDate(transaction.date)}</div>
                    </div>
                </div>
                <div class="text-right">
                    <div class="${amountClass} font-bold text-sm">${amountPrefix}${formatCurrency(Math.abs(transaction.amount))}</div>
                </div>
            </div>
        `;
    });
    
    adminRecentTransactions.innerHTML = html;
}

/**
 * Setup admin dashboard event listeners
 */
function setupAdminDashboardEvents() {
    // Add user button
    const addUserBtn = document.getElementById('addUserBtn');
    if (addUserBtn) {
        addUserBtn.addEventListener('click', () => {
            showAddUserModal();
        });
    }
    
    // Create account button
    const createAccountBtn = document.getElementById('createAccountBtn');
    if (createAccountBtn) {
        createAccountBtn.addEventListener('click', () => {
            window.location.href = 'all-accounts.html';
        });
    }
    
    // Manage transactions button
    const manageTransactionsBtn = document.getElementById('manageTransactionsBtn');
    if (manageTransactionsBtn) {
        manageTransactionsBtn.addEventListener('click', () => {
            window.location.href = 'all-transactions.html';
        });
    }
    
    // System report button
    const systemReportBtn = document.getElementById('systemReportBtn');
    if (systemReportBtn) {
        systemReportBtn.addEventListener('click', () => {
            generateSystemReport();
        });
    }
    
    // Logout button
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function(e) {
            e.preventDefault();
            localStorage.removeItem('currentUser');
            window.location.href = '../login.html';
        });
    }
}

/**
 * Show add user modal
 */
function showAddUserModal() {
    const modalHTML = `
        <div id="addUserModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div class="bg-white rounded-2xl w-full max-w-md modal-animation">
                <div class="p-6">
                    <div class="flex justify-between items-center mb-6">
                        <h3 class="text-2xl font-bold text-gray-900">Add New User</h3>
                        <button id="closeAddUserModalBtn" class="text-gray-500 hover:text-gray-700">
                            <i class="fas fa-times text-2xl"></i>
                        </button>
                    </div>
                    
                    <form id="addUserForm">
                        <div class="grid grid-cols-2 gap-4 mb-4">
                            <div>
                                <label class="block text-gray-700 text-sm font-medium mb-1">First Name</label>
                                <input type="text" id="newUserFirstName" required
                                    class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition">
                            </div>
                            <div>
                                <label class="block text-gray-700 text-sm font-medium mb-1">Last Name</label>
                                <input type="text" id="newUserLastName" required
                                    class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition">
                            </div>
                        </div>
                        
                        <div class="mb-4">
                            <label class="block text-gray-700 text-sm font-medium mb-1">Email</label>
                            <input type="email" id="newUserEmail" required
                                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition">
                        </div>
                        
                        <div class="mb-4">
                            <label class="block text-gray-700 text-sm font-medium mb-1">Password</label>
                            <input type="password" id="newUserPassword" required
                                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition">
                        </div>
                        
                        <div class="mb-6">
                            <label class="block text-gray-700 text-sm font-medium mb-1">Phone Number</label>
                            <input type="tel" id="newUserPhone"
                                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition">
                        </div>
                        
                        <div class="flex space-x-4">
                            <button type="submit"
                                class="flex-1 bg-blue-600 text-white font-semibold py-3 rounded-lg hover:bg-blue-700 transition">
                                Create User
                            </button>
                            <button type="button" id="cancelAddUserBtn"
                                class="flex-1 border border-gray-300 text-gray-700 font-semibold py-3 rounded-lg hover:bg-gray-50 transition">
                                Cancel
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    `;
    
    // Add modal to container
    const modalsContainer = document.getElementById('adminModalsContainer') || document.body;
    modalsContainer.insertAdjacentHTML('beforeend', modalHTML);
    
    // Add event listeners
    setTimeout(() => {
        const modal = document.getElementById('addUserModal');
        const closeBtn = document.getElementById('closeAddUserModalBtn');
        const cancelBtn = document.getElementById('cancelAddUserBtn');
        const form = document.getElementById('addUserForm');
        
        // Close modal
        const closeModal = () => {
            modal.remove();
        };
        
        if (closeBtn) closeBtn.addEventListener('click', closeModal);
        if (cancelBtn) cancelBtn.addEventListener('click', closeModal);
        
        // Close when clicking outside
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                closeModal();
            }
        });
        
        // Handle form submission
        if (form) {
            form.addEventListener('submit', function(e) {
                e.preventDefault();
                
                const firstName = document.getElementById('newUserFirstName').value;
                const lastName = document.getElementById('newUserLastName').value;
                const email = document.getElementById('newUserEmail').value;
                const password = document.getElementById('newUserPassword').value;
                const phone = document.getElementById('newUserPhone').value;
                
                // Check if user already exists
                const users = getAllUsers();
                const existingUser = users.find(u => u.email === email);
                
                if (existingUser) {
                    showToast('User with this email already exists', 'error');
                    return;
                }
                
                // Create new user
                const newUser = {
                    id: 'user_' + Date.now(),
                    firstName,
                    lastName,
                    email,
                    password,
                    phone: phone || '+1 (555) 000-0000',
                    createdAt: new Date().toISOString(),
                    lastLogin: new Date().toISOString(),
                    isActive: true,
                    role: 'user'
                };
                
                // Add to users
                users.push(newUser);
                localStorage.setItem('users', JSON.stringify(users));
                
                // Create default account for user
                const defaultAccount = {
                    id: 'acc_' + Date.now(),
                    userId: newUser.id,
                    accountNumber: generateAccountNumber(),
                    name: 'Main Checking Account',
                    type: 'checking',
                    balance: 1000.00,
                    color: 'blue',
                    createdAt: new Date().toISOString(),
                    status: 'active'
                };
                
                const accounts = JSON.parse(localStorage.getItem('accounts') || '[]');
                accounts.push(defaultAccount);
                localStorage.setItem('accounts', JSON.stringify(accounts));
                
                // Show success message
                showToast('User created successfully', 'success');
                
                // Close modal
                closeModal();
                
                // Reload dashboard
                setTimeout(() => {
                    loadAdminDashboard();
                }, 500);
            });
        }
    }, 100);
}

/**
 * Generate system report
 */
function generateSystemReport() {
    const users = getAllUsers();
    const accounts = JSON.parse(localStorage.getItem('accounts') || '[]');
    const transactions = JSON.parse(localStorage.getItem('transactions') || '[]');
    
    // Calculate statistics
    const totalBalance = accounts.reduce((sum, acc) => sum + acc.balance, 0);
    const activeUsers = users.filter(u => u.isActive).length;
    const activeAccounts = accounts.filter(acc => acc.status === 'active').length;
    
    // Create report content
    const reportContent = `
SECUREBANK SYSTEM REPORT
Generated: ${new Date().toLocaleString()}
========================================

USER STATISTICS:
- Total Users: ${users.length}
- Active Users: ${activeUsers}
- New Users This Month: ${users.filter(u => {
    const userDate = new Date(u.createdAt);
    const monthStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
    return userDate >= monthStart;
}).length}

ACCOUNT STATISTICS:
- Total Accounts: ${accounts.length}
- Active Accounts: ${activeAccounts}
- Total Bank Balance: ${formatCurrency(totalBalance)}
- Average Balance per Account: ${formatCurrency(totalBalance / accounts.length || 0)}

ACCOUNT TYPES:
- Checking: ${accounts.filter(a => a.type === 'checking').length}
- Savings: ${accounts.filter(a => a.type === 'savings').length}
- Business: ${accounts.filter(a => a.type === 'business').length}
- Investment: ${accounts.filter(a => a.type === 'investment').length}

TRANSACTION STATISTICS:
- Total Transactions: ${transactions.length}
- Transactions Today: ${transactions.filter(t => {
    const today = new Date().toDateString();
    const transDate = new Date(t.date).toDateString();
    return transDate === today;
}).length}
- Transactions This Month: ${transactions.filter(t => {
    const transDate = new Date(t.date);
    const monthStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
    return transDate >= monthStart;
}).length}

TRANSACTION TYPES:
- Deposits: ${transactions.filter(t => t.type === 'deposit').length}
- Withdrawals: ${transactions.filter(t => t.type === 'withdrawal').length}
- Transfers: ${transactions.filter(t => t.type === 'transfer').length}

FINANCIAL OVERVIEW:
- Total Deposits: ${formatCurrency(transactions
    .filter(t => t.type === 'deposit')
    .reduce((sum, t) => sum + t.amount, 0))}
- Total Withdrawals: ${formatCurrency(Math.abs(transactions
    .filter(t => t.type === 'withdrawal')
    .reduce((sum, t) => sum + t.amount, 0)))}
- Total Transfers: ${formatCurrency(Math.abs(transactions
    .filter(t => t.type === 'transfer')
    .reduce((sum, t) => sum + t.amount, 0)))}

SYSTEM HEALTH:
- Database Size: ${Math.round(JSON.stringify(localStorage).length / 1024)} KB
- System Status: Operational
- Uptime: 100%
    `;
    
    // Create and download report file
    const blob = new Blob([reportContent], { type: 'text/plain' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    
    a.setAttribute('hidden', '');
    a.setAttribute('href', url);
    a.setAttribute('download', `system_report_${new Date().toISOString().split('T')[0]}.txt`);
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    
    showToast('System report generated successfully', 'success');
}

// ============================================
// ADMIN USERS MANAGEMENT FUNCTIONS
// ============================================

/**
 * Initialize admin users page
 */
function initAdminUsers() {
    // Load users data
    loadAdminUsers();
    
    // Setup event listeners
    setupAdminUsersEvents();
}

/**
 * Load admin users data
 */
function loadAdminUsers() {
    const users = getAllUsers();
    const accounts = JSON.parse(localStorage.getItem('accounts') || '[]');
    
    // Update user statistics
    updateUserStatistics(users);
    
    // Load users table
    loadUsersTable(users, accounts);
    
    // Setup search and filters
    setupUserSearchAndFilters(users, accounts);
}

/**
 * Update user statistics
 * @param {Array} users - Array of users
 */
function updateUserStatistics(users) {
    const totalUsers = users.length;
    const activeUsers = users.filter(u => u.isActive).length;
    
    // Get new users this month
    const newUsers = users.filter(u => {
        const userDate = new Date(u.createdAt);
        const monthStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
        return userDate >= monthStart;
    }).length;
    
    // Get admin users
    const adminUsers = users.filter(u => u.role === 'admin').length;
    
    document.getElementById('totalUsersCount').textContent = totalUsers;
    document.getElementById('activeUsersCount').textContent = activeUsers;
    document.getElementById('newUsersCount').textContent = newUsers;
    document.getElementById('adminUsersCount').textContent = adminUsers;
}

/**
 * Load users table
 * @param {Array} users - Array of users
 * @param {Array} accounts - Array of accounts
 */
function loadUsersTable(users, accounts) {
    const tableBody = document.getElementById('usersTableBody');
    if (!tableBody) return;
    
    // Filter users based on search and filters
    const filteredUsers = filterUsers(users);
    
    // Update count
    document.getElementById('usersCount').textContent = `Showing ${filteredUsers.length} users`;
    
    if (filteredUsers.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="7" class="px-6 py-12 text-center text-gray-500">
                    <i class="fas fa-users text-4xl mb-4 opacity-50"></i>
                    <p class="text-lg">No users found</p>
                </td>
            </tr>
        `;
        return;
    }
    
    let html = '';
    filteredUsers.forEach(user => {
        // Get user's accounts
        const userAccounts = accounts.filter(account => account.userId === user.id);
        const totalBalance = userAccounts.reduce((sum, acc) => sum + acc.balance, 0);
        
        // Determine user role
        const userRole = user.role || 'user';
        const roleBadgeClass = userRole === 'admin' ? 'bg-red-100 text-red-800' : 'bg-blue-100 text-blue-800';
        
        html += `
            <tr class="hover:bg-gray-50">
                <td class="px-6 py-4">
                    <div class="flex items-center">
                        <div class="w-10 h-10 bg-gradient-to-r from-blue-500 to-blue-600 rounded-full flex items-center justify-center mr-3 text-white font-semibold">
                            ${user.firstName.charAt(0)}${user.lastName.charAt(0)}
                        </div>
                        <div>
                            <div class="font-medium text-gray-900">${user.firstName} ${user.lastName}</div>
                            <div class="text-sm text-gray-600">ID: ${user.id.substring(0, 8)}...</div>
                        </div>
                    </div>
                </td>
                <td class="px-6 py-4">
                    <div class="text-sm text-gray-900">${user.email}</div>
                </td>
                <td class="px-6 py-4">
                    <div class="text-sm text-gray-900">${userAccounts.length}</div>
                </td>
                <td class="px-6 py-4">
                    <div class="text-sm font-bold text-gray-900">${formatCurrency(totalBalance)}</div>
                </td>
                <td class="px-6 py-4">
                    <span class="inline-flex px-3 py-1 text-xs font-semibold rounded-full ${
                        user.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                    }">
                        ${user.isActive ? 'Active' : 'Inactive'}
                    </span>
                </td>
                <td class="px-6 py-4">
                    <span class="inline-flex px-3 py-1 text-xs font-semibold rounded-full ${roleBadgeClass}">
                        ${userRole === 'admin' ? 'Administrator' : 'Regular User'}
                    </span>
                </td>
                <td class="px-6 py-4">
                    <div class="flex space-x-2">
                        <button class="text-blue-600 hover:text-blue-800 edit-user-btn" data-user-id="${user.id}">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="text-red-600 hover:text-red-800 delete-user-btn" data-user-id="${user.id}">
                            <i class="fas fa-trash"></i>
                        </button>
                        <button class="text-green-600 hover:text-green-800 view-user-btn" data-user-id="${user.id}">
                            <i class="fas fa-eye"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `;
    });
    
    tableBody.innerHTML = html;
    
    // Add event listeners to action buttons
    document.querySelectorAll('.edit-user-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const userId = this.dataset.userId;
            editUser(userId);
        });
    });
    
    document.querySelectorAll('.delete-user-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const userId = this.dataset.userId;
            deleteUser(userId);
        });
    });
    
    document.querySelectorAll('.view-user-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const userId = this.dataset.userId;
            viewUserDetails(userId);
        });
    });
}

/**
 * Filter users based on search and filters
 * @param {Array} users - Array of users
 * @returns {Array} Filtered users
 */
function filterUsers(users) {
    const searchTerm = document.getElementById('userSearch')?.value.toLowerCase() || '';
    const statusFilter = document.getElementById('userStatusFilter')?.value || 'all';
    const roleFilter = document.getElementById('userRoleFilter')?.value || 'all';
    
    return users.filter(user => {
        // Search filter
        const matchesSearch = !searchTerm || 
            user.firstName.toLowerCase().includes(searchTerm) ||
            user.lastName.toLowerCase().includes(searchTerm) ||
            user.email.toLowerCase().includes(searchTerm);
        
        // Status filter
        const matchesStatus = statusFilter === 'all' || 
            (statusFilter === 'active' && user.isActive) ||
            (statusFilter === 'inactive' && !user.isActive) ||
            (statusFilter === 'suspended' && user.status === 'suspended');
        
        // Role filter
        const matchesRole = roleFilter === 'all' || 
            (roleFilter === 'user' && (!user.role || user.role === 'user')) ||
            (roleFilter === 'admin' && user.role === 'admin');
        
        return matchesSearch && matchesStatus && matchesRole;
    });
}

/**
 * Setup user search and filters
 * @param {Array} users - Array of users
 * @param {Array} accounts - Array of accounts
 */
function setupUserSearchAndFilters(users, accounts) {
    const searchInput = document.getElementById('userSearch');
    const statusFilter = document.getElementById('userStatusFilter');
    const roleFilter = document.getElementById('userRoleFilter');
    
    // Add event listeners for real-time filtering
    [searchInput, statusFilter, roleFilter].forEach(element => {
        if (element) {
            element.addEventListener('input', () => {
                loadUsersTable(users, accounts);
            });
            element.addEventListener('change', () => {
                loadUsersTable(users, accounts);
            });
        }
    });
    
    // Add new user button
    const addNewUserBtn = document.getElementById('addNewUserBtn');
    if (addNewUserBtn) {
        addNewUserBtn.addEventListener('click', showAddUserModal);
    }
    
    // Logout button
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function(e) {
            e.preventDefault();
            localStorage.removeItem('currentUser');
            window.location.href = '../login.html';
        });
    }
}

/**
 * Setup admin users event listeners
 */
function setupAdminUsersEvents() {
    // Pagination buttons (demo - would be implemented in full version)
    const prevBtn = document.getElementById('prevUsersPageBtn');
    const nextBtn = document.getElementById('nextUsersPageBtn');
    
    if (prevBtn) prevBtn.disabled = true;
    if (nextBtn) nextBtn.disabled = true;
}

/**
 * Edit user
 * @param {string} userId - User ID
 */
function editUser(userId) {
    const users = getAllUsers();
    const user = users.find(u => u.id === userId);
    
    if (!user) return;
    
    const modalHTML = `
        <div id="editUserModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div class="bg-white rounded-2xl w-full max-w-md modal-animation">
                <div class="p-6">
                    <div class="flex justify-between items-center mb-6">
                        <h3 class="text-2xl font-bold text-gray-900">Edit User</h3>
                        <button id="closeEditUserModalBtn" class="text-gray-500 hover:text-gray-700">
                            <i class="fas fa-times text-2xl"></i>
                        </button>
                    </div>
                    
                    <form id="editUserForm" data-user-id="${userId}">
                        <div class="grid grid-cols-2 gap-4 mb-4">
                            <div>
                                <label class="block text-gray-700 text-sm font-medium mb-1">First Name</label>
                                <input type="text" id="editUserFirstName" value="${user.firstName}" required
                                    class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition">
                            </div>
                            <div>
                                <label class="block text-gray-700 text-sm font-medium mb-1">Last Name</label>
                                <input type="text" id="editUserLastName" value="${user.lastName}" required
                                    class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition">
                            </div>
                        </div>
                        
                        <div class="mb-4">
                            <label class="block text-gray-700 text-sm font-medium mb-1">Email</label>
                            <input type="email" id="editUserEmail" value="${user.email}" required
                                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition">
                        </div>
                        
                        <div class="mb-4">
                            <label class="block text-gray-700 text-sm font-medium mb-1">Phone Number</label>
                            <input type="tel" id="editUserPhone" value="${user.phone || ''}"
                                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition">
                        </div>
                        
                        <div class="mb-6">
                            <div class="flex items-center space-x-4">
                                <div class="flex items-center">
                                    <input type="checkbox" id="editUserActive" ${user.isActive ? 'checked' : ''}
                                        class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded">
                                    <label for="editUserActive" class="ml-2 text-gray-700">Active Account</label>
                                </div>
                                <div class="flex items-center">
                                    <input type="checkbox" id="editUserAdmin" ${user.role === 'admin' ? 'checked' : ''}
                                        class="h-4 w-4 text-red-600 focus:ring-red-500 border-gray-300 rounded">
                                    <label for="editUserAdmin" class="ml-2 text-gray-700">Admin Privileges</label>
                                </div>
                            </div>
                        </div>
                        
                        <div class="flex space-x-4">
                            <button type="submit"
                                class="flex-1 bg-blue-600 text-white font-semibold py-3 rounded-lg hover:bg-blue-700 transition">
                                Save Changes
                            </button>
                            <button type="button" id="cancelEditUserBtn"
                                class="flex-1 border border-gray-300 text-gray-700 font-semibold py-3 rounded-lg hover:bg-gray-50 transition">
                                Cancel
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    `;
    
    // Add modal to container
    const modalsContainer = document.getElementById('adminModalsContainer') || document.body;
    modalsContainer.insertAdjacentHTML('beforeend', modalHTML);
    
    // Add event listeners
    setTimeout(() => {
        const modal = document.getElementById('editUserModal');
        const closeBtn = document.getElementById('closeEditUserModalBtn');
        const cancelBtn = document.getElementById('cancelEditUserBtn');
        const form = document.getElementById('editUserForm');
        
        // Close modal
        const closeModal = () => {
            modal.remove();
        };
        
        if (closeBtn) closeBtn.addEventListener('click', closeModal);
        if (cancelBtn) cancelBtn.addEventListener('click', closeModal);
        
        // Close when clicking outside
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                closeModal();
            }
        });
        
        // Handle form submission
        if (form) {
            form.addEventListener('submit', function(e) {
                e.preventDefault();
                
                const userId = this.dataset.userId;
                const firstName = document.getElementById('editUserFirstName').value;
                const lastName = document.getElementById('editUserLastName').value;
                const email = document.getElementById('editUserEmail').value;
                const phone = document.getElementById('editUserPhone').value;
                const isActive = document.getElementById('editUserActive').checked;
                const isAdmin = document.getElementById('editUserAdmin').checked;
                
                // Update user
                const users = getAllUsers();
                const userIndex = users.findIndex(u => u.id === userId);
                
                if (userIndex !== -1) {
                    users[userIndex].firstName = firstName;
                    users[userIndex].lastName = lastName;
                    users[userIndex].email = email;
                    users[userIndex].phone = phone;
                    users[userIndex].isActive = isActive;
                    users[userIndex].role = isAdmin ? 'admin' : 'user';
                    
                    // Save updated users
                    localStorage.setItem('users', JSON.stringify(users));
                    
                    // If current user is being edited, update session
                    const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
                    if (currentUser.id === userId) {
                        localStorage.setItem('currentUser', JSON.stringify(users[userIndex]));
                    }
                    
                    // Show success message
                    showToast('User updated successfully', 'success');
                    
                    // Close modal
                    closeModal();
                    
                    // Reload users
                    setTimeout(() => {
                        loadAdminUsers();
                    }, 500);
                }
            });
        }
    }, 100);
}

/**
 * Delete user
 * @param {string} userId - User ID
 */
function deleteUser(userId) {
    // Confirm deletion
    if (!confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
        return;
    }
    
    const users = getAllUsers();
    const userIndex = users.findIndex(u => u.id === userId);
    
    if (userIndex === -1) {
        showToast('User not found', 'error');
        return;
    }
    
    // Prevent deleting self
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
    if (currentUser.id === userId) {
        showToast('Cannot delete your own account', 'error');
        return;
    }
    
    // Remove user
    users.splice(userIndex, 1);
    localStorage.setItem('users', JSON.stringify(users));
    
    // Remove user's accounts
    const accounts = JSON.parse(localStorage.getItem('accounts') || '[]');
    const userAccounts = accounts.filter(acc => acc.userId === userId);
    const remainingAccounts = accounts.filter(acc => acc.userId !== userId);
    localStorage.setItem('accounts', JSON.stringify(remainingAccounts));
    
    // Remove user's transactions
    const transactions = JSON.parse(localStorage.getItem('transactions') || '[]');
    const remainingTransactions = transactions.filter(t => t.userId !== userId);
    localStorage.setItem('transactions', JSON.stringify(remainingTransactions));
    
    // Show success message
    showToast(`User deleted successfully. Removed ${userAccounts.length} accounts.`, 'success');
    
    // Reload users
    setTimeout(() => {
        loadAdminUsers();
    }, 500);
}

/**
 * View user details
 * @param {string} userId - User ID
 */
function viewUserDetails(userId) {
    const users = getAllUsers();
    const user = users.find(u => u.id === userId);
    
    if (!user) return;
    
    const accounts = JSON.parse(localStorage.getItem('accounts') || '[]');
    const transactions = JSON.parse(localStorage.getItem('transactions') || '[]');
    
    // Get user's accounts and transactions
    const userAccounts = accounts.filter(acc => acc.userId === userId);
    const userTransactions = transactions.filter(t => t.userId === userId).slice(0, 10);
    
    // Calculate statistics
    const totalBalance = userAccounts.reduce((sum, acc) => sum + acc.balance, 0);
    const totalDeposits = userTransactions
        .filter(t => t.type === 'deposit')
        .reduce((sum, t) => sum + t.amount, 0);
    const totalWithdrawals = Math.abs(userTransactions
        .filter(t => t.type === 'withdrawal')
        .reduce((sum, t) => sum + t.amount, 0));
    
    // Create accounts HTML
    let accountsHtml = '';
    if (userAccounts.length > 0) {
        userAccounts.forEach(account => {
            accountsHtml += `
                <div class="flex items-center justify-between p-3 bg-gray-50 rounded-lg mb-2">
                    <div class="flex items-center">
                        <div class="w-8 h-8 ${getAccountColorClass(account.color)} rounded-lg flex items-center justify-center mr-3">
                            <i class="${getAccountTypeIcon(account.type)} text-white text-sm"></i>
                        </div>
                        <div>
                            <div class="font-medium text-gray-900">${account.name}</div>
                            <div class="text-sm text-gray-600">${account.accountNumber}</div>
                        </div>
                    </div>
                    <div class="text-right">
                        <div class="font-bold text-gray-900">${formatCurrency(account.balance)}</div>
                        <div class="text-xs text-gray-600">${account.type}</div>
                    </div>
                </div>
            `;
        });
    } else {
        accountsHtml = '<div class="text-center py-4 text-gray-500">No accounts found</div>';
    }
    
    // Create transactions HTML
    let transactionsHtml = '';
    if (userTransactions.length > 0) {
        userTransactions.forEach(transaction => {
            const isPositive = transaction.type === 'deposit';
            const amountClass = isPositive ? 'text-green-600' : 'text-red-600';
            const amountPrefix = isPositive ? '+' : '-';
            
            transactionsHtml += `
                <div class="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                    <div>
                        <div class="font-medium text-gray-900 text-sm">${transaction.description}</div>
                        <div class="text-xs text-gray-600">${formatDate(transaction.date)}</div>
                    </div>
                    <div class="${amountClass} font-bold text-sm">
                        ${amountPrefix}${formatCurrency(Math.abs(transaction.amount))}
                    </div>
                </div>
            `;
        });
    } else {
        transactionsHtml = '<div class="text-center py-4 text-gray-500">No transactions found</div>';
    }
    
    const modalHTML = `
        <div id="viewUserModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div class="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto modal-animation">
                <div class="p-6">
                    <div class="flex justify-between items-center mb-6">
                        <h3 class="text-2xl font-bold text-gray-900">User Details</h3>
                        <button id="closeViewUserModalBtn" class="text-gray-500 hover:text-gray-700">
                            <i class="fas fa-times text-2xl"></i>
                        </button>
                    </div>
                    
                    <div class="mb-8">
                        <div class="flex items-center mb-6">
                            <div class="w-20 h-20 bg-gradient-to-r from-blue-500 to-blue-600 rounded-full flex items-center justify-center mr-6 text-white text-2xl font-bold">
                                ${user.firstName.charAt(0)}${user.lastName.charAt(0)}
                            </div>
                            <div>
                                <h4 class="text-2xl font-bold text-gray-900">${user.firstName} ${user.lastName}</h4>
                                <p class="text-gray-600">${user.email}</p>
                                <div class="flex space-x-2 mt-2">
                                    <span class="inline-flex px-3 py-1 text-xs font-semibold rounded-full ${
                                        user.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                                    }">
                                        ${user.isActive ? 'Active' : 'Inactive'}
                                    </span>
                                    <span class="inline-flex px-3 py-1 text-xs font-semibold rounded-full ${
                                        user.role === 'admin' ? 'bg-red-100 text-red-800' : 'bg-blue-100 text-blue-800'
                                    }">
                                        ${user.role === 'admin' ? 'Administrator' : 'Regular User'}
                                    </span>
                                </div>
                            </div>
                        </div>
                        
                        <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                            <div class="bg-gray-50 p-4 rounded-lg">
                                <div class="text-sm text-gray-600 mb-1">Member Since</div>
                                <div class="font-bold text-gray-900">${formatDate(user.createdAt)}</div>
                            </div>
                            <div class="bg-gray-50 p-4 rounded-lg">
                                <div class="text-sm text-gray-600 mb-1">Last Login</div>
                                <div class="font-bold text-gray-900">${formatDate(user.lastLogin)}</div>
                            </div>
                            <div class="bg-gray-50 p-4 rounded-lg">
                                <div class="text-sm text-gray-600 mb-1">Phone</div>
                                <div class="font-bold text-gray-900">${user.phone || 'N/A'}</div>
                            </div>
                            <div class="bg-gray-50 p-4 rounded-lg">
                                <div class="text-sm text-gray-600 mb-1">Total Balance</div>
                                <div class="font-bold text-gray-900">${formatCurrency(totalBalance)}</div>
                            </div>
                        </div>
                    </div>
                    
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div>
                            <h5 class="text-lg font-bold text-gray-900 mb-4">Accounts (${userAccounts.length})</h5>
                            <div class="max-h-64 overflow-y-auto">
                                ${accountsHtml}
                            </div>
                        </div>
                        
                        <div>
                            <h5 class="text-lg font-bold text-gray-900 mb-4">Recent Transactions</h5>
                            <div class="max-h-64 overflow-y-auto">
                                ${transactionsHtml}
                            </div>
                        </div>
                    </div>
                    
                    <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
                        <div class="bg-green-50 p-4 rounded-lg">
                            <div class="text-sm text-gray-600 mb-1">Total Deposits</div>
                            <div class="text-2xl font-bold text-green-600">${formatCurrency(totalDeposits)}</div>
                        </div>
                        <div class="bg-red-50 p-4 rounded-lg">
                            <div class="text-sm text-gray-600 mb-1">Total Withdrawals</div>
                            <div class="text-2xl font-bold text-red-600">${formatCurrency(totalWithdrawals)}</div>
                        </div>
                        <div class="bg-blue-50 p-4 rounded-lg">
                            <div class="text-sm text-gray-600 mb-1">Total Transactions</div>
                            <div class="text-2xl font-bold text-blue-600">${userTransactions.length}</div>
                        </div>
                    </div>
                    
                    <button id="closeViewUserModalBtn2" class="w-full mt-8 border border-gray-300 text-gray-700 font-semibold py-3 rounded-lg hover:bg-gray-50 transition">
                        Close
                    </button>
                </div>
            </div>
        </div>
    `;
    
    // Add modal to container
    const modalsContainer = document.getElementById('adminModalsContainer') || document.body;
    modalsContainer.insertAdjacentHTML('beforeend', modalHTML);
    
    // Add event listeners
    setTimeout(() => {
        const modal = document.getElementById('viewUserModal');
        const closeBtn1 = document.getElementById('closeViewUserModalBtn');
        const closeBtn2 = document.getElementById('closeViewUserModalBtn2');
        
        // Close modal
        const closeModal = () => {
            modal.remove();
        };
        
        if (closeBtn1) closeBtn1.addEventListener('click', closeModal);
        if (closeBtn2) closeBtn2.addEventListener('click', closeModal);
        
        // Close when clicking outside
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                closeModal();
            }
        });
    }, 100);
}

// ============================================
// ADMIN ACCOUNTS MANAGEMENT FUNCTIONS
// ============================================

/**
 * Initialize admin accounts page
 */
function initAdminAccounts() {
    // Load accounts data
    loadAdminAccounts();
    
    // Setup event listeners
    setupAdminAccountsEvents();
}

/**
 * Load admin accounts data
 */
function loadAdminAccounts() {
    const accounts = JSON.parse(localStorage.getItem('accounts') || '[]');
    const users = getAllUsers();
    
    // Update account statistics
    updateAccountStatistics(accounts);
    
    // Load accounts table
    loadAccountsTable(accounts, users);
    
    // Setup search and filters
    setupAccountSearchAndFilters(accounts, users);
}

/**
 * Update account statistics
 * @param {Array} accounts - Array of accounts
 */
function updateAccountStatistics(accounts) {
    // Total balance
    const totalBalance = accounts.reduce((sum, acc) => sum + acc.balance, 0);
    document.getElementById('totalAccountsBalance').textContent = formatCurrency(totalBalance);
    
    // Average balance
    const averageBalance = accounts.length > 0 ? totalBalance / accounts.length : 0;
    document.getElementById('averageBalance').textContent = formatCurrency(averageBalance);
    
    // Active accounts
    const activeAccounts = accounts.filter(acc => acc.status === 'active' || !acc.status).length;
    document.getElementById('activeAccounts').textContent = activeAccounts;
    
    // Account type distribution
    document.getElementById('checkingAccounts').textContent = accounts.filter(a => a.type === 'checking').length;
    document.getElementById('savingsAccounts').textContent = accounts.filter(a => a.type === 'savings').length;
    document.getElementById('businessAccounts').textContent = accounts.filter(a => a.type === 'business').length;
    document.getElementById('investmentAccounts').textContent = accounts.filter(a => a.type === 'investment').length;
}

/**
 * Load accounts table
 * @param {Array} accounts - Array of accounts
 * @param {Array} users - Array of users
 */
function loadAccountsTable(accounts, users) {
    const tableBody = document.getElementById('accountsTableBody');
    if (!tableBody) return;
    
    // Filter accounts based on search and filters
    const filteredAccounts = filterAccounts(accounts, users);
    
    // Update count
    document.getElementById('accountsCount').textContent = `Showing ${filteredAccounts.length} accounts`;
    
    if (filteredAccounts.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="8" class="px-6 py-12 text-center text-gray-500">
                    <i class="fas fa-wallet text-4xl mb-4 opacity-50"></i>
                    <p class="text-lg">No accounts found</p>
                </td>
            </tr>
        `;
        return;
    }
    
    let html = '';
    filteredAccounts.forEach(account => {
        // Find account owner
        const owner = users.find(u => u.id === account.userId);
        const ownerName = owner ? `${owner.firstName} ${owner.lastName}` : 'Unknown';
        
        // Determine account status
        const status = account.status || 'active';
        const statusBadgeClass = status === 'active' ? 'bg-green-100 text-green-800' : 
                               status === 'blocked' ? 'bg-red-100 text-red-800' : 
                               'bg-gray-100 text-gray-800';
        
        html += `
            <tr class="hover:bg-gray-50">
                <td class="px-6 py-4">
                    <div class="flex items-center">
                        <div class="w-10 h-10 ${getAccountColorClass(account.color)} rounded-lg flex items-center justify-center mr-3">
                            <i class="${getAccountTypeIcon(account.type)} text-white"></i>
                        </div>
                        <div>
                            <div class="font-medium text-gray-900">${account.name}</div>
                            <div class="text-sm text-gray-600">${account.type}</div>
                        </div>
                    </div>
                </td>
                <td class="px-6 py-4">
                    <div class="font-mono text-sm text-gray-900">${account.accountNumber}</div>
                </td>
                <td class="px-6 py-4">
                    <div class="text-sm text-gray-900">${ownerName}</div>
                </td>
                <td class="px-6 py-4">
                    <span class="inline-flex px-3 py-1 text-xs font-semibold rounded-full ${
                        account.type === 'checking' ? 'bg-blue-100 text-blue-800' :
                        account.type === 'savings' ? 'bg-green-100 text-green-800' :
                        account.type === 'business' ? 'bg-purple-100 text-purple-800' :
                        'bg-orange-100 text-orange-800'
                    }">
                        ${account.type.charAt(0).toUpperCase() + account.type.slice(1)}
                    </span>
                </td>
                <td class="px-6 py-4">
                    <div class="text-sm font-bold text-gray-900">${formatCurrency(account.balance)}</div>
                </td>
                <td class="px-6 py-4">
                    <span class="inline-flex px-3 py-1 text-xs font-semibold rounded-full ${statusBadgeClass}">
                        ${status.charAt(0).toUpperCase() + status.slice(1)}
                    </span>
                </td>
                <td class="px-6 py-4">
                    <div class="text-sm text-gray-600">${formatDate(account.createdAt)}</div>
                </td>
                <td class="px-6 py-4">
                    <div class="flex space-x-2">
                        <button class="text-blue-600 hover:text-blue-800 edit-account-btn" data-account-id="${account.id}">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="text-red-600 hover:text-red-800 delete-account-btn" data-account-id="${account.id}">
                            <i class="fas fa-trash"></i>
                        </button>
                        <button class="text-green-600 hover:text-green-800 view-account-btn" data-account-id="${account.id}">
                            <i class="fas fa-eye"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `;
    });
    
    tableBody.innerHTML = html;
    
    // Add event listeners to action buttons
    document.querySelectorAll('.edit-account-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const accountId = this.dataset.accountId;
            editAccount(accountId);
        });
    });
    
    document.querySelectorAll('.delete-account-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const accountId = this.dataset.accountId;
            deleteAccount(accountId);
        });
    });
    
    document.querySelectorAll('.view-account-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const accountId = this.dataset.accountId;
            viewAccountDetailsAdmin(accountId);
        });
    });
}

/**
 * Filter accounts based on search and filters
 * @param {Array} accounts - Array of accounts
 * @param {Array} users - Array of users
 * @returns {Array} Filtered accounts
 */
function filterAccounts(accounts, users) {
    const searchTerm = document.getElementById('accountSearch')?.value.toLowerCase() || '';
    const typeFilter = document.getElementById('accountTypeFilter')?.value || 'all';
    const statusFilter = document.getElementById('accountStatusFilter')?.value || 'all';
    
    return accounts.filter(account => {
        // Find account owner for search
        const owner = users.find(u => u.id === account.userId);
        const ownerName = owner ? `${owner.firstName} ${owner.lastName}`.toLowerCase() : '';
        
        // Search filter
        const matchesSearch = !searchTerm || 
            account.name.toLowerCase().includes(searchTerm) ||
            account.accountNumber.toLowerCase().includes(searchTerm) ||
            ownerName.includes(searchTerm);
        
        // Type filter
        const matchesType = typeFilter === 'all' || account.type === typeFilter;
        
        // Status filter
        const accountStatus = account.status || 'active';
        const matchesStatus = statusFilter === 'all' || accountStatus === statusFilter;
        
        return matchesSearch && matchesType && matchesStatus;
    });
}

/**
 * Setup account search and filters
 * @param {Array} accounts - Array of accounts
 * @param {Array} users - Array of users
 */
function setupAccountSearchAndFilters(accounts, users) {
    const searchInput = document.getElementById('accountSearch');
    const typeFilter = document.getElementById('accountTypeFilter');
    const statusFilter = document.getElementById('accountStatusFilter');
    
    // Add event listeners for real-time filtering
    [searchInput, typeFilter, statusFilter].forEach(element => {
        if (element) {
            element.addEventListener('input', () => {
                loadAccountsTable(accounts, users);
            });
            element.addEventListener('change', () => {
                loadAccountsTable(accounts, users);
            });
        }
    });
    
    // Create account button
    const createAccountBtn = document.getElementById('createAccountBtn');
    if (createAccountBtn) {
        createAccountBtn.addEventListener('click', showCreateAccountModal);
    }
    
    // Export accounts button
    const exportAccountsBtn = document.getElementById('exportAccountsBtn');
    if (exportAccountsBtn) {
        exportAccountsBtn.addEventListener('click', exportAccounts);
    }
    
    // Logout button
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function(e) {
            e.preventDefault();
            localStorage.removeItem('currentUser');
            window.location.href = '../login.html';
        });
    }
}

/**
 * Setup admin accounts event listeners
 */
function setupAdminAccountsEvents() {
    // Pagination buttons (demo - would be implemented in full version)
    const prevBtn = document.getElementById('prevAccountsPageBtn');
    const nextBtn = document.getElementById('nextAccountsPageBtn');
    
    if (prevBtn) prevBtn.disabled = true;
    if (nextBtn) nextBtn.disabled = true;
}

/**
 * Show create account modal
 */
function showCreateAccountModal() {
    const users = getAllUsers();
    
    const modalHTML = `
        <div id="createAccountModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div class="bg-white rounded-2xl w-full max-w-md modal-animation">
                <div class="p-6">
                    <div class="flex justify-between items-center mb-6">
                        <h3 class="text-2xl font-bold text-gray-900">Create New Account</h3>
                        <button id="closeCreateAccountModalBtn" class="text-gray-500 hover:text-gray-700">
                            <i class="fas fa-times text-2xl"></i>
                        </button>
                    </div>
                    
                    <form id="createAccountForm">
                        <div class="mb-4">
                            <label class="block text-gray-700 text-sm font-medium mb-1">Account Owner</label>
                            <select id="accountOwner" required
                                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition">
                                <option value="">Select a user</option>
                                ${users.map(user => `
                                    <option value="${user.id}">${user.firstName} ${user.lastName} (${user.email})</option>
                                `).join('')}
                            </select>
                        </div>
                        
                        <div class="mb-4">
                            <label class="block text-gray-700 text-sm font-medium mb-1">Account Name</label>
                            <input type="text" id="newAccountName" required
                                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
                                placeholder="e.g., Savings Account">
                        </div>
                        
                        <div class="mb-4">
                            <label class="block text-gray-700 text-sm font-medium mb-1">Account Type</label>
                            <select id="newAccountType" required
                                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition">
                                <option value="">Select account type</option>
                                <option value="checking">Checking Account</option>
                                <option value="savings">Savings Account</option>
                                <option value="business">Business Account</option>
                                <option value="investment">Investment Account</option>
                            </select>
                        </div>
                        
                        <div class="mb-6">
                            <label class="block text-gray-700 text-sm font-medium mb-1">Initial Balance</label>
                            <div class="relative">
                                <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <span class="text-gray-500">$</span>
                                </div>
                                <input type="number" id="newAccountBalance" required min="0" step="0.01" value="0"
                                    class="w-full pl-8 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition">
                            </div>
                        </div>
                        
                        <div class="flex space-x-4">
                            <button type="submit"
                                class="flex-1 bg-blue-600 text-white font-semibold py-3 rounded-lg hover:bg-blue-700 transition">
                                Create Account
                            </button>
                            <button type="button" id="cancelCreateAccountBtn"
                                class="flex-1 border border-gray-300 text-gray-700 font-semibold py-3 rounded-lg hover:bg-gray-50 transition">
                                Cancel
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    `;
    
    // Add modal to container
    const modalsContainer = document.getElementById('adminModalsContainer') || document.body;
    modalsContainer.insertAdjacentHTML('beforeend', modalHTML);
    
    // Add event listeners
    setTimeout(() => {
        const modal = document.getElementById('createAccountModal');
        const closeBtn = document.getElementById('closeCreateAccountModalBtn');
        const cancelBtn = document.getElementById('cancelCreateAccountBtn');
        const form = document.getElementById('createAccountForm');
        
        // Close modal
        const closeModal = () => {
            modal.remove();
        };
        
        if (closeBtn) closeBtn.addEventListener('click', closeModal);
        if (cancelBtn) cancelBtn.addEventListener('click', closeModal);
        
        // Close when clicking outside
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                closeModal();
            }
        });
        
        // Handle form submission
        if (form) {
            form.addEventListener('submit', function(e) {
                e.preventDefault();
                
                const userId = document.getElementById('accountOwner').value;
                const accountName = document.getElementById('newAccountName').value;
                const accountType = document.getElementById('newAccountType').value;
                const initialBalance = parseFloat(document.getElementById('newAccountBalance').value) || 0;
                
                // Find user
                const user = users.find(u => u.id === userId);
                if (!user) {
                    showToast('Please select a valid user', 'error');
                    return;
                }
                
                // Create new account
                const newAccount = {
                    id: 'acc_' + Date.now(),
                    userId: userId,
                    accountNumber: generateAccountNumber(),
                    name: accountName,
                    type: accountType,
                    balance: initialBalance,
                    color: accountType === 'checking' ? 'blue' : 
                           accountType === 'savings' ? 'green' : 
                           accountType === 'business' ? 'purple' : 'orange',
                    createdAt: new Date().toISOString(),
                    status: 'active'
                };
                
                // Save account
                const accounts = JSON.parse(localStorage.getItem('accounts') || '[]');
                accounts.push(newAccount);
                localStorage.setItem('accounts', JSON.stringify(accounts));
                
                // Create initial deposit transaction if balance > 0
                if (initialBalance > 0) {
                    const transaction = {
                        id: generateTransactionId(),
                        userId: userId,
                        accountId: newAccount.id,
                        accountName: newAccount.name,
                        accountNumber: newAccount.accountNumber,
                        type: 'deposit',
                        amount: initialBalance,
                        description: 'Initial deposit',
                        date: new Date().toISOString(),
                        status: 'completed',
                        notes: 'Account opening deposit'
                    };
                    
                    addTransaction(transaction);
                }
                
                // Show success message
                showToast('Account created successfully', 'success');
                
                // Close modal
                closeModal();
                
                // Reload accounts
                setTimeout(() => {
                    loadAdminAccounts();
                }, 500);
            });
        }
    }, 100);
}

/**
 * Edit account
 * @param {string} accountId - Account ID
 */
function editAccount(accountId) {
    const accounts = JSON.parse(localStorage.getItem('accounts') || '[]');
    const account = accounts.find(acc => acc.id === accountId);
    
    if (!account) return;
    
    const modalHTML = `
        <div id="editAccountModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div class="bg-white rounded-2xl w-full max-w-md modal-animation">
                <div class="p-6">
                    <div class="flex justify-between items-center mb-6">
                        <h3 class="text-2xl font-bold text-gray-900">Edit Account</h3>
                        <button id="closeEditAccountModalBtn" class="text-gray-500 hover:text-gray-700">
                            <i class="fas fa-times text-2xl"></i>
                        </button>
                    </div>
                    
                    <form id="editAccountForm" data-account-id="${accountId}">
                        <div class="mb-4">
                            <label class="block text-gray-700 text-sm font-medium mb-1">Account Name</label>
                            <input type="text" id="editAccountName" value="${account.name}" required
                                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition">
                        </div>
                        
                        <div class="mb-4">
                            <label class="block text-gray-700 text-sm font-medium mb-1">Account Type</label>
                            <select id="editAccountType" required
                                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition">
                                <option value="checking" ${account.type === 'checking' ? 'selected' : ''}>Checking Account</option>
                                <option value="savings" ${account.type === 'savings' ? 'selected' : ''}>Savings Account</option>
                                <option value="business" ${account.type === 'business' ? 'selected' : ''}>Business Account</option>
                                <option value="investment" ${account.type === 'investment' ? 'selected' : ''}>Investment Account</option>
                            </select>
                        </div>
                        
                        <div class="mb-4">
                            <label class="block text-gray-700 text-sm font-medium mb-1">Account Status</label>
                            <select id="editAccountStatus"
                                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition">
                                <option value="active" ${(account.status || 'active') === 'active' ? 'selected' : ''}>Active</option>
                                <option value="inactive" ${account.status === 'inactive' ? 'selected' : ''}>Inactive</option>
                                <option value="blocked" ${account.status === 'blocked' ? 'selected' : ''}>Blocked</option>
                                <option value="closed" ${account.status === 'closed' ? 'selected' : ''}>Closed</option>
                            </select>
                        </div>
                        
                        <div class="mb-6">
                            <label class="block text-gray-700 text-sm font-medium mb-1">Current Balance</label>
                            <div class="relative">
                                <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <span class="text-gray-500">$</span>
                                </div>
                                <input type="number" id="editAccountBalance" value="${account.balance}" required min="0" step="0.01"
                                    class="w-full pl-8 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition">
                            </div>
                        </div>
                        
                        <div class="flex space-x-4">
                            <button type="submit"
                                class="flex-1 bg-blue-600 text-white font-semibold py-3 rounded-lg hover:bg-blue-700 transition">
                                Save Changes
                            </button>
                            <button type="button" id="cancelEditAccountBtn"
                                class="flex-1 border border-gray-300 text-gray-700 font-semibold py-3 rounded-lg hover:bg-gray-50 transition">
                                Cancel
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    `;
    
    // Add modal to container
    const modalsContainer = document.getElementById('adminModalsContainer') || document.body;
    modalsContainer.insertAdjacentHTML('beforeend', modalHTML);
    
    // Add event listeners
    setTimeout(() => {
        const modal = document.getElementById('editAccountModal');
        const closeBtn = document.getElementById('closeEditAccountModalBtn');
        const cancelBtn = document.getElementById('cancelEditAccountBtn');
        const form = document.getElementById('editAccountForm');
        
        // Close modal
        const closeModal = () => {
            modal.remove();
        };
        
        if (closeBtn) closeBtn.addEventListener('click', closeModal);
        if (cancelBtn) cancelBtn.addEventListener('click', closeModal);
        
        // Close when clicking outside
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                closeModal();
            }
        });
        
        // Handle form submission
        if (form) {
            form.addEventListener('submit', function(e) {
                e.preventDefault();
                
                const accountId = this.dataset.accountId;
                const accountName = document.getElementById('editAccountName').value;
                const accountType = document.getElementById('editAccountType').value;
                const accountStatus = document.getElementById('editAccountStatus').value;
                const accountBalance = parseFloat(document.getElementById('editAccountBalance').value) || 0;
                
                // Update account
                const accounts = JSON.parse(localStorage.getItem('accounts') || '[]');
                const accountIndex = accounts.findIndex(acc => acc.id === accountId);
                
                if (accountIndex !== -1) {
                    // Track balance change for audit
                    const oldBalance = accounts[accountIndex].balance;
                    const balanceChange = accountBalance - oldBalance;
                    
                    accounts[accountIndex].name = accountName;
                    accounts[accountIndex].type = accountType;
                    accounts[accountIndex].status = accountStatus;
                    accounts[accountIndex].balance = accountBalance;
                    
                    // Update color based on type
                    accounts[accountIndex].color = accountType === 'checking' ? 'blue' : 
                                                   accountType === 'savings' ? 'green' : 
                                                   accountType === 'business' ? 'purple' : 'orange';
                    
                    // Save updated accounts
                    localStorage.setItem('accounts', JSON.stringify(accounts));
                    
                    // Create adjustment transaction if balance changed
                    if (balanceChange !== 0) {
                        const transaction = {
                            id: generateTransactionId(),
                            userId: accounts[accountIndex].userId,
                            accountId: accountId,
                            accountName: accountName,
                            accountNumber: accounts[accountIndex].accountNumber,
                            type: balanceChange > 0 ? 'deposit' : 'withdrawal',
                            amount: balanceChange,
                            description: 'Admin balance adjustment',
                            date: new Date().toISOString(),
                            status: 'completed',
                            notes: `Balance adjusted by admin. Old balance: ${formatCurrency(oldBalance)}, New balance: ${formatCurrency(accountBalance)}`
                        };
                        
                        addTransaction(transaction);
                    }
                    
                    // Show success message
                    showToast('Account updated successfully', 'success');
                    
                    // Close modal
                    closeModal();
                    
                    // Reload accounts
                    setTimeout(() => {
                        loadAdminAccounts();
                    }, 500);
                }
            });
        }
    }, 100);
}

/**
 * Delete account
 * @param {string} accountId - Account ID
 */
function deleteAccount(accountId) {
    // Confirm deletion
    if (!confirm('Are you sure you want to delete this account? This action cannot be undone.')) {
        return;
    }
    
    const accounts = JSON.parse(localStorage.getItem('accounts') || '[]');
    const accountIndex = accounts.findIndex(acc => acc.id === accountId);
    
    if (accountIndex === -1) {
        showToast('Account not found', 'error');
        return;
    }
    
    // Check if account has balance
    const account = accounts[accountIndex];
    if (account.balance > 0) {
        if (!confirm(`This account has ${formatCurrency(account.balance)} balance. Are you sure you want to delete it?`)) {
            return;
        }
    }
    
    // Remove account
    accounts.splice(accountIndex, 1);
    localStorage.setItem('accounts', JSON.stringify(accounts));
    
    // Show success message
    showToast('Account deleted successfully', 'success');
    
    // Reload accounts
    setTimeout(() => {
        loadAdminAccounts();
    }, 500);
}

/**
 * View account details (admin version)
 * @param {string} accountId - Account ID
 */
function viewAccountDetailsAdmin(accountId) {
    const accounts = JSON.parse(localStorage.getItem('accounts') || '[]');
    const account = accounts.find(acc => acc.id === accountId);
    
    if (!account) return;
    
    const users = getAllUsers();
    const user = users.find(u => u.id === account.userId);
    const transactions = JSON.parse(localStorage.getItem('transactions') || '[]');
    const accountTransactions = transactions.filter(t => t.accountId === accountId).slice(0, 10);
    
    // Calculate transaction statistics
    const totalDeposits = accountTransactions
        .filter(t => t.type === 'deposit')
        .reduce((sum, t) => sum + t.amount, 0);
    const totalWithdrawals = Math.abs(accountTransactions
        .filter(t => t.type === 'withdrawal')
        .reduce((sum, t) => sum + t.amount, 0));
    const totalTransfers = Math.abs(accountTransactions
        .filter(t => t.type === 'transfer')
        .reduce((sum, t) => sum + t.amount, 0));
    
    // Create transactions HTML
    let transactionsHtml = '';
    if (accountTransactions.length > 0) {
        accountTransactions.forEach(transaction => {
            const isPositive = transaction.type === 'deposit';
            const amountClass = isPositive ? 'text-green-600' : 'text-red-600';
            const amountPrefix = isPositive ? '+' : '-';
            
            transactionsHtml += `
                <tr class="hover:bg-gray-50">
                    <td class="px-4 py-3">
                        <div class="text-sm text-gray-900">${formatDate(transaction.date)}</div>
                        <div class="text-xs text-gray-600">${formatTime(transaction.date)}</div>
                    </td>
                    <td class="px-4 py-3">
                        <div class="text-sm font-medium text-gray-900">${transaction.description}</div>
                        <div class="text-xs text-gray-600">${transaction.id}</div>
                    </td>
                    <td class="px-4 py-3">
                        <span class="inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                            transaction.type === 'deposit' ? 'bg-green-100 text-green-800' :
                            transaction.type === 'withdrawal' ? 'bg-red-100 text-red-800' :
                            'bg-blue-100 text-blue-800'
                        }">
                            ${transaction.type}
                        </span>
                    </td>
                    <td class="px-4 py-3">
                        <div class="text-sm font-bold ${amountClass}">
                            ${amountPrefix}${formatCurrency(Math.abs(transaction.amount))}
                        </div>
                    </td>
                </tr>
            `;
        });
    } else {
        transactionsHtml = `
            <tr>
                <td colspan="4" class="px-4 py-8 text-center text-gray-500">
                    No transactions found
                </td>
            </tr>
        `;
    }
    
    const modalHTML = `
        <div id="viewAccountModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div class="bg-white rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto modal-animation">
                <div class="p-6">
                    <div class="flex justify-between items-center mb-6">
                        <h3 class="text-2xl font-bold text-gray-900">Account Details</h3>
                        <button id="closeViewAccountModalBtn" class="text-gray-500 hover:text-gray-700">
                            <i class="fas fa-times text-2xl"></i>
                        </button>
                    </div>
                    
                    <div class="mb-8">
                        <div class="flex items-center mb-6">
                            <div class="w-16 h-16 ${getAccountColorClass(account.color)} rounded-xl flex items-center justify-center mr-6">
                                <i class="${getAccountTypeIcon(account.type)} text-white text-2xl"></i>
                            </div>
                            <div>
                                <h4 class="text-2xl font-bold text-gray-900">${account.name}</h4>
                                <p class="text-gray-600">${account.accountNumber}</p>
                                <div class="flex space-x-2 mt-2">
                                    <span class="inline-flex px-3 py-1 text-xs font-semibold rounded-full ${
                                        account.type === 'checking' ? 'bg-blue-100 text-blue-800' :
                                        account.type === 'savings' ? 'bg-green-100 text-green-800' :
                                        account.type === 'business' ? 'bg-purple-100 text-purple-800' :
                                        'bg-orange-100 text-orange-800'
                                    }">
                                        ${account.type.charAt(0).toUpperCase() + account.type.slice(1)}
                                    </span>
                                    <span class="inline-flex px-3 py-1 text-xs font-semibold rounded-full ${
                                        (account.status || 'active') === 'active' ? 'bg-green-100 text-green-800' :
                                        account.status === 'blocked' ? 'bg-red-100 text-red-800' :
                                        'bg-gray-100 text-gray-800'
                                    }">
                                        ${(account.status || 'active').charAt(0).toUpperCase() + (account.status || 'active').slice(1)}
                                    </span>
                                </div>
                            </div>
                        </div>
                        
                        <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                            <div class="bg-gradient-to-r ${getAccountColorClass(account.color).replace('bg-', 'from-')} ${getAccountColorClass(account.color).replace('bg-', 'to-').replace('500', '600')} p-6 rounded-xl text-white">
                                <div class="text-sm mb-2">Current Balance</div>
                                <div class="text-4xl font-bold">${formatCurrency(account.balance)}</div>
                            </div>
                            
                            <div class="bg-gray-50 p-6 rounded-xl">
                                <div class="text-sm text-gray-600 mb-2">Account Owner</div>
                                <div class="font-bold text-gray-900">${user ? `${user.firstName} ${user.lastName}` : 'Unknown'}</div>
                                <div class="text-sm text-gray-600">${user ? user.email : 'N/A'}</div>
                            </div>
                            
                            <div class="bg-gray-50 p-6 rounded-xl">
                                <div class="text-sm text-gray-600 mb-2">Created On</div>
                                <div class="font-bold text-gray-900">${formatDate(account.createdAt)}</div>
                                <div class="text-sm text-gray-600">${formatTime(account.createdAt)}</div>
                            </div>
                        </div>
                    </div>
                    
                    <div class="mb-8">
                        <h5 class="text-lg font-bold text-gray-900 mb-4">Transaction Statistics</h5>
                        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div class="bg-green-50 p-4 rounded-lg">
                                <div class="text-sm text-gray-600 mb-1">Total Deposits</div>
                                <div class="text-2xl font-bold text-green-600">${formatCurrency(totalDeposits)}</div>
                            </div>
                            <div class="bg-red-50 p-4 rounded-lg">
                                <div class="text-sm text-gray-600 mb-1">Total Withdrawals</div>
                                <div class="text-2xl font-bold text-red-600">${formatCurrency(totalWithdrawals)}</div>
                            </div>
                            <div class="bg-blue-50 p-4 rounded-lg">
                                <div class="text-sm text-gray-600 mb-1">Total Transfers</div>
                                <div class="text-2xl font-bold text-blue-600">${formatCurrency(totalTransfers)}</div>
                            </div>
                        </div>
                    </div>
                    
                    <div class="mb-8">
                        <h5 class="text-lg font-bold text-gray-900 mb-4">Recent Transactions</h5>
                        <div class="bg-white rounded-lg border border-gray-200 overflow-hidden">
                            <table class="w-full">
                                <thead>
                                    <tr class="bg-gray-50">
                                        <th class="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Date</th>
                                        <th class="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Description</th>
                                        <th class="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Type</th>
                                        <th class="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Amount</th>
                                    </tr>
                                </thead>
                                <tbody class="divide-y divide-gray-200">
                                    ${transactionsHtml}
                                </tbody>
                            </table>
                        </div>
                    </div>
                    
                    <button id="closeViewAccountModalBtn2" class="w-full border border-gray-300 text-gray-700 font-semibold py-3 rounded-lg hover:bg-gray-50 transition">
                        Close
                    </button>
                </div>
            </div>
        </div>
    `;
    
    // Add modal to container
    const modalsContainer = document.getElementById('adminModalsContainer') || document.body;
    modalsContainer.insertAdjacentHTML('beforeend', modalHTML);
    
    // Add event listeners
    setTimeout(() => {
        const modal = document.getElementById('viewAccountModal');
        const closeBtn1 = document.getElementById('closeViewAccountModalBtn');
        const closeBtn2 = document.getElementById('closeViewAccountModalBtn2');
        
        // Close modal
        const closeModal = () => {
            modal.remove();
        };
        
        if (closeBtn1) closeBtn1.addEventListener('click', closeModal);
        if (closeBtn2) closeBtn2.addEventListener('click', closeModal);
        
        // Close when clicking outside
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                closeModal();
            }
        });
    }, 100);
}

/**
 * Export accounts to CSV
 */
function exportAccounts() {
    const accounts = JSON.parse(localStorage.getItem('accounts') || '[]');
    const users = getAllUsers();
    
    if (accounts.length === 0) {
        showToast('No accounts to export', 'warning');
        return;
    }
    
    // Create CSV content
    const headers = ['Account Number', 'Account Name', 'Owner', 'Type', 'Balance', 'Status', 'Created Date'];
    const csvRows = [headers.join(',')];
    
    accounts.forEach(account => {
        const owner = users.find(u => u.id === account.userId);
        const ownerName = owner ? `${owner.firstName} ${owner.lastName}` : 'Unknown';
        
        const row = [
            `"${account.accountNumber}"`,
            `"${account.name}"`,
            `"${ownerName}"`,
            account.type,
            account.balance,
            account.status || 'active',
            formatDate(account.createdAt)
        ];
        csvRows.push(row.join(','));
    });
    
    const csvContent = csvRows.join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    
    a.setAttribute('hidden', '');
    a.setAttribute('href', url);
    a.setAttribute('download', `accounts_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    
    showToast('Accounts exported successfully', 'success');
}

// ============================================
// ADMIN TRANSACTIONS MANAGEMENT FUNCTIONS
// ============================================

/**
 * Initialize admin transactions page
 */
function initAdminTransactions() {
    // Load transactions data
    loadAdminTransactions();
    
    // Setup event listeners
    setupAdminTransactionsEvents();
}

/**
 * Load admin transactions data
 */
function loadAdminTransactions() {
    const transactions = JSON.parse(localStorage.getItem('transactions') || '[]');
    const users = getAllUsers();
    const accounts = JSON.parse(localStorage.getItem('accounts') || '[]');
    
    // Update transaction statistics
    updateTransactionStatisticsAdmin(transactions);
    
    // Load transactions table
    loadAllTransactionsTable(transactions, users, accounts);
    
    // Setup filters
    setupTransactionFiltersAdmin(transactions, users, accounts);
}

/**
 * Update transaction statistics for admin
 * @param {Array} transactions - Array of transactions
 */
function updateTransactionStatisticsAdmin(transactions) {
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const weekStart = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 7);
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    
    // Count transactions by timeframe
    const todayTransactions = transactions.filter(t => new Date(t.date) >= todayStart).length;
    const weeklyTransactions = transactions.filter(t => new Date(t.date) >= weekStart).length;
    const monthlyTransactions = transactions.filter(t => new Date(t.date) >= monthStart).length;
    
    document.getElementById('todayTransactions').textContent = todayTransactions;
    document.getElementById('weeklyTransactions').textContent = weeklyTransactions;
    document.getElementById('monthlyTransactions').textContent = monthlyTransactions;
    document.getElementById('totalTransactionsCount').textContent = transactions.length;
    
    // Financial statistics
    const totalDeposits = transactions
        .filter(t => t.type === 'deposit')
        .reduce((sum, t) => sum + t.amount, 0);
    const totalWithdrawals = Math.abs(transactions
        .filter(t => t.type === 'withdrawal')
        .reduce((sum, t) => sum + t.amount, 0));
    const totalTransfers = Math.abs(transactions
        .filter(t => t.type === 'transfer')
        .reduce((sum, t) => sum + t.amount, 0));
    
    document.getElementById('totalDeposits').textContent = formatCurrency(totalDeposits);
    document.getElementById('totalWithdrawals').textContent = formatCurrency(totalWithdrawals);
    document.getElementById('totalTransfers').textContent = formatCurrency(totalTransfers);
}

/**
 * Load all transactions table
 * @param {Array} transactions - Array of transactions
 * @param {Array} users - Array of users
 * @param {Array} accounts - Array of accounts
 */
function loadAllTransactionsTable(transactions, users, accounts) {
    const tableBody = document.getElementById('allTransactionsTableBody');
    if (!tableBody) return;
    
    // Filter transactions based on filters
    const filteredTransactions = filterTransactionsAdmin(transactions);
    
    // Update count
    document.getElementById('transactionsCount').textContent = `Showing ${filteredTransactions.length} transactions`;
    
    if (filteredTransactions.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="9" class="px-6 py-12 text-center text-gray-500">
                    <i class="fas fa-exchange-alt text-4xl mb-4 opacity-50"></i>
                    <p class="text-lg">No transactions found</p>
                </td>
            </tr>
        `;
        return;
    }
    
    let html = '';
    filteredTransactions.forEach(transaction => {
        // Find user and account
        const user = users.find(u => u.id === transaction.userId);
        const account = accounts.find(a => a.id === transaction.accountId);
        
        const isPositive = transaction.type === 'deposit';
        const amountClass = isPositive ? 'text-green-600' : 'text-red-600';
        const amountPrefix = isPositive ? '+' : '-';
        const userName = user ? `${user.firstName} ${user.lastName}` : 'Unknown';
        const accountName = account ? account.name : 'Unknown';
        
        html += `
            <tr class="hover:bg-gray-50">
                <td class="px-6 py-4">
                    <div class="text-sm font-mono text-gray-900">${transaction.id.substring(0, 8)}...</div>
                </td>
                <td class="px-6 py-4">
                    <div class="text-sm text-gray-900">${formatDate(transaction.date)}</div>
                    <div class="text-xs text-gray-600">${formatTime(transaction.date)}</div>
                </td>
                <td class="px-6 py-4">
                    <div class="text-sm font-medium text-gray-900">${transaction.description}</div>
                </td>
                <td class="px-6 py-4">
                    <div class="text-sm text-gray-900">${userName}</div>
                    <div class="text-xs text-gray-600">${transaction.userId.substring(0, 8)}...</div>
                </td>
                <td class="px-6 py-4">
                    <div class="text-sm text-gray-900">${accountName}</div>
                    <div class="text-xs text-gray-600">${transaction.accountNumber}</div>
                </td>
                <td class="px-6 py-4">
                    <span class="inline-flex px-3 py-1 text-xs font-semibold rounded-full ${
                        transaction.type === 'deposit' ? 'bg-green-100 text-green-800' :
                        transaction.type === 'withdrawal' ? 'bg-red-100 text-red-800' :
                        'bg-blue-100 text-blue-800'
                    }">
                        ${transaction.type.charAt(0).toUpperCase() + transaction.type.slice(1)}
                    </span>
                </td>
                <td class="px-6 py-4">
                    <div class="text-sm font-bold ${amountClass}">
                        ${amountPrefix}${formatCurrency(Math.abs(transaction.amount))}
                    </div>
                </td>
                <td class="px-6 py-4">
                    <span class="inline-flex px-3 py-1 text-xs font-semibold rounded-full ${
                        transaction.status === 'completed' ? 'bg-green-100 text-green-800' :
                        transaction.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-red-100 text-red-800'
                    }">
                        ${transaction.status.charAt(0).toUpperCase() + transaction.status.slice(1)}
                    </span>
                </td>
                <td class="px-6 py-4">
                    <div class="flex space-x-2">
                        <button class="text-blue-600 hover:text-blue-800 view-transaction-btn" data-transaction-id="${transaction.id}">
                            <i class="fas fa-eye"></i>
                        </button>
                        <button class="text-red-600 hover:text-red-800 delete-transaction-btn" data-transaction-id="${transaction.id}">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `;
    });
    
    tableBody.innerHTML = html;
    
    // Add event listeners to action buttons
    document.querySelectorAll('.view-transaction-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const transactionId = this.dataset.transactionId;
            viewTransactionDetailsAdmin(transactionId);
        });
    });
    
    document.querySelectorAll('.delete-transaction-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const transactionId = this.dataset.transactionId;
            deleteTransaction(transactionId);
        });
    });
}

/**
 * Filter transactions for admin
 * @param {Array} transactions - Array of transactions
 * @returns {Array} Filtered transactions
 */
function filterTransactionsAdmin(transactions) {
    const dateFilter = document.getElementById('transactionDateFilter')?.value || 'all';
    const typeFilter = document.getElementById('transactionTypeFilter')?.value || 'all';
    const statusFilter = document.getElementById('transactionStatusFilter')?.value || 'all';
    const minAmount = parseFloat(document.getElementById('minAmount')?.value) || 0;
    
    const now = new Date();
    let startDate;
    
    switch(dateFilter) {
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
    
    return transactions.filter(transaction => {
        // Date filter
        const matchesDate = dateFilter === 'all' || 
            dateFilter === 'custom' || 
            new Date(transaction.date) >= startDate;
        
        // Type filter
        const matchesType = typeFilter === 'all' || transaction.type === typeFilter;
        
        // Status filter
        const matchesStatus = statusFilter === 'all' || transaction.status === statusFilter;
        
        // Amount filter
        const matchesAmount = Math.abs(transaction.amount) >= minAmount;
        
        return matchesDate && matchesType && matchesStatus && matchesAmount;
    });
}

/**
 * Setup transaction filters for admin
 * @param {Array} transactions - Array of transactions
 * @param {Array} users - Array of users
 * @param {Array} accounts - Array of accounts
 */
function setupTransactionFiltersAdmin(transactions, users, accounts) {
    const filterBtn = document.getElementById('filterTransactionsBtn');
    const filtersPanel = document.getElementById('filtersPanel');
    const applyFiltersBtn = document.getElementById('applyFiltersBtn');
    const exportBtn = document.getElementById('exportTransactionsBtn');
    
    // Toggle filters panel
    if (filterBtn && filtersPanel) {
        filterBtn.addEventListener('click', () => {
            filtersPanel.classList.toggle('hidden');
        });
    }
    
    // Apply filters
    if (applyFiltersBtn) {
        applyFiltersBtn.addEventListener('click', () => {
            loadAllTransactionsTable(transactions, users, accounts);
            filtersPanel.classList.add('hidden');
        });
    }
    
    // Export transactions
    if (exportBtn) {
        exportBtn.addEventListener('click', () => {
            exportAllTransactions(transactions, users, accounts);
        });
    }
    
    // Logout button
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function(e) {
            e.preventDefault();
            localStorage.removeItem('currentUser');
            window.location.href = '../login.html';
        });
    }
}

/**
 * Setup admin transactions event listeners
 */
function setupAdminTransactionsEvents() {
    // Pagination buttons (demo - would be implemented in full version)
    const prevBtn = document.getElementById('prevTransactionsPageBtn');
    const nextBtn = document.getElementById('nextTransactionsPageBtn');
    
    if (prevBtn) prevBtn.disabled = true;
    if (nextBtn) nextBtn.disabled = true;
}

/**
 * View transaction details (admin version)
 * @param {string} transactionId - Transaction ID
 */
function viewTransactionDetailsAdmin(transactionId) {
    const transactions = JSON.parse(localStorage.getItem('transactions') || '[]');
    const transaction = transactions.find(t => t.id === transactionId);
    
    if (!transaction) return;
    
    const users = getAllUsers();
    const accounts = JSON.parse(localStorage.getItem('accounts') || '[]');
    
    const user = users.find(u => u.id === transaction.userId);
    const account = accounts.find(a => a.id === transaction.accountId);
    const isPositive = transaction.type === 'deposit';
    
    const modalHTML = `
        <div id="viewTransactionModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div class="bg-white rounded-2xl w-full max-w-2xl modal-animation">
                <div class="p-6">
                    <div class="flex justify-between items-center mb-6">
                        <h3 class="text-2xl font-bold text-gray-900">Transaction Details</h3>
                        <button id="closeViewTransactionModalBtn" class="text-gray-500 hover:text-gray-700">
                            <i class="fas fa-times text-2xl"></i>
                        </button>
                    </div>
                    
                    <div class="space-y-6">
                        <div class="flex justify-between items-center">
                            <div>
                                <div class="text-2xl font-bold text-gray-900">${transaction.description}</div>
                                <div class="text-gray-600">${transaction.id}</div>
                            </div>
                            <div class="text-3xl font-bold ${isPositive ? 'text-green-600' : 'text-red-600'}">
                                ${isPositive ? '+' : '-'}${formatCurrency(Math.abs(transaction.amount))}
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
                                <div class="font-bold ${
                                    transaction.status === 'completed' ? 'text-green-600' :
                                    transaction.status === 'pending' ? 'text-yellow-600' :
                                    'text-red-600'
                                }">${transaction.status.charAt(0).toUpperCase() + transaction.status.slice(1)}</div>
                            </div>
                            <div class="bg-gray-50 p-4 rounded-lg">
                                <div class="text-sm text-gray-600 mb-1">User</div>
                                <div class="font-bold text-gray-900">${user ? `${user.firstName} ${user.lastName}` : 'Unknown'}</div>
                            </div>
                        </div>
                        
                        <div class="bg-gray-50 p-4 rounded-lg">
                            <h4 class="font-bold text-gray-900 mb-2">Account Information</h4>
                            <div class="grid grid-cols-2 gap-4">
                                <div>
                                    <div class="text-sm text-gray-600">Account Name</div>
                                    <div class="font-medium text-gray-900">${account ? account.name : 'Unknown'}</div>
                                </div>
                                <div>
                                    <div class="text-sm text-gray-600">Account Number</div>
                                    <div class="font-medium text-gray-900">${transaction.accountNumber}</div>
                                </div>
                            </div>
                        </div>
                        
                        ${transaction.recipient ? `
                            <div class="bg-gray-50 p-4 rounded-lg">
                                <h4 class="font-bold text-gray-900 mb-2">Recipient Information</h4>
                                <div class="grid grid-cols-2 gap-4">
                                    <div>
                                        <div class="text-sm text-gray-600">Name</div>
                                        <div class="font-medium text-gray-900">${transaction.recipient.name}</div>
                                    </div>
                                    <div>
                                        <div class="text-sm text-gray-600">Account</div>
                                        <div class="font-medium text-gray-900">${transaction.recipient.account}</div>
                                    </div>
                                    ${transaction.recipient.bank ? `
                                        <div class="col-span-2">
                                            <div class="text-sm text-gray-600">Bank</div>
                                            <div class="font-medium text-gray-900">${transaction.recipient.bank}</div>
                                        </div>
                                    ` : ''}
                                </div>
                            </div>
                        ` : ''}
                        
                        ${transaction.notes ? `
                            <div class="bg-gray-50 p-4 rounded-lg">
                                <h4 class="font-bold text-gray-900 mb-2">Additional Notes</h4>
                                <div class="text-gray-900">${transaction.notes}</div>
                            </div>
                        ` : ''}
                        
                        <button id="closeViewTransactionModalBtn2" class="w-full border border-gray-300 text-gray-700 font-semibold py-3 rounded-lg hover:bg-gray-50 transition">
                            Close
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    // Add modal to container
    const modalsContainer = document.getElementById('adminModalsContainer') || document.body;
    modalsContainer.insertAdjacentHTML('beforeend', modalHTML);
    
    // Add event listeners
    setTimeout(() => {
        const modal = document.getElementById('viewTransactionModal');
        const closeBtn1 = document.getElementById('closeViewTransactionModalBtn');
        const closeBtn2 = document.getElementById('closeViewTransactionModalBtn2');
        
        // Close modal
        const closeModal = () => {
            modal.remove();
        };
        
        if (closeBtn1) closeBtn1.addEventListener('click', closeModal);
        if (closeBtn2) closeBtn2.addEventListener('click', closeModal);
        
        // Close when clicking outside
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                closeModal();
            }
        });
    }, 100);
}

/**
 * Delete transaction
 * @param {string} transactionId - Transaction ID
 */
function deleteTransaction(transactionId) {
    // Confirm deletion
    if (!confirm('Are you sure you want to delete this transaction? This action cannot be undone.')) {
        return;
    }
    
    const transactions = JSON.parse(localStorage.getItem('transactions') || '[]');
    const transactionIndex = transactions.findIndex(t => t.id === transactionId);
    
    if (transactionIndex === -1) {
        showToast('Transaction not found', 'error');
        return;
    }
    
    // Get transaction details
    const transaction = transactions[transactionIndex];
    
    // Remove transaction
    transactions.splice(transactionIndex, 1);
    localStorage.setItem('transactions', JSON.stringify(transactions));
    
    // Show success message
    showToast('Transaction deleted successfully', 'success');
    
    // Reload transactions
    setTimeout(() => {
        loadAdminTransactions();
    }, 500);
}

/**
 * Export all transactions
 * @param {Array} transactions - Array of transactions
 * @param {Array} users - Array of users
 * @param {Array} accounts - Array of accounts
 */
function exportAllTransactions(transactions, users, accounts) {
    if (transactions.length === 0) {
        showToast('No transactions to export', 'warning');
        return;
    }
    
    // Create CSV content
    const headers = ['ID', 'Date', 'Description', 'User', 'Account', 'Type', 'Amount', 'Status', 'Recipient', 'Notes'];
    const csvRows = [headers.join(',')];
    
    transactions.forEach(transaction => {
        const user = users.find(u => u.id === transaction.userId);
        const account = accounts.find(a => a.id === transaction.accountId);
        const userName = user ? `${user.firstName} ${user.lastName}` : 'Unknown';
        const accountName = account ? account.name : 'Unknown';
        const recipient = transaction.recipient ? `${transaction.recipient.name} (${transaction.recipient.account})` : '';
        
        const row = [
            transaction.id,
            `"${formatDate(transaction.date)} ${formatTime(transaction.date)}"`,
            `"${transaction.description}"`,
            `"${userName}"`,
            `"${accountName}"`,
            transaction.type,
            transaction.amount,
            transaction.status,
            `"${recipient}"`,
            `"${transaction.notes || ''}"`
        ];
        csvRows.push(row.join(','));
    });
    
    const csvContent = csvRows.join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    
    a.setAttribute('hidden', '');
    a.setAttribute('href', url);
    a.setAttribute('download', `all_transactions_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    
    showToast('Transactions exported successfully', 'success');
}

// ============================================
// ADMIN SETTINGS FUNCTIONS
// ============================================

/**
 * Initialize admin settings page
 */
function initAdminSettings() {
    // Load settings data
    loadAdminSettings();
    
    // Setup event listeners
    setupAdminSettingsEvents();
}

/**
 * Load admin settings data
 */
function loadAdminSettings() {
    // Load system information
    loadSystemInformation();
    
    // Load current settings
    loadCurrentSettings();
}

/**
 * Load system information
 */
function loadSystemInformation() {
    // Calculate database size (estimate)
    const totalSize = Object.keys(localStorage).reduce((size, key) => {
        return size + localStorage.getItem(key).length * 2; // Approximate size in bytes
    }, 0);
    
    const databaseSizeKB = Math.round(totalSize / 1024);
    document.getElementById('databaseSize').textContent = `${databaseSizeKB} KB`;
    
    // Set last backup time
    const lastBackup = localStorage.getItem('lastBackup');
    document.getElementById('lastBackup').textContent = lastBackup ? formatDate(lastBackup) : 'Never';
    
    // Set system version
    document.getElementById('systemVersion').textContent = 'v1.0.0';
    
    // Set active sessions (demo - always 1)
    document.getElementById('activeSessions').textContent = '1';
    
    // Set system uptime (demo - always 100%)
    document.getElementById('systemUptime').textContent = '100%';
}

/**
 * Load current settings
 */
function loadCurrentSettings() {
    // Load transaction limits
    const limits = JSON.parse(localStorage.getItem('transactionLimits') || '{}');
    document.getElementById('dailyLimit').value = limits.daily || 10000;
    document.getElementById('perTransactionLimit').value = limits.perTransaction || 5000;
    document.getElementById('monthlyLimit').value = limits.monthly || 50000;
    
    // Load security settings
    const security = JSON.parse(localStorage.getItem('securitySettings') || '{}');
    document.getElementById('sessionTimeout').value = security.sessionTimeout || 30;
    document.getElementById('maxLoginAttempts').value = security.maxLoginAttempts || 5;
    document.getElementById('twoFactorAuth').checked = security.twoFactorAuth || false;
    
    // Load system settings
    const system = JSON.parse(localStorage.getItem('systemSettings') || '{}');
    document.getElementById('maintenanceMode').checked = system.maintenanceMode || false;
    document.getElementById('emailNotifications').checked = system.emailNotifications !== false;
    document.getElementById('autoBackup').checked = system.autoBackup !== false;
    document.getElementById('auditLogging').checked = system.auditLogging !== false;
}

/**
 * Setup admin settings event listeners
 */
function setupAdminSettingsEvents() {
    // Save transaction limits
    const saveLimitsBtn = document.getElementById('saveLimitsBtn');
    if (saveLimitsBtn) {
        saveLimitsBtn.addEventListener('click', saveTransactionLimits);
    }
    
    // Save security settings
    const saveSecurityBtn = document.getElementById('saveSecurityBtn');
    if (saveSecurityBtn) {
        saveSecurityBtn.addEventListener('click', saveSecuritySettings);
    }
    
    // Backup now button
    const backupNowBtn = document.getElementById('backupNowBtn');
    if (backupNowBtn) {
        backupNowBtn.addEventListener('click', backupNow);
    }
    
    // Clear cache button
    const clearCacheBtn = document.getElementById('clearCacheBtn');
    if (clearCacheBtn) {
        clearCacheBtn.addEventListener('click', clearCache);
    }
    
    // Add admin button
    const addAdminBtn = document.getElementById('addAdminBtn');
    if (addAdminBtn) {
        addAdminBtn.addEventListener('click', showAddAdminModal);
    }
    
    // Logout button
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function(e) {
            e.preventDefault();
            localStorage.removeItem('currentUser');
            window.location.href = '../login.html';
        });
    }
    
    // System settings toggles
    document.querySelectorAll('#maintenanceMode, #emailNotifications, #autoBackup, #auditLogging').forEach(toggle => {
        toggle.addEventListener('change', function() {
            saveSystemSettings();
        });
    });
}

/**
 * Save transaction limits
 */
function saveTransactionLimits() {
    const dailyLimit = parseFloat(document.getElementById('dailyLimit').value) || 10000;
    const perTransactionLimit = parseFloat(document.getElementById('perTransactionLimit').value) || 5000;
    const monthlyLimit = parseFloat(document.getElementById('monthlyLimit').value) || 50000;
    
    const limits = {
        daily: dailyLimit,
        perTransaction: perTransactionLimit,
        monthly: monthlyLimit,
        lastUpdated: new Date().toISOString()
    };
    
    localStorage.setItem('transactionLimits', JSON.stringify(limits));
    showToast('Transaction limits saved successfully', 'success');
}

/**
 * Save security settings
 */
function saveSecuritySettings() {
    const sessionTimeout = parseInt(document.getElementById('sessionTimeout').value) || 30;
    const maxLoginAttempts = parseInt(document.getElementById('maxLoginAttempts').value) || 5;
    const twoFactorAuth = document.getElementById('twoFactorAuth').checked;
    
    const security = {
        sessionTimeout,
        maxLoginAttempts,
        twoFactorAuth,
        lastUpdated: new Date().toISOString()
    };
    
    localStorage.setItem('securitySettings', JSON.stringify(security));
    showToast('Security settings saved successfully', 'success');
}

/**
 * Save system settings
 */
function saveSystemSettings() {
    const maintenanceMode = document.getElementById('maintenanceMode').checked;
    const emailNotifications = document.getElementById('emailNotifications').checked;
    const autoBackup = document.getElementById('autoBackup').checked;
    const auditLogging = document.getElementById('auditLogging').checked;
    
    const system = {
        maintenanceMode,
        emailNotifications,
        autoBackup,
        auditLogging,
        lastUpdated: new Date().toISOString()
    };
    
    localStorage.setItem('systemSettings', JSON.stringify(system));
    showToast('System settings saved', 'success');
}

/**
 * Backup now function
 */
function backupNow() {
    // Create backup data
    const backupData = {
        timestamp: new Date().toISOString(),
        users: getAllUsers(),
        accounts: JSON.parse(localStorage.getItem('accounts') || '[]'),
        transactions: JSON.parse(localStorage.getItem('transactions') || '[]'),
        settings: {
            transactionLimits: JSON.parse(localStorage.getItem('transactionLimits') || '{}'),
            securitySettings: JSON.parse(localStorage.getItem('securitySettings') || '{}'),
            systemSettings: JSON.parse(localStorage.getItem('systemSettings') || '{}')
        }
    };
    
    // Save backup to localStorage
    const backups = JSON.parse(localStorage.getItem('backups') || '[]');
    backups.push(backupData);
    
    // Keep only last 5 backups
    if (backups.length > 5) {
        backups.shift();
    }
    
    localStorage.setItem('backups', JSON.stringify(backups));
    localStorage.setItem('lastBackup', new Date().toISOString());
    
    // Update display
    document.getElementById('lastBackup').textContent = formatDate(new Date().toISOString());
    
    // Create downloadable backup file
    const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: 'application/json' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    
    a.setAttribute('hidden', '');
    a.setAttribute('href', url);
    a.setAttribute('download', `securebank_backup_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    
    showToast('Backup created successfully', 'success');
}

/**
 * Clear cache function
 */
function clearCache() {
    if (confirm('Are you sure you want to clear cache? This will not delete user data.')) {
        // Clear demo data flag to allow reinitialization
        localStorage.removeItem('demoDataInitialized');
        
        // Clear temporary data (in a real app, you might clear other cached data)
        localStorage.removeItem('currentUserFilters');
        localStorage.removeItem('adminFilters');
        
        showToast('Cache cleared successfully', 'success');
        
        // Reload page to reinitialize demo data
        setTimeout(() => {
            location.reload();
        }, 1000);
    }
}

/**
 * Show add admin modal
 */
function showAddAdminModal() {
    const users = getAllUsers();
    const regularUsers = users.filter(u => !u.role || u.role === 'user');
    
    const modalHTML = `
        <div id="addAdminModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div class="bg-white rounded-2xl w-full max-w-md modal-animation">
                <div class="p-6">
                    <div class="flex justify-between items-center mb-6">
                        <h3 class="text-2xl font-bold text-gray-900">Add New Admin</h3>
                        <button id="closeAddAdminModalBtn" class="text-gray-500 hover:text-gray-700">
                            <i class="fas fa-times text-2xl"></i>
                        </button>
                    </div>
                    
                    <form id="addAdminForm">
                        <div class="mb-6">
                            <label class="block text-gray-700 text-sm font-medium mb-2">Select User to Promote</label>
                            <select id="adminUserSelect" required
                                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition">
                                <option value="">Select a user</option>
                                ${regularUsers.map(user => `
                                    <option value="${user.id}">${user.firstName} ${user.lastName} (${user.email})</option>
                                `).join('')}
                            </select>
                            <p class="text-xs text-gray-500 mt-2">Selected user will receive administrator privileges</p>
                        </div>
                        
                        <div class="mb-6">
                            <label class="block text-gray-700 text-sm font-medium mb-2">Admin Role</label>
                            <select id="adminRole" required
                                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition">
                                <option value="admin">Administrator</option>
                                <option value="support">Support Admin</option>
                                <option value="auditor">Auditor</option>
                            </select>
                        </div>
                        
                        <div class="flex space-x-4">
                            <button type="submit"
                                class="flex-1 bg-red-600 text-white font-semibold py-3 rounded-lg hover:bg-red-700 transition">
                                Promote to Admin
                            </button>
                            <button type="button" id="cancelAddAdminBtn"
                                class="flex-1 border border-gray-300 text-gray-700 font-semibold py-3 rounded-lg hover:bg-gray-50 transition">
                                Cancel
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    `;
    
    // Add modal to container
    const modalsContainer = document.getElementById('adminModalsContainer') || document.body;
    modalsContainer.insertAdjacentHTML('beforeend', modalHTML);
    
    // Add event listeners
    setTimeout(() => {
        const modal = document.getElementById('addAdminModal');
        const closeBtn = document.getElementById('closeAddAdminModalBtn');
        const cancelBtn = document.getElementById('cancelAddAdminBtn');
        const form = document.getElementById('addAdminForm');
        
        // Close modal
        const closeModal = () => {
            modal.remove();
        };
        
        if (closeBtn) closeBtn.addEventListener('click', closeModal);
        if (cancelBtn) cancelBtn.addEventListener('click', closeModal);
        
        // Close when clicking outside
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                closeModal();
            }
        });
        
        // Handle form submission
        if (form) {
            form.addEventListener('submit', function(e) {
                e.preventDefault();
                
                const userId = document.getElementById('adminUserSelect').value;
                const adminRole = document.getElementById('adminRole').value;
                
                // Update user role
                const users = getAllUsers();
                const userIndex = users.findIndex(u => u.id === userId);
                
                if (userIndex !== -1) {
                    users[userIndex].role = adminRole;
                    
                    // Save updated users
                    localStorage.setItem('users', JSON.stringify(users));
                    
                    // Add to admin list
                    const admins = getAllAdmins();
                    const existingAdmin = admins.find(a => a.userId === userId);
                    
                    if (!existingAdmin) {
                        admins.push({
                            userId: userId,
                            role: adminRole,
                            grantedBy: JSON.parse(localStorage.getItem('currentUser') || '{}').id || 'system',
                            grantedAt: new Date().toISOString()
                        });
                        localStorage.setItem('admins', JSON.stringify(admins));
                    }
                    
                    // Show success message
                    showToast('User promoted to administrator', 'success');
                    
                    // Close modal
                    closeModal();
                }
            });
        }
    }, 100);
}

// ============================================
// UTILITY FUNCTIONS FOR ADMIN
// ============================================

// All utility functions from bank.js are available here
// since we're including both files

// Initialize demo data for admin
function initAdminDemoData() {
    // Check if admin demo data already exists
    if (localStorage.getItem('adminDemoDataInitialized')) {
        return;
    }
    
    // Create admin user if doesn't exist
    const adminUser = {
        id: 'admin_1',
        firstName: 'Super',
        lastName: 'Admin',
        email: 'admin@securebank.com',
        password: 'admin123',
        phone: '+1 (555) 000-0000',
        createdAt: new Date().toISOString(),
        lastLogin: new Date().toISOString(),
        isActive: true,
        role: 'admin'
    };
    
    // Add admin user to users list
    const users = getAllUsers();
    const existingAdmin = users.find(u => u.email === adminUser.email);
    
    if (!existingAdmin) {
        users.push(adminUser);
        localStorage.setItem('users', JSON.stringify(users));
    }
    
    // Create admin settings if they don't exist
    if (!localStorage.getItem('transactionLimits')) {
        localStorage.setItem('transactionLimits', JSON.stringify({
            daily: 10000,
            perTransaction: 5000,
            monthly: 50000,
            lastUpdated: new Date().toISOString()
        }));
    }
    
    if (!localStorage.getItem('securitySettings')) {
        localStorage.setItem('securitySettings', JSON.stringify({
            sessionTimeout: 30,
            maxLoginAttempts: 5,
            twoFactorAuth: false,
            lastUpdated: new Date().toISOString()
        }));
    }
    
    if (!localStorage.getItem('systemSettings')) {
        localStorage.setItem('systemSettings', JSON.stringify({
            maintenanceMode: false,
            emailNotifications: true,
            autoBackup: true,
            auditLogging: true,
            lastUpdated: new Date().toISOString()
        }));
    }
    
    // Mark admin demo data as initialized
    localStorage.setItem('adminDemoDataInitialized', 'true');
}

// Initialize admin demo data
initAdminDemoData();