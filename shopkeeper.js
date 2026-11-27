// Shopkeeper Dashboard Logic

function showShopkeeperSection(sectionId) {
    document.querySelectorAll('#shopkeeperDashboard .nav-item').forEach(item => {
        item.classList.remove('active');
    });

    const clickedItem = Array.from(document.querySelectorAll('#shopkeeperDashboard .nav-item')).find(item =>
        item.getAttribute('onclick') && item.getAttribute('onclick').includes(sectionId)
    );
    if (clickedItem) {
        clickedItem.classList.add('active');
    }

    document.querySelectorAll('#shopkeeperDashboard .dashboard-content').forEach(content => {
        content.classList.remove('active');
    });

    const targetId = sectionId === 'community' ? 'shopkeeper-community' : sectionId;
    const target = document.getElementById(targetId);
    if (target) {
        target.classList.add('active');
    }
    closeSidebar();
}

// Modals
function showAddProductModal() {
    document.getElementById('addProductModal').style.display = 'block';
}

function showProductPostModal() {
    document.getElementById('productPostModal').style.display = 'block';
}

function showOfferModal() {
    document.getElementById('offerModal').style.display = 'block';
}

function showTipModal() {
    document.getElementById('tipModal').style.display = 'block';
}

// Overview Section Functions
function filterOverview(period) {
    document.querySelectorAll('#overview button[id^="filter-"]').forEach(btn => {
        btn.style.background = 'var(--bg-muted)';
        btn.style.color = 'var(--text-primary)';
    });
    document.getElementById('filter-' + period).style.background = 'var(--brand-primary)';
    document.getElementById('filter-' + period).style.color = 'white';

    const stats = {
        today: { revenue: '₹1,250', orders: '5', products: '18', rating: '4.8 / 5' },
        week: { revenue: '₹8,450', orders: '32', products: '18', rating: '4.8 / 5' },
        month: { revenue: '₹24,850', orders: '127', products: '18', rating: '4.8 / 5' }
    };

    const data = stats[period] || stats.month;
    document.getElementById('revenue-stat').textContent = data.revenue;
    document.getElementById('orders-stat').textContent = data.orders;
    document.getElementById('products-stat').textContent = data.products;
    document.getElementById('rating-stat').textContent = data.rating;
}

function viewAllProducts() {
    showShopkeeperSection('products');
}

// Product Management Functions
function filterProducts() {
    const searchTerm = document.getElementById('productSearch').value.toLowerCase();
    const categoryFilter = document.getElementById('productCategoryFilter').value;
    const stockFilter = document.getElementById('productStockFilter').value;

    const products = document.querySelectorAll('#productsGrid .product-card');

    products.forEach(product => {
        const productName = product.getAttribute('data-product-name')?.toLowerCase() || '';
        const category = product.getAttribute('data-category') || '';
        const stock = product.getAttribute('data-stock') || '';

        const matchesSearch = !searchTerm || productName.includes(searchTerm);
        const matchesCategory = categoryFilter === 'all' || category === categoryFilter;
        const matchesStock = stockFilter === 'all' || stock === stockFilter;

        product.style.display = (matchesSearch && matchesCategory && matchesStock) ? 'flex' : 'none';
    });
}

function viewProduct(productId) {
    const card = document.querySelector(`#productsGrid .product-card[data-product-id="${productId}"]`);
    const name = card ? card.getAttribute('data-product-name') : productId;
    const price = card ? card.querySelector('.product-price')?.textContent : '';
    alert(`Product: ${name}\nPrice: ${price}`);
}

function editProduct(productId) {
    const card = document.querySelector(`#productsGrid .product-card[data-product-id="${productId}"]`);
    const name = card ? card.getAttribute('data-product-name') : productId;
    alert(`Editing product: ${name}`);
}

function deleteProduct(productId) {
    if (confirm('Are you sure you want to delete this product? This action cannot be undone.')) {
        const product = document.querySelector(`#productsGrid .product-card[data-product-id="${productId}"]`);
        if (product) {
            product.style.animation = 'fadeOut 0.3s ease-out';
            setTimeout(() => {
                product.remove();
                showSuccessMessage('Product deleted successfully!');
            }, 300);
        }
    }
}

