// Mobile Navigation Toggle
const navToggle = document.getElementById('navToggle');
const navLinks = document.getElementById('navLinks');

if (navToggle) {
  navToggle.addEventListener('click', () => {
    navLinks.classList.toggle('active');
  });
}

// WhatsApp Configuration
const WHATSAPP_NUMBER = '2347088028747';

// Hero Slider Functionality
let currentSlide = 0;
let autoInterval;
const slides = document.querySelectorAll('.slide');
const prevBtn = document.getElementById('prevSlide');
const nextBtn = document.getElementById('nextSlide');
const dotsContainer = document.getElementById('dotsContainer');

function updateSlides() {
  slides.forEach((slide, idx) => {
    slide.classList.toggle('active', idx === currentSlide);
  });
  updateDots();
}

function updateDots() {
  const dots = document.querySelectorAll('.dot');
  dots.forEach((dot, idx) => {
    dot.classList.toggle('active-dot', idx === currentSlide);
  });
}

function nextSlide() {
  currentSlide = (currentSlide + 1) % slides.length;
  updateSlides();
  resetAutoPlay();
}

function prevSlideFunc() {
  currentSlide = (currentSlide - 1 + slides.length) % slides.length;
  updateSlides();
  resetAutoPlay();
}

function resetAutoPlay() {
  if (autoInterval) clearInterval(autoInterval);
  autoInterval = setInterval(nextSlide, 5000);
}

if (prevBtn && nextBtn && slides.length) {
  if (dotsContainer) {
    slides.forEach((_, idx) => {
      const dot = document.createElement('div');
      dot.classList.add('dot');
      dot.addEventListener('click', () => {
        currentSlide = idx;
        updateSlides();
        resetAutoPlay();
      });
      dotsContainer.appendChild(dot);
    });
  }
  prevBtn.addEventListener('click', prevSlideFunc);
  nextBtn.addEventListener('click', nextSlide);
  updateSlides();
  resetAutoPlay();
  
  // Touch support for mobile
  let touchStartX = 0;
  const sliderContainer = document.getElementById('heroSlider');
  if (sliderContainer) {
    sliderContainer.addEventListener('touchstart', (e) => { 
      touchStartX = e.changedTouches[0].screenX; 
    });
    sliderContainer.addEventListener('touchend', (e) => {
      const diff = e.changedTouches[0].screenX - touchStartX;
      if (Math.abs(diff) > 50) {
        diff > 0 ? prevSlideFunc() : nextSlide();
        resetAutoPlay();
      }
    });
  }
}

// Load Featured Products on Homepage
async function loadFeaturedProducts() {
  const products = await window.supabaseAPI.getProducts();
  const featuredGrid = document.getElementById('featuredProducts');
  
  if (featuredGrid && products.length) {
    featuredGrid.innerHTML = products.slice(0, 6).map(product => `
      <div class="product-card fade-in">
        <img class="product-img" src="${product.image}" alt="${product.name}" loading="lazy">
        <div class="product-info">
          <div class="product-name">${product.name}</div>
          <div class="product-price">₦${product.price.toLocaleString()}</div>
          <div class="product-desc">${product.description.substring(0, 60)}${product.description.length > 60 ? '...' : ''}</div>
          <div class="whatsapp-row">
            <div class="qty-selector">
              <button class="qty-minus" data-id="${product.id}">−</button>
              <span class="qty-val" data-id="${product.id}">1</span>
              <button class="qty-plus" data-id="${product.id}">+</button>
            </div>
            <button class="btn-wa buy-wa" data-id="${product.id}" data-name="${product.name}" data-price="${product.price}">
              <i class="fab fa-whatsapp"></i> Buy
            </button>
          </div>
        </div>
      </div>
    `).join('');
    
    attachWhatsAppHandlers();
  }
}

