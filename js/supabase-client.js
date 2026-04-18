// ============================================
// USER AUTHENTICATION SYSTEM (No Supabase needed)
// Uses localStorage for demo purposes
// ============================================

// User database (stored in localStorage)
function getUserDatabase() {
  let users = localStorage.getItem('luxe_users');
  if (!users) {
    // Create default users
    const defaultUsers = [
      {
        id: 1,
        name: "John Doe",
        email: "john@example.com",
        password: "password123",
        role: "customer",
        phone: "+234 801 234 5678",
        address: "15 Victoria Island, Lagos",
        createdAt: new Date().toISOString()
      },
      {
        id: 2,
        name: "Jane Smith",
        email: "jane@example.com",
        password: "password123",
        role: "customer",
        phone: "+234 802 345 6789",
        address: "22 Lekki Phase 1, Lagos",
        createdAt: new Date().toISOString()
      }
    ];
    localStorage.setItem('luxe_users', JSON.stringify(defaultUsers));
    return defaultUsers;
  }
  return JSON.parse(users);
}

function saveUserDatabase(users) {
  localStorage.setItem('luxe_users', JSON.stringify(users));
}

// Register new user
async function registerUser(userData) {
  const users = getUserDatabase();
  
  // Check if email already exists
  const existingUser = users.find(u => u.email === userData.email);
  if (existingUser) {
    throw new Error('User already exists with this email');
  }
  
  // Create new user
  const newUser = {
    id: users.length + 1,
    name: userData.name,
    email: userData.email,
    password: userData.password,
    role: 'customer',
    phone: userData.phone || '',
    address: userData.address || '',
    createdAt: new Date().toISOString()
  };
  
  users.push(newUser);
  saveUserDatabase(users);
  
  // Create session (auto-login)
  const session = {
    id: newUser.id,
    name: newUser.name,
    email: newUser.email,
    role: newUser.role,
    loginTime: new Date().toISOString()
  };
  
  localStorage.setItem('luxe_current_user', JSON.stringify(session));
  return session;
}

// Login user
async function loginUser(email, password) {
  const users = getUserDatabase();
  
  const user = users.find(u => u.email === email && u.password === password);
  
  if (!user) {
    throw new Error('Invalid email or password');
  }
  
  // Create session
  const session = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    loginTime: new Date().toISOString()
  };
  
  localStorage.setItem('luxe_current_user', JSON.stringify(session));
  return session;
}

// Get current logged in user
async function getCurrentUser() {
  const userStr = localStorage.getItem('luxe_current_user');
  if (!userStr) return null;
  
  const user = JSON.parse(userStr);
  
  // Check if session expired (24 hours)
  const loginTime = new Date(user.loginTime);
  const now = new Date();
  const hoursDiff = (now - loginTime) / (1000 * 60 * 60);
  
  if (hoursDiff > 24) {
    localStorage.removeItem('luxe_current_user');
    return null;
  }
  
  return user;
}

// Logout user
async function logoutUser() {
  localStorage.removeItem('luxe_current_user');
}

// Update user profile
async function updateUserProfile(userData) {
  const currentUser = await getCurrentUser();
  if (!currentUser) throw new Error('Not logged in');
  
  const users = getUserDatabase();
  const userIndex = users.findIndex(u => u.id === currentUser.id);
  
  if (userIndex !== -1) {
    users[userIndex] = { ...users[userIndex], ...userData };
    saveUserDatabase(users);
    
    // Update session
    const session = {
      ...currentUser,
      name: userData.name || currentUser.name,
      phone: userData.phone,
      address: userData.address
    };
    localStorage.setItem('luxe_current_user', JSON.stringify(session));
    
    return session;
  }
  
  throw new Error('User not found');
}

// Get user orders
async function getUserOrders() {
  const user = await getCurrentUser();
  if (!user) return [];
  
  const orders = JSON.parse(localStorage.getItem('luxe_orders') || '[]');
  return orders.filter(order => order.userEmail === user.email);
}

// Create order
async function createOrder(orderData) {
  const user = await getCurrentUser();
  const orders = JSON.parse(localStorage.getItem('luxe_orders') || '[]');
  
  const newOrder = {
    id: orders.length + 1,
    userEmail: user?.email || 'guest@example.com',
    customer: user?.name || 'Guest',
    items: orderData.items,
    total: orderData.total,
    status: 'pending',
    date: new Date().toISOString().split('T')[0]
  };
  
  orders.push(newOrder);
  localStorage.setItem('luxe_orders', JSON.stringify(orders));
  return newOrder;
}

// Export for use in other files
window.luxeAuth = {
  registerUser,
  loginUser,
  getCurrentUser,
  logoutUser,
  updateUserProfile,
  getUserOrders,
  createOrder
};