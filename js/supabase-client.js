// ============================================
// SUPABASE CLIENT CONFIGURATION
// REPLACE THESE WITH YOUR ACTUAL SUPABASE CREDENTIALS
// ============================================

// TODO: Replace these with your values from Supabase Dashboard
// Go to: Project Settings → API → Project URL and anon public key
const SUPABASE_URL = 'https://fxrvhjqlbpaqigsucvxc.supabase.co';     // ← CHANGE THIS
const SUPABASE_ANON_KEY = 'sb_publishable_lDQoeR4v1gS21OKdNFmNEw_z-ohzUpz';                 // ← CHANGE THIS

// Initialize Supabase client
const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// ============================================
// PRODUCTS CRUD OPERATIONS
// ============================================

// Get all products
async function getProducts() {
  try {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .order('id', { ascending: true });
    
    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('Error fetching products:', error);
    return [];
  }
}

// Get single product by ID
async function getProductById(id) {
  try {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('id', id)
      .single();
    
    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error fetching product:', error);
    return null;
  }
}

// Add new product
async function addProduct(product) {
  try {
    const { data, error } = await supabase
      .from('products')
      .insert([{
        name: product.name,
        price: parseInt(product.price),
        description: product.description || '',
        category: product.category,
        image: product.image || 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200"%3E%3Crect width="200" height="200" fill="%23ccc"/%3E%3Ctext x="50%25" y="50%25" text-anchor="middle" dy=".3em" fill="white" font-size="14"%3ENo Image%3C/text%3E%3C/svg%3E'
      }])
      .select();
    
    if (error) throw error;
    return data[0];
  } catch (error) {
    console.error('Error adding product:', error);
    throw error;
  }
}

// Update existing product
async function updateProduct(id, product) {
  try {
    const { data, error } = await supabase
      .from('products')
      .update({
        name: product.name,
        price: parseInt(product.price),
        description: product.description || '',
        category: product.category,
        image: product.image
      })
      .eq('id', id)
      .select();
    
    if (error) throw error;
    return data[0];
  } catch (error) {
    console.error('Error updating product:', error);
    throw error;
  }
}

// Delete product
async function deleteProduct(id) {
  try {
    const { error } = await supabase
      .from('products')
      .delete()
      .eq('id', id);
    
    if (error) throw error;
    return true;
  } catch (error) {
    console.error('Error deleting product:', error);
    throw error;
  }
}

// ============================================
// ORDERS CRUD OPERATIONS
// ============================================

// Get all orders
async function getOrders() {
  try {
    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .order('date', { ascending: false });
    
    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('Error fetching orders:', error);
    return [];
  }
}

// Get orders for specific user
async function getUserOrders(userEmail) {
  try {
    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .eq('customer_email', userEmail)
      .order('date', { ascending: false });
    
    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('Error fetching user orders:', error);
    return [];
  }
}

// Update order status
async function updateOrderStatus(id, status) {
  try {
    const { error } = await supabase
      .from('orders')
      .update({ status: status })
      .eq('id', id);
    
    if (error) throw error;
    return true;
  } catch (error) {
    console.error('Error updating order:', error);
    throw error;
  }
}

// Create new order
async function createOrder(order) {
  try {
    const { data, error } = await supabase
      .from('orders')
      .insert([{
        customer: order.customer,
        customer_email: order.customer_email || 'guest@example.com',
        total: order.total,
        items: order.items,
        status: 'pending',
        date: new Date().toISOString().split('T')[0]
      }])
      .select();
    
    if (error) throw error;
    return data[0];
  } catch (error) {
    console.error('Error creating order:', error);
    throw error;
  }
}

// ============================================
// USER AUTHENTICATION (using your users table)
// ============================================

// Login user
async function loginUser(email, password) {
  try {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('email', email)
      .eq('password', password)
      .single();
    
    if (error || !data) {
      throw new Error('Invalid email or password');
    }
    
    // Create session
    const session = {
      id: data.id,
      email: data.email,
      name: data.name,
      role: data.role,
      loginTime: new Date().toISOString()
    };
    
    localStorage.setItem('luxe_current_user', JSON.stringify(session));
    return session;
  } catch (error) {
    console.error('Login error:', error);
    throw error;
  }
}