function addProduct() {
    const name = document.getElementById('newProductName').value.trim();
    const category = document.getElementById('newProductCategory').value;
    const price = Number(document.getElementById('newProductPrice').value);
    const unit = document.getElementById('newProductUnit').value;
    const stockQty = Number(document.getElementById('newProductStock').value);
    const imageFile = document.getElementById('newProductImage').files[0];

    if (!name || !category || !price || price <= 0 || !unit || Number.isNaN(stockQty) || stockQty < 0) {
        alert('Please fill in all required product fields.');
        return;
    }

    const stockStatus = stockQty <= 0 ? 'out-of-stock' : stockQty <= 20 ? 'low-stock' : 'in-stock';
    const badgeLabel = stockStatus === 'out-of-stock' ? 'OUT OF STOCK' : stockStatus === 'low-stock' ? 'LOW STOCK' : 'IN STOCK';
    const badgeClass = stockStatus === 'out-of-stock' ? 'status-badge stock-badge' : stockStatus === 'low-stock' ? 'stock-badge status-pending' : 'stock-badge status-delivered';
    const stockColor = stockStatus === 'out-of-stock' ? 'var(--status-danger)' : stockStatus === 'low-stock' ? 'var(--status-warning)' : 'var(--status-success)';
    const outBadgeStyle = stockStatus === 'out-of-stock' ? 'background: var(--status-danger-bg); color: var(--status-danger);' : '';
    const productId = 'product-' + Date.now();

    const card = document.createElement('div');
    card.className = 'product-card';
    card.setAttribute('data-product-id', productId);
    card.setAttribute('data-product-name', name);
    card.setAttribute('data-category', category);
    card.setAttribute('data-stock', stockStatus);

    card.innerHTML = `
        <div class="product-image">
            <i class="fas fa-box"></i>
            <span class="${badgeClass}" style="${outBadgeStyle}">${badgeLabel}</span>
        </div>
        <div class="product-info">
            <h4>${escapeHtml(name)}</h4>
            <div class="product-price">₹${price.toLocaleString('en-IN')}/${escapeHtml(unit)}</div>
            <div style="color: var(--text-secondary); font-size: 13px; margin: 4px 0 10px;">
                Stock: <strong style="color: ${stockColor};">${stockQty} ${escapeHtml(unit)}s</strong>
            </div>
            <div style="margin-bottom: 14px;">
                <span class="status-badge" style="background: var(--brand-soft); color: var(--brand-primary);">${escapeHtml(category)}</span>
            </div>
            <div class="product-actions">
                <button type="button" class="btn btn-info-soft btn-sm" style="flex: 1;" onclick="viewProduct('${escapeHtml(productId)}')" title="View Details">
                    <i class="fas fa-eye"></i> View
                </button>
                <button type="button" class="btn btn-warning-soft btn-sm" onclick="editProduct('${escapeHtml(productId)}')" title="Edit">
                    <i class="fas fa-edit"></i>
                </button>
                <button type="button" class="btn btn-danger-soft btn-sm" onclick="deleteProduct('${escapeHtml(productId)}')" title="Delete">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        </div>
    `;

    if (imageFile) {
        const reader = new FileReader();
        reader.onload = function (e) {
            const imgBox = card.querySelector('.product-image');
            if (imgBox) {
                imgBox.innerHTML = `<img src="${e.target.result}" alt="${escapeHtml(name)}"><span class="${badgeClass}" style="${outBadgeStyle}">${badgeLabel}</span>`;
            }
        };
        reader.readAsDataURL(imageFile);
    }

    const grid = document.getElementById('productsGrid');
    if (grid) {
        grid.insertBefore(card, grid.firstChild);
    }

    document.getElementById('addProductForm').reset();
    closeModal('addProductModal');
    showSuccessMessage('Product added successfully!');
}

// Order Management Functions
function filterOrders() {
    const searchTerm = document.getElementById('orderSearch').value.toLowerCase();
    const statusFilter = document.getElementById('orderStatusFilter').value;
    const dateFilter = document.getElementById('orderDateFilter').value;

    const rows = document.querySelectorAll('#ordersTable tbody tr');

    rows.forEach(row => {
        const orderId = row.querySelector('td:first-child')?.textContent.toLowerCase() || '';
        const customer = row.querySelector('td:nth-child(2)')?.textContent.toLowerCase() || '';
        const product = row.querySelector('td:nth-child(3)')?.textContent.toLowerCase() || '';
        const statusBadge = row.querySelector('.status-badge');
        const status = statusBadge
            ? (statusBadge.className.includes('pending')
                ? 'pending'
                : statusBadge.className.includes('shipped')
                    ? 'shipped'
                    : 'delivered')
            : '';
        const rowDate = row.getAttribute('data-date') || '';

        const matchesSearch = !searchTerm || orderId.includes(searchTerm) || customer.includes(searchTerm) || product.includes(searchTerm);
        const matchesStatus = statusFilter === 'all' || status === statusFilter;
        const matchesDate = !dateFilter || rowDate === dateFilter;

        row.style.display = (matchesSearch && matchesStatus && matchesDate) ? '' : 'none';
    });
}

