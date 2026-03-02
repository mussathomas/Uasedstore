document.addEventListener('DOMContentLoaded', () => {
  const uploadForm = document.getElementById('uploadForm');
  const productListContainer = document.getElementById('productListContainer');
  const searchForm = document.getElementById('searchForm');
  const productList = document.getElementById('productList');

  // Fetch and display all products on dashboard
  if (productListContainer) {
    fetchAllProducts();
  }

  // Handle product upload
  if (uploadForm) {
    uploadForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const formData = new FormData();
      formData.append('name', e.target.name.value);
      formData.append('description', e.target.description.value);
      formData.append('price', e.target.price.value);
      formData.append('location', e.target.location.value);
      formData.append('contact', e.target.contact.value);
      formData.append('category', e.target.category.value || '');
      formData.append('image', e.target.image.files[0]);

      try {
        const res = await fetchWithAuth(`${BASE_URL}/api/products/upload`, {
          method: 'POST',
          body: formData,
        });
        
        if (res.ok) {
          alert('Product uploaded successfully!');
          uploadForm.reset();
          // Refresh product list
          if (productListContainer) {
            fetchAllProducts();
          }
        } else {
          const error = await res.json();
          alert('Upload failed: ' + (error.message || 'Unknown error'));
        }
      } catch (err) {
        console.error('Upload error:', err);
        alert('Upload failed: ' + err.message);
      }
    });
  }

  // Handle search (if on search page)
  if (searchForm) {
    searchForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const params = new URLSearchParams({
        priceMin: e.target.priceMin?.value || '',
        priceMax: e.target.priceMax?.value || '',
        location: e.target.location?.value || '',
        category: e.target.category?.value || '',
      });
      
      try {
        const res = await fetchWithAuth(`${BASE_URL}/api/products/search?${params}`, {
          method: 'GET',
        });
        const products = await res.json();
        displayProducts(products, productList);
      } catch (err) {
        console.error('Search error:', err);
        alert('Search failed: ' + err.message);
      }
    });
  }

  // Handle product details page
  const urlParams = new URLSearchParams(window.location.search);
  const productId = urlParams.get('id');
  if (productId && document.getElementById('details')) {
    fetchProductDetails(productId);
  }
});

// Fetch all products
async function fetchAllProducts() {
  try {
    const res = await fetchWithAuth(`${BASE_URL}/api/products/search`, {
      method: 'GET',
    });
    
    if (!res.ok) throw new Error('Failed to fetch products');
    
    const products = await res.json();
    const container = document.getElementById('productListContainer');
    
    if (products.length === 0) {
      container.innerHTML = '<div class="empty-state"><p>No products available yet. Be the first to upload!</p></div>';
    } else {
      displayProducts(products, container);
    }
  } catch (err) {
    console.error('Fetch error:', err);
    const container = document.getElementById('productListContainer');
    if (container) {
      container.innerHTML = '<div class="empty-state"><p>Error loading products. Please try again.</p></div>';
    }
  }
}

// Format date helper
function formatDate(dateString) {
  const date = new Date(dateString);
  return date.toLocaleString('en-TZ', { 
    year: 'numeric', 
    month: 'short', 
    day: 'numeric', 
    hour: '2-digit', 
    minute: '2-digit' 
  });
}

// Derive timestamp from MongoDB ObjectId if createdAt missing
function dateFromObjectId(id) {
  if (!id) return null;
  // first 8 characters represent seconds since epoch in hex
  const timestamp = parseInt(id.substring(0, 8), 16) * 1000;
  return new Date(timestamp);
}

// Display products in grid
function displayProducts(products, container) {
  if (!container) return;
  console.log('displayProducts received', products);
  products.forEach(p => { if (!p.createdAt) console.warn('product missing createdAt', p); });
  
  container.innerHTML = '<div class="product-list">' + 
    products.map(p => {
      const dateValue = p.createdAt || dateFromObjectId(p._id);
      return `
      <div class="product-card">
        <img src="${BASE_URL}${p.image}" alt="${p.name}" class="product-image" onerror="this.src='data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22280%22 height=%22200%22%3E%3Crect fill=%22%23ecf0f1%22 width=%22280%22 height=%22200%22/%3E%3C/svg%3E'">
        <div class="product-info">
          <h3>${escapeHtml(p.name)}</h3>
          <div class="product-price">Tsh ${parseFloat(p.price).toLocaleString('en-TZ', {maximumFractionDigits: 0})}</div>
          <div class="product-description">${escapeHtml(p.description)}</div>
          <div class="product-meta">
            <div>📍 ${escapeHtml(p.location)}</div>
            <div>📞 ${escapeHtml(p.contact)}</div>
            ${p.category ? `<div>🏷️ ${escapeHtml(p.category)}</div>` : ''}
            ${p.seller ? `<div>👤 ${escapeHtml(p.seller.username)}</div>` : ''}
            ${dateValue ? `<div>📅 Posted: ${formatDate(dateValue)}</div>` : ''}
          </div>
          <button onclick="window.location.href='product-details.html?id=${p._id}'">View Details</button>
        </div>
      </div>
    `;
    }).join('') + 
    '</div>';
}

// Fetch single product details
async function fetchProductDetails(productId) {
  try {
    const res = await fetchWithAuth(`${BASE_URL}/api/products/${productId}`, {
      method: 'GET',
    });
    
    if (!res.ok) throw new Error('Product not found');
    
    const p = await res.json();
    const detailsContainer = document.getElementById('details');
    
    if (detailsContainer) {
      detailsContainer.innerHTML = `
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 30px;">
          <div>
            <img src="${BASE_URL}${p.image}" alt="${p.name}" style="width: 100%; border-radius: 8px;">
          </div>
          <div>
            <h2>${escapeHtml(p.name)}</h2>
            <div class="product-price" style="font-size: 28px;">Tsh ${parseFloat(p.price).toLocaleString('en-TZ', {maximumFractionDigits: 0})}</div>
            <div style="margin: 20px 0;">
              <h3>Description</h3>
              <p>${escapeHtml(p.description)}</p>
            </div>
            <div style="margin: 20px 0;">
              <div><strong>📍 Location:</strong> ${escapeHtml(p.location)}</div>
              <div><strong>📞 Contact:</strong> ${escapeHtml(p.contact)}</div>
              ${p.category ? `<div><strong>🏷️ Category:</strong> ${escapeHtml(p.category)}</div>` : ''}
              ${p.seller ? `<div><strong>👤 Seller:</strong> ${escapeHtml(p.seller.username)} (${escapeHtml(p.seller.email)})</div>` : ''}
              ${formatDate(p.createdAt || dateFromObjectId(p._id)) ? `<div><strong>📅 Posted:</strong> ${formatDate(p.createdAt || dateFromObjectId(p._id))}</div>` : ''}
            </div>
            <button onclick="alert('Contact seller at: ${p.contact}')">Contact Seller</button>
            <button onclick="window.location.href='dashboard.html'" style="background-color: #95a5a6;">Back to Dashboard</button>
          </div>
        </div>
      `;
    }
  } catch (err) {
    console.error('Details fetch error:', err);
    const detailsContainer = document.getElementById('details');
    if (detailsContainer) {
      detailsContainer.innerHTML = '<div class="empty-state"><p>Product not found or error loading details.</p><button onclick="window.location.href=\'dashboard.html\'">Back to Dashboard</button></div>';
    }
  }
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
  const map = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  };
  return text.replace(/[&<>"']/g, m => map[m]);
}