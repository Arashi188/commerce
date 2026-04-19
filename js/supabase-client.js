// ============================================
// SUPABASE CLIENT CONFIGURATION
// REPLACE THESE WITH YOUR ACTUAL SUPABASE CREDENTIALS
// ============================================

// TODO: Replace these with your values from Supabase Dashboard
const SUPABASE_URL = 'https://fxrvhjqlbpaqigsucvxc.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_lDQoeR4v1gS21OKdNFmNEw_z-ohzUpz';

// Wait for Supabase to load
let supabase = null;

// Initialize Supabase when the library is ready
function initSupabase() {
  if (typeof window.supabase !== 'undefined' && window.supabase.createClient) {
    supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    console.log('✅ Supabase initialized successfully');
    return true;
  } else {
    console.error('❌ Supabase library not loaded yet');
    return false;
  }
}

// Try to initialize immediately
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initSupabase);
} else {
  initSupabase();
}

// ============================================
// PRODUCTS CRUD OPERATIONS
// ============================================

// Get all products
window.getProducts = async function() {
  if (!supabase) return [];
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
};

// Add new product
window.addProduct = async function(product) {
  if (!supabase) throw new Error('Supabase not initialized');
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
};

// Update product
window.updateProduct = async function(id, product) {
  if (!supabase) throw new Error('Supabase not initialized');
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
};

// Delete product
window.deleteProduct = async function(id) {
  if (!supabase) throw new Error('Supabase not initialized');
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
};

// ============================================
// ORDERS CRUD OPERATIONS
// ============================================

window.getOrders = async function() {
  if (!supabase) return [];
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
};

window.updateOrderStatus = async function(id, status) {
  if (!supabase) throw new Error('Supabase not initialized');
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
};

// ============================================
// USER AUTHENTICATION
// ============================================

window.loginUser = async function(email, password) {
  if (!supabase) throw new Error('Supabase not initialized');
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
};

window.getCurrentUser = async function() {
  const userStr = localStorage.getItem('luxe_current_user');
  if (!userStr) return null;
  
  const user = JSON.parse(userStr);
  const loginTime = new Date(user.loginTime);
  const now = new Date();
  const hoursDiff = (now - loginTime) / (1000 * 60 * 60);
  
  if (hoursDiff > 24) {
    localStorage.removeItem('luxe_current_user');
    return null;
  }
  
  return user;
};

window.logoutUser = async function() {
  localStorage.removeItem('luxe_current_user');
};

window.isAdmin = async function() {
  const user = await window.getCurrentUser();
  return user && user.role === 'admin';
};

// ============================================
// USER MANAGEMENT (Admin only)
// ============================================

window.getAllUsers = async function() {
  if (!supabase) return [];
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
};

window.createUser = async function(userData) {
  if (!supabase) throw new Error('Supabase not initialized');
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
};

window.updateUserRole = async function(userId, role) {
  if (!supabase) throw new Error('Supabase not initialized');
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
};

window.deleteUser = async function(userId) {
  if (!supabase) throw new Error('Supabase not initialized');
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
};

window.updateUserProfile = async function(userData) {
  if (!supabase) throw new Error('Supabase not initialized');
  try {
    const currentUser = await window.getCurrentUser();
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
    
    currentUser.name = userData.name;
    localStorage.setItem('luxe_current_user', JSON.stringify(currentUser));
    
    return true;
  } catch (error) {
    console.error('Error updating profile:', error);
    throw error;
  }
};

// For backward compatibility
window.luxeDB = {
  getProducts: window.getProducts,
  addProduct: window.addProduct,
  updateProduct: window.updateProduct,
  deleteProduct: window.deleteProduct,
  getOrders: window.getOrders,
  updateOrderStatus: window.updateOrderStatus,
  loginUser: window.loginUser,
  getCurrentUser: window.getCurrentUser,
  logoutUser: window.logoutUser,
  isAdmin: window.isAdmin,
  getAllUsers: window.getAllUsers,
  createUser: window.createUser,
  updateUserRole: window.updateUserRole,
  deleteUser: window.deleteUser,
  updateUserProfile: window.updateUserProfile
};

console.log('✅ Supabase client loaded. Functions available:', Object.keys(window.luxeDB));