function exportOrders() {
    const rows = Array.from(document.querySelectorAll('#ordersTable tbody tr'));
    const csvLines = ['Order ID,Customer,Product,Quantity,Amount,Status,Date'];
    rows.forEach(row => {
        const id = row.querySelector('td:first-child')?.textContent.trim() || '';
        const customer = row.querySelector('td:nth-child(2) p:first-child')?.textContent.trim() || '';
        const product = row.querySelector('td:nth-child(3)')?.textContent.trim() || '';
        const qty = row.querySelector('td:nth-child(4)')?.textContent.trim() || '';
        const amount = row.querySelector('td:nth-child(5)')?.textContent.trim() || '';
        const status = row.querySelector('.status-badge')?.textContent.trim() || '';
        const date = row.querySelector('td:nth-child(7)')?.textContent.trim() || '';
        csvLines.push([id, customer, product, qty, amount, status, date].map(v => `"${v.replace(/"/g, '""')}"`).join(','));
    });

    const blob = new Blob([csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'orders.csv';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
}

function shipOrder(orderId) {
    if (confirm(`Mark order ${orderId} as shipped?`)) {
        const row = Array.from(document.querySelectorAll('#ordersTable tbody tr')).find(r =>
            r.querySelector('td:first-child')?.textContent.includes(orderId)
        );
        if (row) {
            const statusBadge = row.querySelector('.status-badge');
            statusBadge.className = 'status-badge status-shipped';
            statusBadge.textContent = 'Shipped';

            const actionCell = row.querySelector('td:last-child');
            actionCell.innerHTML = `
                <div style="display: flex; gap: 6px;">
                    <button type="button" class="btn btn-info-soft btn-sm" onclick="trackOrder('${escapeHtml(orderId)}')">
                        <i class="fas fa-map-marker-alt"></i> Track
                    </button>
                    <button type="button" class="btn btn-subtle btn-sm" onclick="viewOrderDetails('${escapeHtml(orderId)}')" title="View Details">
                        <i class="fas fa-eye"></i>
                    </button>
                </div>
            `;
            showSuccessMessage(`Order ${orderId} marked as shipped!`);
        }
    }
}

function trackOrder(orderId) {
    alert(`Tracking order ${orderId}.\n\nCurrent Status: Shipped\nEstimated Delivery: 2-3 business days\nTracking Number: TRK${orderId.slice(-3)}1234`);
}

function viewOrderDetails(orderId) {
    const row = Array.from(document.querySelectorAll('#ordersTable tbody tr')).find(r =>
        r.querySelector('td:first-child')?.textContent.includes(orderId)
    );
    if (!row) return;
    const customer = row.querySelector('td:nth-child(2) p:first-child')?.textContent.trim() || '';
    const product = row.querySelector('td:nth-child(3)')?.textContent.trim() || '';
    const qty = row.querySelector('td:nth-child(4)')?.textContent.trim() || '';
    const amount = row.querySelector('td:nth-child(5)')?.textContent.trim() || '';
    const status = row.querySelector('.status-badge')?.textContent.trim() || '';
    const date = row.querySelector('td:nth-child(7)')?.textContent.trim() || '';
    alert(`Order Details for #${orderId}\n\nCustomer: ${customer}\nProduct: ${product}\nQuantity: ${qty}\nAmount: ${amount}\nStatus: ${status}\nDate: ${date}`);
}

// Shopkeeper Community Post Functions
function submitProductPost() {
    const productName = document.getElementById('productPostName').value.trim();
    const description = document.getElementById('productPostDescription').value.trim();
    const price = document.getElementById('productPostPrice').value.trim();
    const imageFile = document.getElementById('productPostImage').files[0];

    if (!productName || !description) {
        alert('Please fill in product name and description.');
        return;
    }

    const userName = currentUser.name ? currentUser.name.charAt(0).toUpperCase() + currentUser.name.slice(1) : 'Shop Owner';
    const userInitials = currentUser.name ? currentUser.name.charAt(0).toUpperCase() : 'S';

    const newPost = document.createElement('div');
    newPost.className = 'feed-post';
    newPost.style.animation = 'fadeIn 0.5s ease-out';

    let postContent = `
        <div class="post-header">
            <div class="post-avatar seller-avatar">${escapeHtml(userInitials)}</div>
            <div>
                <h4>${escapeHtml(userName)}</h4>
                <p class="post-meta">Just now • Verified Seller</p>
            </div>
        </div>
        <p><strong>Product Promotion:</strong> ${escapeHtml(productName)}</p>
        <p>${escapeHtml(description)}</p>
    `;

    if (price) {
        postContent += `<p style="color: var(--brand-primary); font-weight: 700; margin: 10px 0;">Price: ${escapeHtml(price)}</p>`;
    }

    const mediaId = 'product-media-' + Date.now();
    if (imageFile) {
        postContent += `<div class="post-media-container" data-media-id="${mediaId}" style="margin: 15px 0;"></div>`;
    }

    postContent += `
        <div class="post-actions">
            <button type="button" class="action-btn" onclick="likePost(this)">
                <i class="fas fa-thumbs-up"></i> Like (0)
            </button>
            <button type="button" class="action-btn" onclick="commentPost(this)">
                <i class="fas fa-comment"></i> Comment (0)
            </button>
            <button type="button" class="action-btn" onclick="sharePost(this)">
                <i class="fas fa-share"></i> Share
            </button>
        </div>
    `;

    newPost.innerHTML = postContent;

    if (imageFile) {
        const reader = new FileReader();
        reader.onload = function (e) {
            const mediaContainer = newPost.querySelector(`[data-media-id="${mediaId}"]`);
            if (mediaContainer) {
                mediaContainer.innerHTML = `<img src="${e.target.result}" alt="Product image" style="width: 100%; max-height: 400px; object-fit: cover; border-radius: 12px;">`;
            }
        };
        reader.readAsDataURL(imageFile);
    }

    const shopkeeperFeed = document.getElementById('shopkeeperFeed');
    if (shopkeeperFeed) {
        shopkeeperFeed.insertBefore(newPost, shopkeeperFeed.firstChild);
    }

    document.getElementById('productPostName').value = '';
    document.getElementById('productPostDescription').value = '';
    document.getElementById('productPostPrice').value = '';
    document.getElementById('productPostImage').value = '';

    closeModal('productPostModal');
    showSuccessMessage('Product post shared successfully!');
}

function submitOfferPost() {
    const offerTitle = document.getElementById('offerTitle').value.trim();
    const description = document.getElementById('offerDescription').value.trim();
    const offerCode = document.getElementById('offerCode').value.trim();
    const validTill = document.getElementById('offerValidTill').value;
    const message = document.getElementById('offerMessage').value.trim();

    if (!offerTitle || !description) {
        alert('Please fill in offer title and description.');
        return;
    }

    const userName = currentUser.name ? currentUser.name.charAt(0).toUpperCase() + currentUser.name.slice(1) : 'Shop Owner';
    const userInitials = currentUser.name ? currentUser.name.charAt(0).toUpperCase() : 'S';

    const newPost = document.createElement('div');
    newPost.className = 'feed-post';
    newPost.style.animation = 'fadeIn 0.5s ease-out';

    let postContent = `
        <div class="post-header">
            <div class="post-avatar seller-avatar">${escapeHtml(userInitials)}</div>
            <div>
                <h4>${escapeHtml(userName)}</h4>
                <p class="post-meta">Just now • Verified Seller</p>
            </div>
        </div>
        <p><strong>Special Offer:</strong> ${escapeHtml(offerTitle)}</p>
        <p>${escapeHtml(description)}</p>
    `;

    if (offerCode || validTill || message) {
        postContent += `<div class="offer-highlight-box">`;
        if (offerCode) {
            postContent += `<p style="margin: 0; font-weight: 700; color: var(--accent-amber);">Offer Code: ${escapeHtml(offerCode)}</p>`;
        }
        if (validTill) {
            const date = new Date(validTill);
            postContent += `<p style="margin: ${offerCode ? '4px' : '0'} 0 0 0; color: var(--text-secondary);">Valid till: ${escapeHtml(date.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }))}</p>`;
        }
        if (message) {
            postContent += `<p style="margin: 4px 0 0 0; color: var(--text-secondary);">${escapeHtml(message)}</p>`;
        }
        postContent += `</div>`;
    }

    postContent += `
        <div class="post-actions">
            <button type="button" class="action-btn" onclick="likePost(this)">
                <i class="fas fa-thumbs-up"></i> Like (0)
            </button>
            <button type="button" class="action-btn" onclick="commentPost(this)">
                <i class="fas fa-comment"></i> Comment (0)
            </button>
            <button type="button" class="action-btn" onclick="sharePost(this)">
                <i class="fas fa-share"></i> Share
            </button>
        </div>
    `;

    newPost.innerHTML = postContent;

    const shopkeeperFeed = document.getElementById('shopkeeperFeed');
    if (shopkeeperFeed) {
        shopkeeperFeed.insertBefore(newPost, shopkeeperFeed.firstChild);
    }

    document.getElementById('offerTitle').value = '';
    document.getElementById('offerDescription').value = '';
    document.getElementById('offerCode').value = '';
    document.getElementById('offerValidTill').value = '';
    document.getElementById('offerMessage').value = '';

    closeModal('offerModal');
    showSuccessMessage('Offer created and shared successfully!');
}

function submitTipPost() {
    const tipTitle = document.getElementById('tipTitle').value.trim();
    const tipContent = document.getElementById('tipContent').value.trim();
    const category = document.getElementById('tipCategory').value;

    if (!tipTitle || !tipContent) {
        alert('Please fill in tip title and content.');
        return;
    }

    const userName = currentUser.name ? currentUser.name.charAt(0).toUpperCase() + currentUser.name.slice(1) : 'Shop Owner';
    const userInitials = currentUser.name ? currentUser.name.charAt(0).toUpperCase() : 'S';

    const categoryLabels = {
        general: 'General Farming',
        crops: 'Crop Management',
        pest: 'Pest Control',
        irrigation: 'Irrigation',
        fertilizer: 'Fertilizer Usage',
        harvest: 'Harvesting'
    };

    const newPost = document.createElement('div');
    newPost.className = 'feed-post';
    newPost.style.animation = 'fadeIn 0.5s ease-out';

    newPost.innerHTML = `
        <div class="post-header">
            <div class="post-avatar">${escapeHtml(userInitials)}</div>
            <div>
                <h4>${escapeHtml(userName)}</h4>
                <p class="post-meta">Just now • Verified Seller</p>
            </div>
        </div>
        <p><strong>Farming Tip (${escapeHtml(categoryLabels[category] || 'General Farming')}):</strong> ${escapeHtml(tipTitle)}</p>
        <p>${escapeHtml(tipContent)}</p>
        <div class="post-actions">
            <button type="button" class="action-btn" onclick="likePost(this)">
                <i class="fas fa-thumbs-up"></i> Like (0)
            </button>
            <button type="button" class="action-btn" onclick="commentPost(this)">
                <i class="fas fa-comment"></i> Comment (0)
            </button>
            <button type="button" class="action-btn" onclick="sharePost(this)">
                <i class="fas fa-share"></i> Share
            </button>
        </div>
    `;

    const shopkeeperFeed = document.getElementById('shopkeeperFeed');
    if (shopkeeperFeed) {
        shopkeeperFeed.insertBefore(newPost, shopkeeperFeed.firstChild);
    }

    document.getElementById('tipTitle').value = '';
    document.getElementById('tipContent').value = '';
    document.getElementById('tipCategory').value = 'general';

    closeModal('tipModal');
    showSuccessMessage('Farming tip shared successfully!');
}

// Initialize Shopkeeper page
document.addEventListener('DOMContentLoaded', function () {
    if (!currentUser.type || currentUser.type !== 'shopkeeper') {
        currentUser = { type: 'shopkeeper', name: 'Shopkeeper', email: currentUser.email || '' };
    }
    updateHeader();

    const fab = document.getElementById('fab');
    if (fab) {
        fab.onclick = function () {
            const productsSection = document.getElementById('products');
            if (productsSection && productsSection.classList.contains('active')) {
                showAddProductModal();
            } else {
                showProductPostModal();
            }
        };
    }
});

