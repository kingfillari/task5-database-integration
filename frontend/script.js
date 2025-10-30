// Configuration - Changed to port 3000
const API_BASE = 'http://localhost:3004/api';

// DOM Elements
const elements = {
    statusAlert: document.getElementById('statusAlert'),
    statusMessage: document.getElementById('statusMessage'),
    errorMessage: document.getElementById('errorMessage'),
    errorText: document.getElementById('errorText'),
    loading: document.getElementById('loading'),
    usersTable: document.getElementById('usersTable'),
    usersTableBody: document.getElementById('usersTableBody'),
    noUsers: document.getElementById('noUsers'),
    backendStatus: document.getElementById('backendStatus'),
    databaseStatus: document.getElementById('databaseStatus'),
    totalUsers: document.getElementById('totalUsers')
};

// Utility Functions
function showStatus(message, type = 'info') {
    elements.statusAlert.className = `alert alert-${type} alert-dismissible fade show`;
    elements.statusMessage.textContent = message;
    elements.statusAlert.classList.remove('d-none');
    
    // Auto-hide success messages after 5 seconds
    if (type === 'success') {
        setTimeout(hideStatus, 5000);
    }
}

function hideStatus() {
    elements.statusAlert.classList.add('d-none');
}

function showError(message) {
    elements.errorText.textContent = message;
    elements.errorMessage.classList.remove('d-none');
}

function hideError() {
    elements.errorMessage.classList.add('d-none');
}

function showLoading(show) {
    if (show) {
        elements.loading.classList.remove('d-none');
        elements.usersTable.classList.add('d-none');
        elements.noUsers.classList.add('d-none');
        hideError();
    } else {
        elements.loading.classList.add('d-none');
    }
}

function updateStatus(indicator, status, message) {
    const statusMap = {
        connected: { class: 'status-connected', icon: '✅' },
        disconnected: { class: 'status-disconnected', icon: '❌' },
        checking: { class: 'status-checking', icon: '⏳' }
    };
    
    const statusInfo = statusMap[status];
    indicator.innerHTML = `<span class="${statusInfo.class}">${statusInfo.icon} ${message}</span>`;
}

// API Functions
async function testConnection() {
    try {
        updateStatus(elements.backendStatus, 'checking', 'Testing...');
        updateStatus(elements.databaseStatus, 'checking', 'Testing...');
        
        const response = await fetch(`${API_BASE}/test-db`);
        const result = await response.json();
        
        if (result.success) {
            updateStatus(elements.backendStatus, 'connected', 'Connected');
            updateStatus(elements.databaseStatus, 'connected', 'Connected');
            showStatus('✅ All systems connected successfully! Database is ready.', 'success');
        } else {
            updateStatus(elements.backendStatus, 'disconnected', 'Failed');
            updateStatus(elements.databaseStatus, 'disconnected', 'Failed');
            showStatus('❌ Connection failed: ' + result.message, 'danger');
        }
    } catch (error) {
        updateStatus(elements.backendStatus, 'disconnected', 'No Connection');
        updateStatus(elements.databaseStatus, 'disconnected', 'No Connection');
        showStatus('❌ Cannot connect to server. Make sure backend is running on port 3000!', 'danger');
    }
}

async function loadUsers() {
    showLoading(true);
    
    try {
        const response = await fetch(`${API_BASE}/users`);
        
        if (!response.ok) {
            throw new Error(`Server returned ${response.status}`);
        }
        
        const result = await response.json();
        
        if (result.success) {
            displayUsers(result.data);
            elements.totalUsers.textContent = result.count + ' users';
            updateStatus(elements.backendStatus, 'connected', 'Connected');
            hideError();
            showStatus(`✅ Loaded ${result.count} users successfully`, 'success');
        } else {
            showError('Failed to load users: ' + result.message);
        }
    } catch (error) {
        console.error('Error loading users:', error);
        showError('Cannot connect to backend server. Make sure it\'s running on port 3000!');
        updateStatus(elements.backendStatus, 'disconnected', 'No Connection');
        updateStatus(elements.databaseStatus, 'disconnected', 'No Connection');
    } finally {
        showLoading(false);
    }
}