// Load All Products for Shop Page
async function loadAllProducts() {
  let products = await window.supabaseAPI.getProducts();
  const category = document.getElementById('categoryFilter')?.value || 'all';
  const sort = document.getElementById('sortFilter')?.value || 'default';
  const maxPrice = parseInt(document.getElementById('priceFilter')?.value || 50000);
  
  let filtered = products.filter(p => (category === 'all' || p.category === category) && p.price <= maxPrice);
  
  if (sort === 'price-asc') filtered.sort((a,b) => a.price - b.price);
  else if (sort === 'price-desc') filtered.sort((a,b) => b.price - a.price);
  else if (sort === 'name-asc') filtered.sort((a,b) => a.name.localeCompare(b.name));
  
  const grid = document.getElementById('allProducts');
  if (grid) {
    if (filtered.length === 0) {
      grid.innerHTML = '<div style="text-align:center; padding:60px;">No products found. Try adjusting your filters.</div>';
    } else {
      grid.innerHTML = filtered.map(product => `
        <div class="product-card fade-in">
          <img class="product-img" src="${product.image}" alt="${product.name}" loading="lazy">
          <div class="product-info">
            <div class="product-name">${product.name}</div>
            <div class="product-price">₦${product.price.toLocaleString()}</div>
            <div class="product-desc">${product.description}</div>
            <div class="whatsapp-row">
              <div class="qty-selector">
                <button class="qty-minus" data-id="${product.id}">−</button>
                <span class="qty-val" data-id="${product.id}">1</span>
                <button class="qty-plus" data-id="${product.id}">+</button>
              </div>
              <button class="btn-wa buy-wa" data-id="${product.id}" data-name="${product.name}" data-price="${product.price}">
                <i class="fab fa-whatsapp"></i> Buy on WhatsApp
              </button>
            </div>
          </div>
        </div>
      `).join('');
    }
    attachWhatsAppHandlers();
  }
  
  // Update price display
  const priceValue = document.getElementById('priceValue');
  if (priceValue && maxPrice === 50000) {
    priceValue.textContent = '₦50,000+';
  } else if (priceValue) {
    priceValue.textContent = `₦${maxPrice.toLocaleString()}`;
  }
}

// WhatsApp handler with quantity
function attachWhatsAppHandlers() {
  document.querySelectorAll('.qty-minus').forEach(btn => {
    btn.onclick = (e) => {
      e.stopPropagation();
      const id = btn.dataset.id;
      const span = document.querySelector(`.qty-val[data-id="${id}"]`);
      if (span) {
        let val = parseInt(span.innerText);
        if (val > 1) span.innerText = val - 1;
      }
    };
  });
  
  document.querySelectorAll('.qty-plus').forEach(btn => {
    btn.onclick = (e) => {
      e.stopPropagation();
      const id = btn.dataset.id;
      const span = document.querySelector(`.qty-val[data-id="${id}"]`);
      if (span) {
        let val = parseInt(span.innerText);
        span.innerText = val + 1;
      }
    };
  });
  
  document.querySelectorAll('.buy-wa').forEach(btn => {
    btn.onclick = () => {
      const name = btn.dataset.name;
      const price = parseInt(btn.dataset.price);
      const id = btn.dataset.id;
      const qtySpan = document.querySelector(`.qty-val[data-id="${id}"]`);
      const quantity = qtySpan ? parseInt(qtySpan.innerText) : 1;
      const message = `Hello! I'm interested in buying: ${name} (₦${price.toLocaleString()}) × ${quantity} unit(s). Please let me know how to proceed.`;
      const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
      window.open(url, '_blank');
    };
  });
}

// Intersection Observer for fade-in animations
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) entry.target.classList.add('visible');
  });
}, { threshold: 0.1 });

document.querySelectorAll('.fade-in').forEach(el => observer.observe(el));

// Newsletter Form
const newsletterForm = document.getElementById('newsletterForm');
if (newsletterForm) {
  newsletterForm.addEventListener('submit', (e) => {
    e.preventDefault();
    alert('Thanks for subscribing! You\'ll receive our latest updates.');
    newsletterForm.reset();
  });
}

// Initialize page-specific functions
document.addEventListener('DOMContentLoaded', async () => {
  if (document.getElementById('featuredProducts')) {
    await loadFeaturedProducts();
  }
  
  if (document.getElementById('allProducts')) {
    await loadAllProducts();
    
    // Setup filters
    const priceFilter = document.getElementById('priceFilter');
    const categoryFilter = document.getElementById('categoryFilter');
    const sortFilter = document.getElementById('sortFilter');
    const resetBtn = document.getElementById('resetFilters');
    
    if (priceFilter) priceFilter.addEventListener('input', loadAllProducts);
    if (categoryFilter) categoryFilter.addEventListener('change', loadAllProducts);
    if (sortFilter) sortFilter.addEventListener('change', loadAllProducts);
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        if (priceFilter) priceFilter.value = 50000;
        if (categoryFilter) categoryFilter.value = 'all';
        if (sortFilter) sortFilter.value = 'default';
        loadAllProducts();
      });
    }
  }
  
  // Update cart count (simple implementation)
  const cartCount = document.getElementById('cartCount');
  if (cartCount) {
    const cart = JSON.parse(localStorage.getItem('cart') || '[]');
    cartCount.textContent = cart.reduce((sum, item) => sum + item.quantity, 0);
  }
});

// Secret admin access (Ctrl+Shift+A)
document.addEventListener('keydown', (e) => {
  if (e.ctrlKey && e.shiftKey && e.key === 'A') {
    window.location.href = 'admin/login.html';
  }
});