// ============================================
// SUPABASE CLIENT - FOR CROSS-DEVICE SYNC
// REPLACE WITH YOUR ACTUAL CREDENTIALS
// ============================================

// TODO: REPLACE THESE WITH YOUR SUPABASE CREDENTIALS
const SUPABASE_URL = 'https://fxrvhjqlbpaqigsucvxc.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_lDQoeR4v1gS21OKdNFmNEw_z-ohzUpz';

// Initialize Supabase
let supabase = null;

function initSupabase() {
  if (typeof window.supabase !== 'undefined' && window.supabase.createClient) {
    supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    console.log('✅ Supabase initialized successfully');
    return true;
  }
  return false;
}

// Try to initialize
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initSupabase);
} else {
  initSupabase();
}

// ============================================
// PRODUCTS (SYNCED ACROSS ALL DEVICES)
// ============================================

window.getProducts = async function() {
  if (!supabase) return [];
  const { data, error } = await supabase.from('products').select('*').order('id', { ascending: true });
  if (error) { console.error(error); return []; }
  return data || [];
};

window.addProduct = async function(product) {
  if (!supabase) throw new Error('Supabase not initialized');
  const { data, error } = await supabase.from('products').insert([{
    name: product.name,
    price: parseInt(product.price),
    description: product.description || '',
    category: product.category,
    image: product.image || ''
  }]).select();
  if (error) throw error;
  return data[0];
};

window.updateProduct = async function(id, product) {
  if (!supabase) throw new Error('Supabase not initialized');
  const { data, error } = await supabase.from('products').update({
    name: product.name,
    price: parseInt(product.price),
    description: product.description || '',
    category: product.category,
    image: product.image
  }).eq('id', id).select();
  if (error) throw error;
  return data[0];
};

window.deleteProduct = async function(id) {
  if (!supabase) throw new Error('Supabase not initialized');
  const { error } = await supabase.from('products').delete().eq('id', id);
  if (error) throw error;
  return true;
};

// ============================================
// ORDERS (SYNCED ACROSS ALL DEVICES)
// ============================================

window.getOrders = async function() {
  if (!supabase) return [];
  const { data, error } = await supabase.from('orders').select('*').order('date', { ascending: false });
  if (error) { console.error(error); return []; }
  return data || [];
};

window.createOrder = async function(order) {
  if (!supabase) throw new Error('Supabase not initialized');
  const { data, error } = await supabase.from('orders').insert([{
    customer: order.customer,
    customer_email: order.customer_email || 'guest@example.com',
    total: order.total,
    items: order.items,
    status: 'pending',
    date: new Date().toISOString().split('T')[0]
  }]).select();
  if (error) throw error;
  return data[0];
};

window.updateOrderStatus = async function(id, status) {
  if (!supabase) throw new Error('Supabase not initialized');
  const { error } = await supabase.from('orders').update({ status: status }).eq('id', id);
  if (error) throw error;
  return true;
};

// ============================================
// USERS (SYNCED ACROSS ALL DEVICES)
// ============================================

window.loginUser = async function(email, password) {
  if (!supabase) throw new Error('Supabase not initialized');
  const { data, error } = await supabase.from('users').select('*').eq('email', email).eq('password', password).single();
  if (error || !data) throw new Error('Invalid email or password');
  
  const session = { id: data.id, email: data.email, name: data.name, role: data.role, loginTime: new Date().toISOString() };
  localStorage.setItem('luxe_current_user', JSON.stringify(session));
  return session;
};

window.getCurrentUser = function() {
  const userStr = localStorage.getItem('luxe_current_user');
  if (!userStr) return null;
  const user = JSON.parse(userStr);
  const hoursDiff = (new Date() - new Date(user.loginTime)) / (1000 * 60 * 60);
  if (hoursDiff > 24) { localStorage.removeItem('luxe_current_user'); return null; }
  return user;
};

window.logoutUser = function() {
  localStorage.removeItem('luxe_current_user');
};

window.getAllUsers = async function() {
  if (!supabase) return [];
  const { data, error } = await supabase.from('users').select('*').order('id', { ascending: true });
  if (error) return [];
  return data || [];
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
  getAllUsers: window.getAllUsers
};

console.log('✅ Supabase client loaded - Cross-device sync ENABLED');