// Register new user
async function registerUser(userData) {
  try {
    // Check if user already exists
    const { data: existing } = await supabase
      .from('users')
      .select('email')
      .eq('email', userData.email)
      .single();
    
    if (existing) {
      throw new Error('User already exists with this email');
    }
    
    // Create new user
    const { data, error } = await supabase
      .from('users')
      .insert([{
        email: userData.email,
        password: userData.password,
        name: userData.name,
        role: 'customer',
        phone: userData.phone || '',
        address: userData.address || '',
        created_at: new Date().toISOString()
      }])
      .select();
    
    if (error) throw error;
    
    // Auto-login after registration
    const session = {
      id: data[0].id,
      email: data[0].email,
      name: data[0].name,
      role: 'customer',
      loginTime: new Date().toISOString()
    };
    
    localStorage.setItem('luxe_current_user', JSON.stringify(session));
    return session;
  } catch (error) {
    console.error('Registration error:', error);
    throw error;
  }
}

// Get current logged in user
async function getCurrentUser() {
  const userStr = localStorage.getItem('luxe_current_user');
  if (!userStr) return null;
  
  const user = JSON.parse(userStr);
  const loginTime = new Date(user.loginTime);
  const now = new Date();
  const hoursDiff = (now - loginTime) / (1000 * 60 * 60);
  
  // Session expires after 24 hours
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

// Check if user is admin
async function isAdmin() {
  const user = await getCurrentUser();
  return user && user.role === 'admin';
}

// ============================================
// USER MANAGEMENT (Admin only)
// ============================================

// Get all users (admin only)
async function getAllUsers() {
  try {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .order('id', { ascending: true });
    
    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('Error fetching users:', error);
    return [];
  }
}

// Create new user (admin only)
async function createUser(userData) {
  try {
    const { data, error } = await supabase
      .from('users')
      .insert([{
        email: userData.email,
        password: userData.password,
        name: userData.name,
        role: userData.role || 'customer',
        phone: userData.phone || '',
        address: userData.address || '',
        created_at: new Date().toISOString()
      }])
      .select();
    
    if (error) throw error;
    return data[0];
  } catch (error) {
    console.error('Error creating user:', error);
    throw error;
  }
}

// Update user role (admin only)
async function updateUserRole(userId, role) {
  try {
    const { error } = await supabase
      .from('users')
      .update({ role: role })
      .eq('id', userId);
    
    if (error) throw error;
    return true;
  } catch (error) {
    console.error('Error updating user role:', error);
    throw error;
  }
}

// Delete user (admin only)
async function deleteUser(userId) {
  try {
    const { error } = await supabase
      .from('users')
      .delete()
      .eq('id', userId);
    
    if (error) throw error;
    return true;
  } catch (error) {
    console.error('Error deleting user:', error);
    throw error;
  }
}

// Update user profile
async function updateUserProfile(userData) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) throw new Error('Not logged in');
    
    const { error } = await supabase
      .from('users')
      .update({
        name: userData.name,
        phone: userData.phone,
        address: userData.address
      })
      .eq('id', currentUser.id);
    
    if (error) throw error;
    
    // Update session
    currentUser.name = userData.name;
    localStorage.setItem('luxe_current_user', JSON.stringify(currentUser));
    
    return true;
  } catch (error) {
    console.error('Error updating profile:', error);
    throw error;
  }
}

// ============================================
// EXPORT FUNCTIONS FOR GLOBAL USE
// ============================================

window.luxeDB = {
  // Products
  getProducts,
  getProductById,
  addProduct,
  updateProduct,
  deleteProduct,
  
  // Orders
  getOrders,
  getUserOrders,
  updateOrderStatus,
  createOrder,
  
  // Auth
  loginUser,
  registerUser,
  getCurrentUser,
  logoutUser,
  isAdmin,
  
  // User Management
  getAllUsers,
  createUser,
  updateUserRole,
  deleteUser,
  updateUserProfile
};

console.log('✅ Supabase client loaded successfully!');