function displayUsers(users) {
    elements.usersTableBody.innerHTML = '';
    
    if (users.length === 0) {
        elements.usersTable.classList.add('d-none');
        elements.noUsers.classList.remove('d-none');
        return;
    }
    
    elements.usersTable.classList.remove('d-none');
    elements.noUsers.classList.add('d-none');
    
    users.forEach(user => {
        const row = document.createElement('tr');
        const createdDate = new Date(user.created_at).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
        
        row.innerHTML = `
            <td><strong>#${user.id}</strong></td>
            <td>${escapeHtml(user.name)}</td>
            <td>${escapeHtml(user.email)}</td>
            <td><span class="badge bg-primary">${user.age} years</span></td>
            <td><small class="text-muted">${createdDate}</small></td>
            <td>
                <button class="btn btn-warning btn-sm me-1" onclick="openEditModal(${user.id}, '${escapeHtml(user.name)}', '${escapeHtml(user.email)}', ${user.age})">
                    <i class="fas fa-edit me-1"></i>Edit
                </button>
                <button class="btn btn-danger btn-sm" onclick="deleteUser(${user.id})">
                    <i class="fas fa-trash me-1"></i>Delete
                </button>
            </td>
        `;
        elements.usersTableBody.appendChild(row);
    });
}

function openEditModal(id, name, email, age) {
    document.getElementById('editUserId').value = id;
    document.getElementById('editName').value = name;
    document.getElementById('editEmail').value = email;
    document.getElementById('editAge').value = age;
    
    const modal = new bootstrap.Modal(document.getElementById('editUserModal'));
    modal.show();
}

async function updateUser() {
    const id = document.getElementById('editUserId').value;
    const user = {
        name: document.getElementById('editName').value.trim(),
        email: document.getElementById('editEmail').value.trim(),
        age: parseInt(document.getElementById('editAge').value)
    };
    
    // Validation
    if (!user.name || !user.email || !user.age) {
        showStatus('❌ Please fill all fields!', 'danger');
        return;
    }
    
    if (user.name.length < 2 || user.name.length > 100) {
        showStatus('❌ Name must be between 2 and 100 characters!', 'danger');
        return;
    }
    
    if (user.age < 1 || user.age > 120) {
        showStatus('❌ Please enter a valid age (1-120)!', 'danger');
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE}/users/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(user)
        });
        
        const result = await response.json();
        
        if (result.success) {
            showStatus('✅ User updated successfully!', 'success');
            bootstrap.Modal.getInstance(document.getElementById('editUserModal')).hide();
            loadUsers();
        } else {
            showStatus('❌ Error: ' + result.message, 'danger');
        }
    } catch (error) {
        console.error('Error:', error);
        showStatus('❌ Error updating user. Check connection!', 'danger');
    }
}

async function deleteUser(id) {
    if (!confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE}/users/${id}`, {
            method: 'DELETE'
        });
        
        const result = await response.json();
        
        if (result.success) {
            showStatus('✅ User deleted successfully!', 'success');
            loadUsers();
        } else {
            showStatus('❌ Error: ' + result.message, 'danger');
        }
    } catch (error) {
        console.error('Error:', error);
        showStatus('❌ Error deleting user. Check connection!', 'danger');
    }
}

// Form Handler
document.getElementById('userForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const user = {
        name: document.getElementById('name').value.trim(),
        email: document.getElementById('email').value.trim(),
        age: parseInt(document.getElementById('age').value)
    };
    
    // Validation
    if (!user.name || !user.email || !user.age) {
        showStatus('❌ Please fill all fields!', 'danger');
        return;
    }
    
    if (user.name.length < 2 || user.name.length > 100) {
        showStatus('❌ Name must be between 2 and 100 characters!', 'danger');
        return;
    }
    
    if (user.age < 1 || user.age > 120) {
        showStatus('❌ Please enter a valid age (1-120)!', 'danger');
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE}/users`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(user)
        });
        
        const result = await response.json();
        
        if (result.success) {
            showStatus('✅ User added successfully!', 'success');
            document.getElementById('userForm').reset();
            loadUsers();
        } else {
            showStatus('❌ Error: ' + result.message, 'danger');
        }
    } catch (error) {
        console.error('Error:', error);
        showStatus('❌ Error adding user. Check server connection!', 'danger');
    }
});

// Helper function to escape HTML
function escapeHtml(unsafe) {
    return unsafe
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

// Initialize application
document.addEventListener('DOMContentLoaded', function() {
    // Set initial status
    updateStatus(elements.backendStatus, 'checking', 'Checking...');
    updateStatus(elements.databaseStatus, 'checking', 'Checking...');
    elements.totalUsers.textContent = 'Loading...';
    
    // Test connections and load users
    testConnection();
    loadUsers();
    
    // Auto-refresh every 30 seconds
    setInterval(loadUsers, 30000);
    
    console.log('🚀 User Management System Initialized');
    console.log('📍 Backend: http://localhost:3000/api');
    console.log('💾 Database: MySQL with XAMPP');
});