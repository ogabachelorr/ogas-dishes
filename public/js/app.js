/**
 * Oga's Dishes - Modern Nigerian Cuisine Experience
 * Frontend Application Core Script
 */

document.addEventListener('DOMContentLoaded', () => {
  // Global States
  let menuData = [];
  let cart = JSON.parse(localStorage.getItem('ogas_cart')) || [];
  let currentGalleryIndex = 0;
  let currentCurrency = { code: 'NGN', symbol: '₦', rate: 1.0, flag: '🇳🇬' };
  const galleryImages = [
    { src: '/images/hero_delicacy.png', caption: 'Royal Jollof Platter with Plantains and Grilled Chicken' },
    { src: '/images/suya_grill.png', caption: 'Signature Chargrilled Beef Suya seasoned with Yaji' },
    { src: '/images/egusi_pounded_yam.png', caption: 'Traditional Egusi Soup served with smooth Pounded Yam' },
    { src: '/images/puff_puff_bowl.png', caption: 'Golden Sweet Fried Puff Puff dusted with Sugar' },
    { src: '/images/jollof_feast.png', caption: 'Chef Recommended Gourmet Jollof Presentation' },
    { src: '/images/suya_grill.png', caption: 'Spicy Chargrilled Suya Platters' }
  ];

  // DOM Elements
  const mainHeader = document.getElementById('main-header');
  const mobileMenuToggle = document.getElementById('mobile-menu-toggle');
  const navMenu = document.getElementById('nav-menu');
  const navLinks = document.querySelectorAll('.nav-link');
  
  // Cart Drawer Elements
  const cartToggleBtn = document.getElementById('cart-toggle-btn');
  const cartDrawer = document.getElementById('cart-drawer');
  const cartDrawerOverlay = document.getElementById('cart-drawer-overlay');
  const cartCloseBtn = document.getElementById('cart-close-btn');
  const cartItemsList = document.getElementById('cart-items-list');
  const cartCount = document.getElementById('cart-count');
  const cartSubtotal = document.getElementById('cart-subtotal');
  const cartTotal = document.getElementById('cart-total');
  const cartCheckoutBtn = document.getElementById('cart-checkout-btn');

  // Checkout Modal Elements
  const checkoutModal = document.getElementById('checkout-modal');
  const closeCheckoutBtn = document.getElementById('close-checkout-btn');
  const checkoutForm = document.getElementById('checkout-form');
  const checkoutOverlay = document.getElementById('checkout-overlay');
  const orderTypeRadios = document.getElementsByName('order-type');
  const deliveryAddressGroup = document.getElementById('delivery-address-group');
  const orderAddressInput = document.getElementById('order-address');

  // Booking Form & Ticket Modal Elements
  const bookingForm = document.getElementById('booking-form');
  const ticketModal = document.getElementById('ticket-modal');
  const ticketOverlay = document.getElementById('ticket-overlay');
  const closeTicketBtn = document.getElementById('close-ticket-btn');
  const printTicketBtn = document.getElementById('print-ticket-btn');
  
  const ticketGuestName = document.getElementById('ticket-guest-name');
  const ticketBookingCode = document.getElementById('ticket-booking-code');
  const ticketDate = document.getElementById('ticket-date');
  const ticketTime = document.getElementById('ticket-time');
  const ticketGuestsCount = document.getElementById('ticket-guests-count');
  const ticketPhone = document.getElementById('ticket-phone');
  const ticketQrImage = document.getElementById('ticket-qr-image');
  
  const debugEmailSection = document.getElementById('debug-email-section');
  const debugEmailLink = document.getElementById('debug-email-link');

  // Manage Bookings Dashboard Elements
  const manageBookingBtn = document.getElementById('manage-booking-btn');
  const manageBookingModal = document.getElementById('manage-booking-modal');
  const manageBookingOverlay = document.getElementById('manage-booking-overlay');
  const closeManageBtn = document.getElementById('close-manage-btn');
  const lookupStep = document.getElementById('booking-lookup-step');
  const editStep = document.getElementById('booking-edit-step');
  const lookupCodeInput = document.getElementById('lookup-code-input');
  const lookupSubmitBtn = document.getElementById('lookup-submit-btn');
  const lookupError = document.getElementById('lookup-error');
  
  const editBookingForm = document.getElementById('edit-booking-form');
  const editStatusBadge = document.getElementById('edit-status-badge');
  const editCodeText = document.getElementById('edit-code-text');
  const editName = document.getElementById('edit-name');
  const editPhone = document.getElementById('edit-phone');
  const editGuests = document.getElementById('edit-guests');
  const editDate = document.getElementById('edit-date');
  const editTime = document.getElementById('edit-time');
  const editNotes = document.getElementById('edit-notes');
  const cancelBookingBtn = document.getElementById('cancel-booking-btn');

  // Review Elements
  const addReviewTriggerBtn = document.getElementById('add-review-trigger-btn');
  const reviewModal = document.getElementById('review-modal');
  const reviewOverlay = document.getElementById('review-overlay');
  const closeReviewBtn = document.getElementById('close-review-btn');
  const reviewSubmitForm = document.getElementById('review-submit-form');
  const reviewsCarousel = document.getElementById('reviews-carousel');

  // Lightbox Elements
  const lightboxModal = document.getElementById('lightbox-modal');
  const lightboxOverlay = document.getElementById('lightbox-overlay');
  const closeLightboxBtn = document.getElementById('close-lightbox-btn');
  const lightboxPrevBtn = document.getElementById('lightbox-prev-btn');
  const lightboxNextBtn = document.getElementById('lightbox-next-btn');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const galleryItems = document.querySelectorAll('.gallery-item');

  // Menu Elements
  const menuGrid = document.getElementById('menu-grid');
  const menuTabBtns = document.querySelectorAll('.menu-tab-btn');

  // Currency Selector Elements
  const currencySelectBtn = document.getElementById('currency-select-btn');
  const currencyDropdown = document.getElementById('currency-dropdown');
  const detectedFlag = document.getElementById('detected-flag');
  const detectedCurrency = document.getElementById('detected-currency');
  const currencyOptionBtns = document.querySelectorAll('.currency-option-btn');

  // Order Tracking Modal Elements
  const orderTrackerStep = document.getElementById('order-tracker-step');
  const trackOrderStatusBadge = document.getElementById('track-order-status-badge');
  const trackOrderCodeText = document.getElementById('track-order-code-text');
  const trackOrderName = document.getElementById('track-order-name');
  const trackOrderType = document.getElementById('track-order-type');
  const trackOrderAddressRow = document.getElementById('track-order-address-row');
  const trackOrderAddress = document.getElementById('track-order-address');
  const trackOrderTotal = document.getElementById('track-order-total');
  const trackRiderBox = document.getElementById('track-rider-box');
  const trackRiderName = document.getElementById('track-rider-name');
  const trackRiderPhone = document.getElementById('track-rider-phone');
  const trackRiderVehicle = document.getElementById('track-rider-vehicle');
  const trackRiderPendingBox = document.getElementById('track-rider-pending-box');
  const closeTrackerBtn = document.getElementById('close-tracker-btn');

  // Admin Riders Elements
  const adminRidersTbody = document.getElementById('admin-riders-tbody');
  const adminAddRiderForm = document.getElementById('admin-add-rider-form');

  // Toast System Helper
  function showToast(message, type = 'success') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    let icon = '<i class="fa-solid fa-circle-check" style="color: #10b981;"></i>';
    if (type === 'error') {
      icon = '<i class="fa-solid fa-circle-exclamation" style="color: #ef4444;"></i>';
    } else if (type === 'info') {
      icon = '<i class="fa-solid fa-circle-info" style="color: #3b82f6;"></i>';
    }

    toast.innerHTML = `
      ${icon}
      <span>${message}</span>
      <i class="fa-solid fa-xmark toast-close"></i>
    `;
    
    container.appendChild(toast);
    
    // Close button
    toast.querySelector('.toast-close').addEventListener('click', () => {
      toast.remove();
    });
    
    // Auto dismiss after 5 seconds
    setTimeout(() => {
      toast.style.animation = 'slideIn 0.3s reverse forwards';
      setTimeout(() => {
        toast.remove();
      }, 300);
    }, 5000);
  }

  // Price Formatter Helper
  function formatPrice(priceInNaira) {
    const converted = priceInNaira * currentCurrency.rate;
    if (currentCurrency.code === 'NGN' || currentCurrency.code === 'KES') {
      return `${currentCurrency.symbol}${Math.round(converted).toLocaleString()}`;
    } else {
      return `${currentCurrency.symbol}${converted.toFixed(2)}`;
    }
  }

  // Header Scroll State
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      mainHeader.classList.add('scrolled');
    } else {
      mainHeader.classList.remove('scrolled');
    }
    
    // Simple Scrollspy
    let currentSection = '';
    const sections = document.querySelectorAll('section, header');
    sections.forEach(section => {
      const sectionTop = section.offsetTop;
      if (window.scrollY >= sectionTop - 120) {
        currentSection = section.getAttribute('id');
      }
    });

    navLinks.forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href') === `#${currentSection}` || (currentSection === 'hero' && link.getAttribute('href') === '#')) {
        link.classList.add('active');
      }
    });
  });

  // Mobile Navigation Menu Toggle
  mobileMenuToggle.addEventListener('click', () => {
    navMenu.classList.toggle('active');
    const icon = mobileMenuToggle.querySelector('i');
    if (navMenu.classList.contains('active')) {
      icon.className = 'fa-solid fa-xmark';
    } else {
      icon.className = 'fa-solid fa-bars';
    }
  });

  // Close Mobile Menu on Link Click
  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      navMenu.classList.remove('active');
      mobileMenuToggle.querySelector('i').className = 'fa-solid fa-bars';
    });
  });

  // Modal Open/Close Utility
  function openModal(modalElement) {
    modalElement.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function closeModal(modalElement) {
    modalElement.classList.remove('active');
    document.body.style.overflow = '';
  }

  // Cart Drawer Control
  cartToggleBtn.addEventListener('click', () => {
    cartDrawer.classList.add('active');
    document.body.style.overflow = 'hidden';
  });
  
  const closeCartDrawer = () => {
    cartDrawer.classList.remove('active');
    document.body.style.overflow = '';
  };
  
  cartCloseBtn.addEventListener('click', closeCartDrawer);
  cartDrawerOverlay.addEventListener('click', closeCartDrawer);

  // checkout modal bindings
  cartCheckoutBtn.addEventListener('click', () => {
    closeCartDrawer();
    openModal(checkoutModal);
  });
  
  closeCheckoutBtn.addEventListener('click', () => closeModal(checkoutModal));
  checkoutOverlay.addEventListener('click', () => closeModal(checkoutModal));

  // Toggle delivery address field dynamically
  orderTypeRadios.forEach(radio => {
    radio.addEventListener('change', (e) => {
      if (e.target.value === 'delivery') {
        deliveryAddressGroup.classList.remove('hidden');
        orderAddressInput.setAttribute('required', 'true');
      } else {
        deliveryAddressGroup.classList.add('hidden');
        orderAddressInput.removeAttribute('required');
      }
    });
  });

  // Manage Bookings Dashboard Trigger
  manageBookingBtn.addEventListener('click', () => {
    // Reset to lookup view
    lookupStep.classList.remove('hidden');
    editStep.classList.add('hidden');
    lookupCodeInput.value = '';
    lookupError.classList.add('hidden');
    openModal(manageBookingModal);
  });

  closeManageBtn.addEventListener('click', () => closeModal(manageBookingModal));
  manageBookingOverlay.addEventListener('click', () => closeModal(manageBookingModal));

  // Review Modal Bindings
  addReviewTriggerBtn.addEventListener('click', () => openModal(reviewModal));
  closeReviewBtn.addEventListener('click', () => closeModal(reviewModal));
  reviewOverlay.addEventListener('click', () => closeModal(reviewModal));

  // Ticket Modal Bindings
  closeTicketBtn.addEventListener('click', () => closeModal(ticketModal));
  ticketOverlay.addEventListener('click', () => closeModal(ticketModal));
  
  printTicketBtn.addEventListener('click', () => {
    window.print();
  });

  // Check query parameters on load for direct booking ticket lookups (e.g. ?booking=OGA-123456)
  const urlParams = new URLSearchParams(window.location.search);
  const bookingCodeParam = urlParams.get('booking');
  if (bookingCodeParam) {
    fetchReservationDetails(bookingCodeParam);
    // clear query string from url bar cleanly
    window.history.replaceState({}, document.title, window.location.pathname);
  }

  // DYNAMIC DATA FETCHING & RENDERING

  // 1. Fetch and Render Menu
  async function fetchMenu() {
    try {
      const response = await fetch('/api/menu');
      if (!response.ok) throw new Error('Failed to fetch menu list.');
      menuData = await response.ok ? await response.json() : [];
      renderMenuGrid('all');
    } catch (err) {
      console.error(err);
      menuGrid.innerHTML = `
        <div class="menu-loader" style="color: #ef4444;">
          <i class="fa-solid fa-triangle-exclamation"></i> Failed to load menu. Please refresh the page.
        </div>
      `;
    }
  }

  function renderMenuGrid(categoryFilter) {
    if (!menuGrid) return;
    menuGrid.innerHTML = '';
    
    const filteredMenu = categoryFilter === 'all' 
      ? menuData 
      : menuData.filter(item => item.category === categoryFilter);

    if (filteredMenu.length === 0) {
      menuGrid.innerHTML = `<p class="menu-loader">No items available in this category.</p>`;
      return;
    }

    filteredMenu.forEach(item => {
      const card = document.createElement('article');
      card.className = 'menu-card';
      
      const priceFormatted = formatPrice(item.price);
      const availabilityBadge = item.available 
        ? `<span class="menu-card-badge">Available</span>`
        : `<span class="menu-card-badge out-of-stock">Sold Out</span>`;
      
      // Build spice rating chilies
      let spiceHtml = '';
      if (item.spicyLevel > 0) {
        spiceHtml = `<div class="spicy-badge-wrap" title="Spicy Level: ${item.spicyLevel}">`;
        for (let i = 0; i < item.spicyLevel; i++) {
          spiceHtml += '<i class="fa-solid fa-pepper-hot"></i>';
        }
        spiceHtml += '</div>';
      }

      card.innerHTML = `
        <div class="menu-card-image">
          <img src="${item.image}" alt="${item.name}" loading="lazy">
          ${availabilityBadge}
          ${spiceHtml}
        </div>
        <div class="menu-card-body">
          <h3>${item.name}</h3>
          <p>${item.description}</p>
          <div class="menu-card-footer">
            <span class="price">${priceFormatted}</span>
            <button class="btn-card-order" data-id="${item.id}" ${!item.available ? 'disabled' : ''}>
              ${item.available ? 'Add to Order' : 'Sold Out'}
            </button>
          </div>
        </div>
      `;
      
      menuGrid.appendChild(card);
    });

    // Rebind add to cart events
    document.querySelectorAll('.btn-card-order').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = e.target.getAttribute('data-id');
        const item = menuData.find(m => m.id === id);
        if (item) {
          addToCart(item);
        }
      });
    });
  }

  // Featured Cart Quick Actions Bindings (static items hardcoded in HTML)
  document.querySelectorAll('.btn-add-cart-direct').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const id = e.target.getAttribute('data-id');
      // Look up in menuData if fetched, else hardcode fallback
      let item = menuData.find(m => m.id === id);
      if (!item) {
        // Fallback placeholder structure
        const name = e.target.closest('.featured-card-body').querySelector('h3').textContent;
        const priceText = e.target.closest('.featured-card-footer').querySelector('.price').textContent;
        const price = parseInt(priceText.replace(/[^\d]/g, ''));
        const image = e.target.closest('.featured-card').querySelector('img').getAttribute('src');
        item = { id, name, price, image, available: true };
      }
      addToCart(item);
    });
  });

  // Hero Quick Order Button Click -> Scrolls to Menu
  const heroOrderBtn = document.getElementById('hero-order-btn');
  if (heroOrderBtn) {
    heroOrderBtn.addEventListener('click', () => {
      document.getElementById('menu').scrollIntoView({ behavior: 'smooth' });
    });
  }

  // Menu Category Tab Clicks
  menuTabBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      menuTabBtns.forEach(b => b.classList.remove('active'));
      e.target.classList.add('active');
      const category = e.target.getAttribute('data-category');
      renderMenuGrid(category);
    });
  });

  // 2. Fetch and Render Reviews
  async function fetchReviews() {
    try {
      const response = await fetch('/api/reviews');
      if (!response.ok) throw new Error('Reviews load failure.');
      const reviews = await response.json();
      renderReviews(reviews);
    } catch (err) {
      console.error(err);
      reviewsCarousel.innerHTML = `<div class="review-card-loader" style="color: #ef4444;">Failed to load reviews.</div>`;
    }
  }

  function renderReviews(reviews) {
    if (!reviewsCarousel) return;
    reviewsCarousel.innerHTML = '';

    if (reviews.length === 0) {
      reviewsCarousel.innerHTML = `<div class="review-card-loader">No reviews yet. Be the first to write one!</div>`;
      return;
    }

    reviews.forEach(review => {
      const card = document.createElement('div');
      card.className = 'review-card';
      
      // Star html
      let starsHtml = '';
      for (let i = 1; i <= 5; i++) {
        if (i <= review.rating) {
          starsHtml += '<i class="fa-solid fa-star"></i>';
        } else {
          starsHtml += '<i class="fa-regular fa-star"></i>';
        }
      }

      card.innerHTML = `
        <div class="review-card-header">
          <div>
            <h4>${review.name}</h4>
            <span class="review-dish">${review.dish}</span>
          </div>
          <div class="review-stars">${starsHtml}</div>
        </div>
        <p class="review-comment">"${review.comment}"</p>
      `;
      
      reviewsCarousel.appendChild(card);
    });
  }

  // 3. Fetch and Render Blog Posts
  async function fetchBlog() {
    const blogGrid = document.getElementById('blog-grid');
    if (!blogGrid) return;
    try {
      const response = await fetch('/api/blog');
      if (!response.ok) throw new Error('Blog load failure.');
      const blogPosts = await response.json();
      
      blogGrid.innerHTML = '';
      blogPosts.forEach(post => {
        const article = document.createElement('article');
        article.className = 'blog-card';
        article.innerHTML = `
          <div class="blog-card-image">
            <img src="${post.image}" alt="${post.title}" loading="lazy">
          </div>
          <div class="blog-card-body">
            <div class="blog-meta">
              <span><i class="fa-regular fa-calendar"></i> ${post.date}</span>
              <span><i class="fa-regular fa-clock"></i> ${post.readTime}</span>
            </div>
            <h3>${post.title}</h3>
            <p>${post.excerpt}</p>
            <a href="#" class="blog-read-more">Read Full Story <i class="fa-solid fa-arrow-right"></i></a>
          </div>
        `;
        
        // Modal / Alert mock for read full story
        article.querySelector('.blog-read-more').addEventListener('click', (e) => {
          e.preventDefault();
          alert(`CULINARY STORY:\n\n${post.title}\nBy ${post.author} on ${post.date}\n\n${post.content}`);
        });

        blogGrid.appendChild(article);
      });
    } catch (err) {
      console.error(err);
      blogGrid.innerHTML = `<div class="menu-loader" style="color: #ef4444;">Failed to load blog culture posts.</div>`;
    }
  }

  // CART STATE MANAGEMENT

  function addToCart(item) {
    const existing = cart.find(i => i.id === item.id);
    if (existing) {
      existing.quantity += 1;
    } else {
      cart.push({
        id: item.id,
        name: item.name,
        price: item.price,
        image: item.image,
        quantity: 1
      });
    }
    
    saveAndRenderCart();
    showToast(`Added ${item.name} to basket.`);
    
    // Auto slide open cart to show progress
    cartDrawer.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function updateQuantity(itemId, change) {
    const item = cart.find(i => i.id === itemId);
    if (!item) return;

    item.quantity += change;
    if (item.quantity <= 0) {
      cart = cart.filter(i => i.id !== itemId);
    }
    saveAndRenderCart();
  }

  function removeFromCart(itemId) {
    const item = cart.find(i => i.id === itemId);
    cart = cart.filter(i => i.id !== itemId);
    saveAndRenderCart();
    if (item) {
      showToast(`Removed ${item.name} from basket.`);
    }
  }

  function saveAndRenderCart() {
    localStorage.setItem('ogas_cart', JSON.stringify(cart));
    renderCart();
  }

  function renderCart() {
    if (!cartItemsList) return;
    
    cartItemsList.innerHTML = '';
    
    if (cart.length === 0) {
      cartItemsList.innerHTML = `
        <div class="empty-cart-message">
          <i class="fa-solid fa-utensils"></i>
          <p>Your basket is empty. Browse the menu to add delicious delicacies.</p>
        </div>
      `;
      cartCount.textContent = '0';
      cartSubtotal.textContent = '₦0';
      cartTotal.textContent = '₦0';
      cartCheckoutBtn.setAttribute('disabled', 'true');
      return;
    }

    let totalQuantity = 0;
    let subtotalVal = 0;

    cart.forEach(item => {
      totalQuantity += item.quantity;
      subtotalVal += item.price * item.quantity;

      const cartItemDiv = document.createElement('div');
      cartItemDiv.className = 'cart-item';
      
      const itemSubtotal = item.price * item.quantity;

      cartItemDiv.innerHTML = `
        <div class="cart-item-img">
          <img src="${item.image}" alt="${item.name}">
        </div>
        <div class="cart-item-details">
          <h4>${item.name}</h4>
          <span class="cart-item-price">${formatPrice(itemSubtotal)}</span>
        </div>
        <div class="cart-item-quantity-controls">
          <button class="qty-btn minus" data-id="${item.id}"><i class="fa-solid fa-minus"></i></button>
          <span class="qty-val">${item.quantity}</span>
          <button class="qty-btn plus" data-id="${item.id}"><i class="fa-solid fa-plus"></i></button>
        </div>
        <button class="cart-item-remove-btn" data-id="${item.id}" aria-label="Remove item"><i class="fa-regular fa-trash-can"></i></button>
      `;

      cartItemsList.appendChild(cartItemDiv);
    });

    const serviceFee = 500;
    const finalTotalVal = subtotalVal + serviceFee;

    cartCount.textContent = totalQuantity;
    cartSubtotal.textContent = formatPrice(subtotalVal);
    cartTotal.textContent = formatPrice(finalTotalVal);
    cartCheckoutBtn.removeAttribute('disabled');

    // Bind quantity click listeners
    document.querySelectorAll('.qty-btn.minus').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = e.currentTarget.getAttribute('data-id');
        updateQuantity(id, -1);
      });
    });

    document.querySelectorAll('.qty-btn.plus').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = e.currentTarget.getAttribute('data-id');
        updateQuantity(id, 1);
      });
    });

    document.querySelectorAll('.cart-item-remove-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = e.currentTarget.getAttribute('data-id');
        removeFromCart(id);
      });
    });
  }

  // ORDER SUBMISSION HANDLER (ONLINE CHECKOUT)
  if (checkoutForm) {
    checkoutForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      const submitBtn = checkoutForm.querySelector('button[type="submit"]');
      const originalBtnText = submitBtn.textContent;
      submitBtn.setAttribute('disabled', 'true');
      submitBtn.textContent = 'Submitting order...';

      const name = document.getElementById('order-name').value;
      const email = document.getElementById('order-email').value;
      const phone = document.getElementById('order-phone').value;
      const type = document.querySelector('input[name="order-type"]:checked').value;
      const address = orderAddressInput.value;

      const subtotalVal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
      const total = subtotalVal + 500;

      try {
        const response = await fetch('/api/orders', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name,
            email,
            phone,
            type,
            address,
            items: cart,
            total
          })
        });

        const data = await response.json();
        
        if (!response.ok) {
          throw new Error(data.error || 'Failed to submit order.');
        }

        // Success
        showToast(`Order ${data.orderId} placed successfully! Check your email for receipt.`, 'success');
        
        // Empty cart
        cart = [];
        saveAndRenderCart();
        
        // Reset form and close
        checkoutForm.reset();
        deliveryAddressGroup.classList.add('hidden');
        orderAddressInput.removeAttribute('required');
        closeModal(checkoutModal);

        // Display test email link if generated
        if (data.debugEmailUrl) {
          console.log(`Developer Link: Order email sent. View: ${data.debugEmailUrl}`);
          showToast(`[TEST MODE] Order receipt generated. Click console logs or retrieve link in receipt email.`, 'info');
          // Pop open the ticket modal styling block for emails
          debugEmailSection.classList.remove('hidden');
          debugEmailLink.setAttribute('href', data.debugEmailUrl);
          
          // Show simulated modal to view receipt
          ticketGuestName.textContent = name;
          ticketBookingCode.textContent = data.orderId;
          ticketDate.textContent = 'Immediate Prep';
          ticketTime.textContent = type === 'delivery' ? 'Home Delivery' : 'Restaurant Pickup';
          ticketGuestsCount.textContent = formatPrice(total);
          ticketPhone.textContent = phone;
          ticketQrImage.src = `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${data.orderId}`;
          openModal(ticketModal);
        }

      } catch (err) {
        showToast(err.message, 'error');
      } finally {
        submitBtn.removeAttribute('disabled');
        submitBtn.textContent = originalBtnText;
      }
    });
  }

  // RESERVATION BOOKING HANDLER
  if (bookingForm) {
    // Set min date input to today
    const dateInput = document.getElementById('booking-date');
    const today = new Date().toISOString().split('T')[0];
    dateInput.setAttribute('min', today);
    dateInput.value = today;

    bookingForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      
      const submitBtn = document.getElementById('booking-submit-btn');
      const originalBtnText = submitBtn.innerHTML;
      submitBtn.setAttribute('disabled', 'true');
      submitBtn.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin"></i> Checking availability...';

      const name = document.getElementById('booking-name').value;
      const email = document.getElementById('booking-email').value;
      const phone = document.getElementById('booking-phone').value;
      const guests = document.getElementById('booking-guests').value;
      const date = document.getElementById('booking-date').value;
      const time = document.getElementById('booking-time').value;
      const notes = document.getElementById('booking-notes').value;

      try {
        const response = await fetch('/api/reservations', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, email, phone, guests, date, time, notes })
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || 'Failed to complete reservation.');
        }

        // Success
        showToast('Table reserved successfully!', 'success');
        bookingForm.reset();
        
        // Set date to today again
        dateInput.value = today;

        // Render ticket modal details
        ticketGuestName.textContent = data.reservation.name;
        ticketBookingCode.textContent = data.reservation.code;
        ticketDate.textContent = data.reservation.date;
        ticketTime.textContent = data.reservation.time;
        ticketGuestsCount.textContent = `${data.reservation.guests} ${data.reservation.guests == 1 ? 'Guest' : 'Guests'}`;
        ticketPhone.textContent = phone;
        
        if (data.reservation.qrCode) {
          ticketQrImage.src = data.reservation.qrCode;
        }

        // Handle debug Ethereal link
        if (data.debugEmailUrl) {
          debugEmailSection.classList.remove('hidden');
          debugEmailLink.setAttribute('href', data.debugEmailUrl);
        } else {
          debugEmailSection.classList.add('hidden');
        }

        // Open ticket modal
        openModal(ticketModal);

      } catch (err) {
        showToast(err.message, 'error');
      } finally {
        submitBtn.removeAttribute('disabled');
        submitBtn.innerHTML = originalBtnText;
      }
    });
  }

  // RESERVATION RETRIEVAL / EDIT / CANCEL ENGINE

  // Lookup booking or order status
  lookupSubmitBtn.addEventListener('click', async () => {
    const code = lookupCodeInput.value.trim();
    if (!code) {
      lookupError.textContent = 'Please enter a booking code or order reference.';
      lookupError.classList.remove('hidden');
      return;
    }
    
    lookupSubmitBtn.setAttribute('disabled', 'true');
    lookupSubmitBtn.textContent = 'Searching...';
    lookupError.classList.add('hidden');

    const isOrderLookup = code.toUpperCase().includes('ORDER');

    try {
      if (isOrderLookup) {
        // Track Order Flow
        const response = await fetch(`/api/orders/${code}`);
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || 'Failed to retrieve order.');
        }

        // Populate order tracker fields
        trackOrderCodeText.textContent = data.orderId;
        
        let statusLabel = data.status;
        if (data.status === 'pending') statusLabel = 'Pending Preparation';
        else if (data.status === 'preparing') statusLabel = 'Cooking in Kitchen';
        else if (data.status === 'delivery') statusLabel = 'Out for Delivery / Ready';
        else if (data.status === 'completed') statusLabel = 'Delivered & Completed';

        trackOrderStatusBadge.textContent = statusLabel;
        trackOrderStatusBadge.className = `booking-tag ${data.status}`;
        
        trackOrderName.textContent = data.name;
        trackOrderType.textContent = data.type;
        trackOrderTotal.textContent = formatPrice(data.total);

        if (data.type === 'delivery') {
          trackOrderAddressRow.classList.remove('hidden');
          trackOrderAddress.textContent = data.address || 'No address provided';

          if (data.rider) {
            trackRiderBox.classList.remove('hidden');
            trackRiderPendingBox.classList.add('hidden');
            trackRiderName.textContent = data.rider.name;
            trackRiderPhone.textContent = data.rider.phone;
            trackRiderVehicle.textContent = data.rider.vehicle;
          } else {
            trackRiderBox.classList.add('hidden');
            trackRiderPendingBox.classList.remove('hidden');
          }
        } else {
          trackOrderAddressRow.classList.add('hidden');
          trackRiderBox.classList.add('hidden');
          trackRiderPendingBox.classList.add('hidden');
        }

        // Transition views
        lookupStep.classList.add('hidden');
        editStep.classList.add('hidden');
        orderTrackerStep.classList.remove('hidden');

      } else {
        // Reservation Lookup Flow (Original)
        const response = await fetch(`/api/reservations/${code}`);
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || 'Failed to retrieve booking.');
        }

        // Populate edit form
        editCodeText.textContent = data.code;
        editStatusBadge.textContent = data.status;
        editStatusBadge.className = `booking-tag ${data.status}`;
        
        editName.value = data.name;
        editPhone.value = data.phone;
        editGuests.value = data.guests.toString();
        editDate.value = data.date;
        editTime.value = data.time;
        editNotes.value = data.notes;

        // Disable inputs if cancelled
        const isCancelled = data.status === 'cancelled';
        editName.disabled = isCancelled;
        editPhone.disabled = isCancelled;
        editGuests.disabled = isCancelled;
        editDate.disabled = isCancelled;
        editTime.disabled = isCancelled;
        editNotes.disabled = isCancelled;
        editBookingForm.querySelector('button[type="submit"]').disabled = isCancelled;
        cancelBookingBtn.disabled = isCancelled;

        if (isCancelled) {
          cancelBookingBtn.textContent = 'Cancelled';
        } else {
          cancelBookingBtn.textContent = 'Cancel Booking';
        }

        // Transition views
        lookupStep.classList.add('hidden');
        orderTrackerStep.classList.add('hidden');
        editStep.classList.remove('hidden');
      }

    } catch (err) {
      lookupError.textContent = err.message;
      lookupError.classList.remove('hidden');
    } finally {
      lookupSubmitBtn.removeAttribute('disabled');
      lookupSubmitBtn.textContent = 'Retrieve';
    }
  });

  if (closeTrackerBtn) {
    closeTrackerBtn.addEventListener('click', () => {
      orderTrackerStep.classList.add('hidden');
      lookupStep.classList.remove('hidden');
      closeModal(manageBookingModal);
    });
  }

  // Fetch reservation details directly from ticket link
  async function fetchReservationDetails(code) {
    try {
      const response = await fetch(`/api/reservations/${code}`);
      const data = await response.json();
      if (!response.ok) throw new Error();

      ticketGuestName.textContent = data.name;
      ticketBookingCode.textContent = data.code;
      ticketDate.textContent = data.date;
      ticketTime.textContent = data.time;
      ticketGuestsCount.textContent = `${data.guests} ${data.guests == 1 ? 'Guest' : 'Guests'}`;
      ticketPhone.textContent = data.phone;
      ticketQrImage.src = `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${data.code}`;
      
      debugEmailSection.classList.add('hidden'); // hidden on direct lookup
      openModal(ticketModal);
    } catch (err) {
      showToast('Could not load booking details from URL.', 'error');
    }
  }

  // Update booking details
  editBookingForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const code = editCodeText.textContent;
    const submitBtn = editBookingForm.querySelector('button[type="submit"]');
    const originalText = submitBtn.textContent;
    submitBtn.setAttribute('disabled', 'true');
    submitBtn.textContent = 'Saving modifications...';

    const name = editName.value;
    const phone = editPhone.value;
    const guests = editGuests.value;
    const date = editDate.value;
    const time = editTime.value;
    const notes = editNotes.value;

    try {
      const response = await fetch(`/api/reservations/${code}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, phone, guests, date, time, notes })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to update booking.');
      }

      showToast('Reservation updated successfully!', 'success');
      closeModal(manageBookingModal);

      // Show updated ticket
      ticketGuestName.textContent = data.reservation.name;
      ticketBookingCode.textContent = data.reservation.code;
      ticketDate.textContent = data.reservation.date;
      ticketTime.textContent = data.reservation.time;
      ticketGuestsCount.textContent = `${data.reservation.guests} ${data.reservation.guests == 1 ? 'Guest' : 'Guests'}`;
      ticketPhone.textContent = data.reservation.phone;
      ticketQrImage.src = `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${data.reservation.code}`;

      if (data.debugEmailUrl) {
        debugEmailSection.classList.remove('hidden');
        debugEmailLink.setAttribute('href', data.debugEmailUrl);
      } else {
        debugEmailSection.classList.add('hidden');
      }

      openModal(ticketModal);

    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      submitBtn.removeAttribute('disabled');
      submitBtn.textContent = originalText;
    }
  });

  // Cancel booking
  cancelBookingBtn.addEventListener('click', async () => {
    const code = editCodeText.textContent;
    if (!confirm(`Are you sure you want to cancel your table reservation (${code})?`)) {
      return;
    }

    cancelBookingBtn.setAttribute('disabled', 'true');
    cancelBookingBtn.textContent = 'Cancelling...';

    try {
      const response = await fetch(`/api/reservations/${code}`, {
        method: 'DELETE'
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to cancel booking.');
      }

      showToast('Reservation cancelled successfully.', 'info');
      closeModal(manageBookingModal);

      if (data.debugEmailUrl) {
        console.log(`Developer Link: Cancellation email sent. View: ${data.debugEmailUrl}`);
      }

    } catch (err) {
      showToast(err.message, 'error');
      cancelBookingBtn.removeAttribute('disabled');
      cancelBookingBtn.textContent = 'Cancel Booking';
    }
  });

  // CUSTOMER REVIEWS FORM SUBMISSION
  if (reviewSubmitForm) {
    reviewSubmitForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      const submitBtn = reviewSubmitForm.querySelector('button[type="submit"]');
      submitBtn.setAttribute('disabled', 'true');
      submitBtn.textContent = 'Submitting feedback...';

      const name = document.getElementById('review-name').value;
      const comment = document.getElementById('review-comment').value;
      const dish = document.getElementById('review-dish-select').value;
      const rating = document.querySelector('input[name="review-rating"]:checked').value;

      try {
        const response = await fetch('/api/reviews', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, comment, dish, rating })
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || 'Failed to save review.');
        }

        showToast('Review published! Thank you for your feedback.', 'success');
        
        // Close modal and reset form
        reviewSubmitForm.reset();
        closeModal(reviewModal);
        
        // Reload reviews dynamically
        fetchReviews();

      } catch (err) {
        showToast(err.message, 'error');
      } finally {
        submitBtn.removeAttribute('disabled');
        submitBtn.textContent = 'Publish Review';
      }
    });
  }

  // GALLERY LIGHTBOX SYSTEM
  galleryItems.forEach(item => {
    item.addEventListener('click', (e) => {
      const index = parseInt(e.currentTarget.getAttribute('data-index'));
      currentGalleryIndex = index;
      openLightbox(index);
    });
  });

  function openLightbox(index) {
    const item = galleryImages[index];
    if (!item) return;

    lightboxImg.src = item.src;
    lightboxCaption.textContent = item.caption;
    openModal(lightboxModal);
  }

  lightboxPrevBtn.addEventListener('click', () => {
    currentGalleryIndex = (currentGalleryIndex - 1 + galleryImages.length) % galleryImages.length;
    openLightbox(currentGalleryIndex);
  });

  lightboxNextBtn.addEventListener('click', () => {
    currentGalleryIndex = (currentGalleryIndex + 1) % galleryImages.length;
    openLightbox(currentGalleryIndex);
  });

  const closeLightbox = () => closeModal(lightboxModal);
  closeLightboxBtn.addEventListener('click', closeLightbox);
  lightboxOverlay.addEventListener('click', closeLightbox);

  // Keyboard controls for lightbox
  document.addEventListener('keydown', (e) => {
    if (!lightboxModal.classList.contains('active')) return;
    
    if (e.key === 'Escape') {
      closeLightbox();
    } else if (e.key === 'ArrowLeft') {
      lightboxPrevBtn.click();
    } else if (e.key === 'ArrowRight') {
      lightboxNextBtn.click();
    }
  });

  // Contact Form Submission (Mocked Client-side)
  const contactForm = document.getElementById('contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('contact-name').value;
      showToast(`Thank you, ${name}! Your message has been sent. Our team will contact you shortly.`, 'success');
      contactForm.reset();
    });
  }

  // Currency Selection and Geolocation Detection Helpers
  function setCurrency(code) {
    const btnMap = {
      NGN: { symbol: '₦', rate: 1.0, flag: '🇳🇬' },
      USD: { symbol: '$', rate: 0.00067, flag: '🇺🇸' },
      GBP: { symbol: '£', rate: 0.00053, flag: '🇬🇧' },
      EUR: { symbol: '€', rate: 0.00062, flag: '🇪🇺' },
      KES: { symbol: 'KSh ', rate: 0.094, flag: '🇰🇪' }
    };
    
    const config = btnMap[code] || btnMap.NGN;
    currentCurrency = { code, ...config };
    
    // Update dropdown buttons active state
    currencyOptionBtns.forEach(btn => {
      if (btn.getAttribute('data-currency') === code) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });

    // Update header select button
    detectedFlag.textContent = currentCurrency.flag;
    detectedCurrency.textContent = currentCurrency.symbol;
    
    // Update featured cards prices dynamically in HTML
    document.querySelectorAll('.featured-card .price').forEach(el => {
      const baseVal = parseInt(el.getAttribute('data-base-price'));
      if (baseVal) {
        el.textContent = formatPrice(baseVal);
      }
    });
    
    // Update cart list and menu grid
    renderMenuGrid(document.querySelector('.menu-tab-btn.active')?.getAttribute('data-category') || 'all');
    renderCart();
  }

  // Toggle dropdown visibility
  currencySelectBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    currencyDropdown.classList.toggle('hidden');
  });

  document.addEventListener('click', () => {
    currencyDropdown.classList.add('hidden');
  });

  currencyOptionBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      const code = e.currentTarget.getAttribute('data-currency');
      setCurrency(code);
      currencyDropdown.classList.add('hidden');
      showToast(`Currency changed to ${code} (${currentCurrency.symbol})`);
    });
  });

  async function detectUserCountry() {
    try {
      const response = await fetch('https://ipapi.co/json/');
      if (!response.ok) throw new Error();
      const data = await response.json();
      const country = data.country_code;
      console.log(`Detected country code: ${country}`);
      
      if (country === 'US') {
        setCurrency('USD');
      } else if (country === 'GB') {
        setCurrency('GBP');
      } else if (country === 'KE') {
        setCurrency('KES');
      } else if (['DE', 'FR', 'ES', 'IT', 'NL', 'BE', 'IE', 'AT', 'FI', 'GR', 'PT'].includes(country)) {
        setCurrency('EUR');
      } else {
        setCurrency('NGN');
      }
      showToast(`Detected location: ${data.country_name || country}. Pricing updated.`, 'info');
    } catch (err) {
      console.warn('Geolocation detection failed, fallback to system timezone.');
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
      if (tz.includes('London') || tz.includes('Europe/London')) {
        setCurrency('GBP');
      } else if (tz.includes('New_York') || tz.includes('Chicago') || tz.includes('Los_Angeles') || tz.includes('America/')) {
        setCurrency('USD');
      } else if (tz.includes('Europe/')) {
        setCurrency('EUR');
      } else if (tz.includes('Nairobi') || tz.includes('Africa/Nairobi')) {
        setCurrency('KES');
      } else {
        setCurrency('NGN');
      }
    }
  }

  // ==========================================
  // UNIFIED ADMIN PORTAL SYSTEM
  // ==========================================
  
  // Admin Global States
  let adminReservations = [];
  let adminOrders = [];
  let adminReviews = [];
  let adminActiveTab = 'overview';

  // Admin DOM Elements
  const adminPortalModal = document.getElementById('admin-portal-modal');
  const adminPortalOverlay = document.getElementById('admin-portal-overlay');
  const footerAdminLink = document.getElementById('footer-admin-link');
  const closeAdminPortalBtn = document.getElementById('close-admin-portal-btn');
  
  const adminLoginStep = document.getElementById('admin-login-step');
  const adminLoginForm = document.getElementById('admin-login-form');
  const adminPasscodeInput = document.getElementById('admin-passcode-input');
  const adminLoginError = document.getElementById('login-error-msg');
  const adminDashboardStep = document.getElementById('admin-dashboard-step');
  const adminLogoutBtn = document.getElementById('admin-logout-btn');
  const adminTabTitle = document.getElementById('admin-current-tab-title');
  const adminSidebarButtons = document.querySelectorAll('.sidebar-tab-btn');

  // Dashboard Counters
  const countTotalBookings = document.getElementById('stat-total-bookings');
  const countCheckedIn = document.getElementById('stat-checked-in');
  const countPendingOrders = document.getElementById('stat-pending-orders');
  const countTotalRevenue = document.getElementById('stat-total-revenue');
  const recentBookingsTbody = document.getElementById('recent-bookings-list');
  const recentOrdersTbody = document.getElementById('recent-orders-list');

  // Reservations Tab Elements
  const reservationsTbody = document.getElementById('admin-reservations-tbody');
  const bookingSearch = document.getElementById('booking-search-input');
  const bookingDateFilter = document.getElementById('booking-date-filter');
  const bookingStatusFilter = document.getElementById('booking-status-filter');

  // Orders Tab Elements
  const ordersTbody = document.getElementById('admin-orders-tbody');
  const orderSearch = document.getElementById('order-search-input');
  const orderStatusFilter = document.getElementById('order-status-filter');

  // Reviews Tab Elements
  const reviewsTbody = document.getElementById('admin-reviews-tbody');

  // Auth Header helper
  function getAdminAuthHeader() {
    return {
      'Authorization': localStorage.getItem('ogas_admin_token') || '',
      'Content-Type': 'application/json'
    };
  }

  // Token verification helper
  async function validateAdminTokenAndLoad(passcode) {
    try {
      const response = await fetch('/api/admin/smtp-status', {
        headers: { 'Authorization': passcode }
      });
      if (response.ok) {
        adminLoginStep.classList.add('hidden');
        adminDashboardStep.classList.remove('hidden');
        loadAdminData();
      } else {
        localStorage.removeItem('ogas_admin_token');
        adminLoginStep.classList.remove('hidden');
        adminDashboardStep.classList.add('hidden');
      }
    } catch (err) {
      console.error('Server offline or auth check failed.');
      adminLoginStep.classList.remove('hidden');
      adminDashboardStep.classList.add('hidden');
    }
  }

  // Bind footer link trigger
  if (footerAdminLink) {
    footerAdminLink.addEventListener('click', (e) => {
      e.preventDefault();
      openModal(adminPortalModal);
      
      const token = localStorage.getItem('ogas_admin_token');
      if (token) {
        validateAdminTokenAndLoad(token);
      } else {
        adminLoginStep.classList.remove('hidden');
        adminDashboardStep.classList.add('hidden');
        adminPasscodeInput.value = '';
        adminLoginError.classList.add('hidden');
      }
    });
  }

  // Modal close handlers
  if (closeAdminPortalBtn) {
    closeAdminPortalBtn.addEventListener('click', () => closeModal(adminPortalModal));
  }
  if (adminPortalOverlay) {
    adminPortalOverlay.addEventListener('click', () => closeModal(adminPortalModal));
  }

  // Login form handler
  if (adminLoginForm) {
    adminLoginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const password = adminPasscodeInput.value;
      
      try {
        const response = await fetch('/api/admin/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ password })
        });
        
        const data = await response.json();
        
        if (response.ok) {
          localStorage.setItem('ogas_admin_token', data.token);
          adminLoginStep.classList.add('hidden');
          adminDashboardStep.classList.remove('hidden');
          adminPasscodeInput.value = '';
          adminLoginError.classList.add('hidden');
          showToast('Authenticated successfully.', 'success');
          loadAdminData();
        } else {
          throw new Error(data.error || 'Authentication failed.');
        }
      } catch (err) {
        adminLoginError.textContent = err.message || 'Authentication failed.';
        adminLoginError.classList.remove('hidden');
      }
    });
  }

  // Quick Demo Bypass
  const demoLoginBtn = document.getElementById('demo-login-btn');
  if (demoLoginBtn) {
    demoLoginBtn.addEventListener('click', () => {
      if (adminPasscodeInput) {
        adminPasscodeInput.value = 'admin';
        adminLoginForm.requestSubmit();
      }
    });
  }

  // Logout trigger
  if (adminLogoutBtn) {
    adminLogoutBtn.addEventListener('click', () => {
      localStorage.removeItem('ogas_admin_token');
      adminLoginStep.classList.remove('hidden');
      adminDashboardStep.classList.add('hidden');
      adminPasscodeInput.value = '';
      adminLoginError.classList.add('hidden');
      showToast('Logged out of Staff Portal.', 'info');
    });
  }

  // Sidebar Tabs Toggle
  adminSidebarButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      adminSidebarButtons.forEach(b => b.classList.remove('active'));
      const targetBtn = e.currentTarget;
      targetBtn.classList.add('active');
      
      const tabId = targetBtn.getAttribute('data-tab');
      adminActiveTab = tabId;
      
      const tabNames = {
        overview: 'Dashboard Overview',
        reservations: 'Table Bookings Ledger',
        orders: 'Meal Delivery & Pickup Orders',
        riders: 'Delivery Riders Directory',
        reviews: 'Customer Reviews Database',
        settings: 'Outbound System Config'
      };
      if (adminTabTitle) adminTabTitle.textContent = tabNames[tabId] || 'Admin';
      
      // Hide all tabs
      document.querySelectorAll('.admin-tab-content').forEach(view => {
        view.classList.remove('active');
      });
      
      // Show target tab
      const tabContentEl = document.getElementById(`tab-${tabId}`);
      if (tabContentEl) tabContentEl.classList.add('active');
      
      // Load data
      loadAdminData();
    });
  });

  // Load Admin Data dispatcher
  function loadAdminData() {
    if (localStorage.getItem('ogas_admin_token') === null) return;

    if (adminActiveTab === 'overview') {
      loadAdminOverview();
    } else if (adminActiveTab === 'reservations') {
      loadAdminReservations();
    } else if (adminActiveTab === 'orders') {
      loadAdminOrders();
    } else if (adminActiveTab === 'riders') {
      loadAdminRiders();
    } else if (adminActiveTab === 'reviews') {
      loadAdminReviews();
    } else if (adminActiveTab === 'settings') {
      loadAdminSettings();
    }
  }

  // 1. Overview Dashboard Tab Loader
  async function loadAdminOverview() {
    try {
      const [resData, ordData, revData] = await Promise.all([
        fetch('/api/admin/reservations', { headers: getAdminAuthHeader() }).then(r => r.json()),
        fetch('/api/admin/orders', { headers: getAdminAuthHeader() }).then(r => r.json()),
        fetch('/api/reviews').then(r => r.json())
      ]);

      adminReservations = Array.isArray(resData) ? resData : [];
      adminOrders = Array.isArray(ordData) ? ordData : [];
      adminReviews = Array.isArray(revData) ? revData : [];

      // Calculate Metrics
      if (countTotalBookings) countTotalBookings.textContent = adminReservations.length;
      
      const todayStr = new Date().toISOString().split('T')[0];
      const checkedInToday = adminReservations.filter(r => r.date === todayStr && r.status === 'checked-in').length;
      if (countCheckedIn) countCheckedIn.textContent = checkedInToday;

      const pendingOrders = adminOrders.filter(o => o.status === 'pending' || o.status === 'preparing').length;
      if (countPendingOrders) countPendingOrders.textContent = pendingOrders;

      const totalRevenue = adminOrders
        .filter(o => o.status === 'completed')
        .reduce((sum, o) => sum + o.total, 0);
      if (countTotalRevenue) countTotalRevenue.textContent = `₦${totalRevenue.toLocaleString()}`;

      // Populate Quick Lists
      populateRecentBookings();
      populateRecentOrders();

    } catch (err) {
      console.error('Failed to load dashboard metrics', err);
      showToast('Error syncing dashboard metrics.', 'error');
    }
  }

  function populateRecentBookings() {
    if (!recentBookingsTbody) return;
    recentBookingsTbody.innerHTML = '';
    const recent = [...adminReservations]
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 5);

    if (recent.length === 0) {
      recentBookingsTbody.innerHTML = `<tr><td colspan="5" class="text-center text-muted">No reservations booked yet.</td></tr>`;
      return;
    }

    recent.forEach(r => {
      const tr = document.createElement('tr');
      const statusClass = r.status === 'checked-in' ? 'status-green' : (r.status === 'cancelled' ? 'status-red' : 'status-gold');
      tr.innerHTML = `
        <td><strong>${r.code}</strong></td>
        <td>${r.name}</td>
        <td>${r.date}</td>
        <td>${r.guests}</td>
        <td><span class="admin-badge ${statusClass}">${r.status}</span></td>
      `;
      recentBookingsTbody.appendChild(tr);
    });
  }

  function populateRecentOrders() {
    if (!recentOrdersTbody) return;
    recentOrdersTbody.innerHTML = '';
    const recent = [...adminOrders]
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 5);

    if (recent.length === 0) {
      recentOrdersTbody.innerHTML = `<tr><td colspan="5" class="text-center text-muted">No online orders placed yet.</td></tr>`;
      return;
    }

    recent.forEach(o => {
      const tr = document.createElement('tr');
      const statusMap = {
        pending: 'status-gold',
        preparing: 'status-blue',
        delivery: 'status-purple',
        completed: 'status-green'
      };
      const statusClass = statusMap[o.status] || 'status-gold';
      
      tr.innerHTML = `
        <td><strong>${o.orderId}</strong></td>
        <td>${o.name}</td>
        <td>${o.type.toUpperCase()}</td>
        <td>₦${o.total.toLocaleString()}</td>
        <td><span class="admin-badge ${statusClass}">${o.status}</span></td>
      `;
      recentOrdersTbody.appendChild(tr);
    });
  }

  // 2. Reservations Tab Loader
  async function loadAdminReservations() {
    try {
      const res = await fetch('/api/admin/reservations', { headers: getAdminAuthHeader() });
      const data = await res.json();
      adminReservations = Array.isArray(data) ? data : [];
      renderAdminReservationsTable();
    } catch (err) {
      showToast('Failed to retrieve bookings list.', 'error');
    }
  }

  function renderAdminReservationsTable() {
    if (!reservationsTbody) return;
    reservationsTbody.innerHTML = '';
    
    const query = bookingSearch ? bookingSearch.value.toLowerCase().trim() : '';
    const dateVal = bookingDateFilter ? bookingDateFilter.value : '';
    const statusVal = bookingStatusFilter ? bookingStatusFilter.value : 'all';

    const filtered = adminReservations.filter(r => {
      const matchesSearch = r.code.toLowerCase().includes(query) || 
                            r.name.toLowerCase().includes(query) || 
                            r.phone.includes(query) || 
                            r.email.toLowerCase().includes(query);
      const matchesDate = !dateVal || r.date === dateVal;
      const matchesStatus = statusVal === 'all' || r.status === statusVal;

      return matchesSearch && matchesDate && matchesStatus;
    });

    filtered.sort((a, b) => new Date(b.date + ' ' + b.time.split(' ')[0]) - new Date(a.date + ' ' + a.time.split(' ')[0]));

    if (filtered.length === 0) {
      reservationsTbody.innerHTML = `<tr><td colspan="7" class="text-center text-muted">No matching table reservations found.</td></tr>`;
      return;
    }

    filtered.forEach(r => {
      const tr = document.createElement('tr');
      const statusMap = {
        'confirmed': 'status-gold',
        'checked-in': 'status-green',
        'cancelled': 'status-red'
      };
      const statusClass = statusMap[r.status] || 'status-gold';
      const notesEscaped = r.notes ? `"${r.notes}"` : '<span class="text-muted">None</span>';

      let actionButtons = '';
      if (r.status === 'confirmed') {
        actionButtons = `
          <button class="btn-checkin" data-code="${r.code}"><i class="fa-solid fa-user-check"></i> Check In</button>
          <button class="btn-cancel-res" data-code="${r.code}"><i class="fa-solid fa-trash-can"></i> Cancel</button>
        `;
      } else if (r.status === 'checked-in') {
        actionButtons = `<span class="text-muted"><i class="fa-solid fa-check-double text-green"></i> Seated</span>`;
      } else {
        actionButtons = `<span class="text-muted">No actions</span>`;
      }

      tr.innerHTML = `
        <td><strong>${r.code}</strong></td>
        <td>
          <div class="diner-info-cell">
            <strong>${r.name}</strong>
            <span>${r.email}</span>
            <span>${r.phone}</span>
          </div>
        </td>
        <td>
          <div class="diner-info-cell">
            <strong>${r.date}</strong>
            <span>${r.time}</span>
          </div>
        </td>
        <td><strong>${r.guests}</strong></td>
        <td><span class="notes-cell">${notesEscaped}</span></td>
        <td><span class="admin-badge ${statusClass}">${r.status}</span></td>
        <td>
          <div class="admin-actions-cell">
            ${actionButtons}
          </div>
        </td>
      `;
      reservationsTbody.appendChild(tr);
    });

    // Bind action events
    reservationsTbody.querySelectorAll('.btn-checkin').forEach(btn => {
      btn.addEventListener('click', async (e) => {
        const code = e.currentTarget.getAttribute('data-code');
        await updateAdminReservationStatus(code, 'checked-in');
      });
    });

    reservationsTbody.querySelectorAll('.btn-cancel-res').forEach(btn => {
      btn.addEventListener('click', async (e) => {
        const code = e.currentTarget.getAttribute('data-code');
        if (confirm(`Cancel reservation ticket ${code}? This sends an automated cancellation email to the client.`)) {
          await deleteAdminReservation(code);
        }
      });
    });
  }

  async function updateAdminReservationStatus(code, status) {
    try {
      const response = await fetch(`/api/admin/reservations/${code}/status`, {
        method: 'PUT',
        headers: getAdminAuthHeader(),
        body: JSON.stringify({ status })
      });
      const data = await response.json();
      if (response.ok) {
        showToast(`Reservation ${code} status updated to: ${status}`, 'success');
        loadAdminReservations();
      } else {
        throw new Error(data.error || 'Failed to update status.');
      }
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  async function deleteAdminReservation(code) {
    try {
      const response = await fetch(`/api/reservations/${code}`, {
        method: 'DELETE'
      });
      const data = await response.json();
      if (response.ok) {
        showToast(`Reservation ${code} cancelled and notice email dispatched.`, 'info');
        loadAdminReservations();
      } else {
        throw new Error(data.error || 'Failed to cancel reservation.');
      }
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  // Bind Reservation Filters
  if (bookingSearch) bookingSearch.addEventListener('input', renderAdminReservationsTable);
  if (bookingDateFilter) bookingDateFilter.addEventListener('change', renderAdminReservationsTable);
  if (bookingStatusFilter) bookingStatusFilter.addEventListener('change', renderAdminReservationsTable);

  // 3. Orders Tab Loader
  async function loadAdminOrders() {
    try {
      // Load both riders and orders so the assignment dropdown has data
      const [ridersRes, ordersRes] = await Promise.all([
        fetch('/api/admin/riders', { headers: getAdminAuthHeader() }).then(r => r.json()),
        fetch('/api/admin/orders', { headers: getAdminAuthHeader() }).then(r => r.json())
      ]);
      adminRiders = Array.isArray(ridersRes) ? ridersRes : [];
      adminOrders = Array.isArray(ordersRes) ? ordersRes : [];
      renderAdminOrdersTable();
    } catch (err) {
      showToast('Failed to retrieve orders or riders list.', 'error');
    }
  }

  function renderAdminOrdersTable() {
    if (!ordersTbody) return;
    ordersTbody.innerHTML = '';
    const query = orderSearch ? orderSearch.value.toLowerCase().trim() : '';
    const statusVal = orderStatusFilter ? orderStatusFilter.value : 'all';

    const filtered = adminOrders.filter(o => {
      const matchesSearch = o.orderId.toLowerCase().includes(query) || 
                            o.name.toLowerCase().includes(query) || 
                            o.phone.includes(query) ||
                            o.email.toLowerCase().includes(query);
      const matchesStatus = statusVal === 'all' || o.status === statusVal;

      return matchesSearch && matchesStatus;
    });

    filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    if (filtered.length === 0) {
      ordersTbody.innerHTML = `<tr><td colspan="7" class="text-center text-muted">No meal orders found matching details.</td></tr>`;
      return;
    }

    filtered.forEach(o => {
      const tr = document.createElement('tr');
      
      const itemsListHtml = o.items.map(item => `
        <div class="meal-detail-row">
          <strong>${item.name}</strong> x ${item.quantity} <span>(₦${item.price.toLocaleString()})</span>
        </div>
      `).join('');

      const addressHtml = o.type === 'delivery' 
        ? `<div class="diner-info-cell"><strong class="text-orange"><i class="fa-solid fa-truck"></i> Delivery</strong><span>${o.address}</span></div>`
        : `<div><strong class="text-green"><i class="fa-solid fa-store"></i> Pickup</strong></div>`;

      const statuses = ['pending', 'preparing', 'delivery', 'completed'];
      const statusLabels = {
        pending: 'Pending Receipt',
        preparing: 'Kitchen Cooking',
        delivery: 'Out for Delivery / Ready',
        completed: 'Fulfilled & Closed'
      };
      
      let selectOptions = '';
      statuses.forEach(s => {
        selectOptions += `<option value="${s}" ${o.status === s ? 'selected' : ''}>${statusLabels[s]}</option>`;
      });

      let riderSelectHtml = '<em>N/A</em>';
      if (o.type === 'delivery') {
        riderSelectHtml = `<select class="admin-select-update order-rider-select" data-id="${o.orderId}" style="width: 130px; font-size: 12px; height: 32px; padding: 2px 5px; color: var(--text-light); background-color: rgba(255,255,255,0.05); border-color: rgba(255,255,255,0.1);">`;
        riderSelectHtml += `<option value="" style="background-color: var(--bg-dark-alt);">Unassigned</option>`;
        adminRiders.forEach(r => {
          const displayLabel = r.status === 'busy' ? `${r.name} (Busy)` : r.name;
          riderSelectHtml += `<option value="${r.id}" ${o.riderId === r.id ? 'selected' : ''} style="background-color: var(--bg-dark-alt);">${displayLabel}</option>`;
        });
        riderSelectHtml += `</select>`;
      }

      tr.innerHTML = `
        <td><strong>${o.orderId}</strong></td>
        <td>
          <div class="diner-info-cell">
            <strong>${o.name}</strong>
            <span>${o.phone}</span>
            <span>${o.email}</span>
          </div>
        </td>
        <td>${addressHtml}</td>
        <td><div class="meal-details-cell">${itemsListHtml}</div></td>
        <td><strong>₦${o.total.toLocaleString()}</strong></td>
        <td>${riderSelectHtml}</td>
        <td>
          <select class="admin-select-update order-status-select" data-id="${o.orderId}">
            ${selectOptions}
          </select>
        </td>
      `;
      ordersTbody.appendChild(tr);
    });

    // Bind dropdown change triggers
    ordersTbody.querySelectorAll('.order-status-select').forEach(select => {
      select.addEventListener('change', async (e) => {
        const orderId = e.target.getAttribute('data-id');
        const status = e.target.value;
        await updateAdminOrderStatus(orderId, status);
      });
    });

    // Bind rider select triggers
    ordersTbody.querySelectorAll('.order-rider-select').forEach(select => {
      select.addEventListener('change', async (e) => {
        const orderId = e.target.getAttribute('data-id');
        const riderId = e.target.value;
        await assignOrderRider(orderId, riderId);
      });
    });
  }

  async function assignOrderRider(orderId, riderId) {
    try {
      const response = await fetch(`/api/admin/orders/${orderId}/assign-rider`, {
        method: 'PUT',
        headers: getAdminAuthHeader(),
        body: JSON.stringify({ riderId: riderId || null })
      });
      const data = await response.json();
      if (response.ok) {
        showToast(`Rider assignment updated for ${orderId}.`, 'success');
        loadAdminOrders();
      } else {
        throw new Error(data.error || 'Failed to assign rider.');
      }
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  async function updateAdminOrderStatus(orderId, status) {
    try {
      const response = await fetch(`/api/admin/orders/${orderId}/status`, {
        method: 'PUT',
        headers: getAdminAuthHeader(),
        body: JSON.stringify({ status })
      });
      const data = await response.json();
      if (response.ok) {
        showToast(`Order ${orderId} updated to: ${status}`, 'success');
        loadAdminOrders();
      } else {
        throw new Error(data.error || 'Failed to update order status.');
      }
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  // Bind Order Filters
  if (orderSearch) orderSearch.addEventListener('input', renderAdminOrdersTable);
  if (orderStatusFilter) orderStatusFilter.addEventListener('change', renderAdminOrdersTable);

  // 4. Reviews Tab Loader
  async function loadAdminReviews() {
    try {
      const res = await fetch('/api/reviews');
      const data = await res.json();
      adminReviews = Array.isArray(data) ? data : [];
      renderAdminReviewsTable();
    } catch (err) {
      showToast('Failed to sync reviews table.', 'error');
    }
  }

  function renderAdminReviewsTable() {
    if (!reviewsTbody) return;
    reviewsTbody.innerHTML = '';
    
    if (adminReviews.length === 0) {
      reviewsTbody.innerHTML = `<tr><td colspan="5" class="text-center text-muted">No reviews recorded.</td></tr>`;
      return;
    }

    adminReviews.forEach(r => {
      const tr = document.createElement('tr');
      let starsHtml = '';
      for (let i = 1; i <= 5; i++) {
        starsHtml += i <= r.rating ? '<i class="fa-solid fa-star text-gold"></i>' : '<i class="fa-regular fa-star text-muted"></i>';
      }

      tr.innerHTML = `
        <td><strong>${r.name}</strong></td>
        <td><span class="text-gold">${r.dish}</span></td>
        <td><div class="review-stars">${starsHtml}</div></td>
        <td><span class="notes-cell">"${r.comment}"</span></td>
        <td>${r.date}</td>
      `;
      reviewsTbody.appendChild(tr);
    });
  }

  // 5. Settings Tab (SMTP configurations)
  async function loadAdminSettings() {
    const modeText = document.getElementById('smtp-mode-text');
    const hostText = document.getElementById('smtp-host-text');
    const senderText = document.getElementById('smtp-sender-text');
    const statusBox = document.querySelector('.smtp-status-box');

    try {
      const res = await fetch('/api/admin/smtp-status', { headers: getAdminAuthHeader() });
      const data = await res.json();

      if (modeText) {
        if (data.isEthereal) {
          modeText.textContent = 'Local Test Mode (Ethereal Mock Account)';
          modeText.className = 'status-warning';
          if (statusBox) statusBox.style.borderLeftColor = '#ffc107';
        } else if (data.configured) {
          modeText.textContent = 'Production Live SMTP Server Active';
          modeText.className = 'status-green-txt';
          if (statusBox) statusBox.style.borderLeftColor = '#10b981';
        } else {
          modeText.textContent = 'Outbound Server Offline';
          modeText.className = 'status-red-txt';
          if (statusBox) statusBox.style.borderLeftColor = '#ef4444';
        }
      }

      if (hostText) hostText.textContent = data.host || '---';
      if (senderText) senderText.textContent = data.sender || '---';

    } catch (err) {
      if (modeText) {
        modeText.textContent = 'Configuration sync failed';
        modeText.className = 'status-red-txt';
      }
    }
  }

  // 6. Riders Tab management
  let adminRiders = [];

  async function loadAdminRiders() {
    try {
      const res = await fetch('/api/admin/riders', { headers: getAdminAuthHeader() });
      const data = await res.json();
      adminRiders = Array.isArray(data) ? data : [];
      renderAdminRidersTable();
    } catch (err) {
      showToast('Failed to sync riders database.', 'error');
    }
  }

  function renderAdminRidersTable() {
    if (!adminRidersTbody) return;
    adminRidersTbody.innerHTML = '';

    if (adminRiders.length === 0) {
      adminRidersTbody.innerHTML = `<tr><td colspan="6" class="text-center text-muted">No riders registered. Add one to get started!</td></tr>`;
      return;
    }

    adminRiders.forEach(r => {
      const tr = document.createElement('tr');

      tr.innerHTML = `
        <td><strong>${r.id}</strong></td>
        <td><strong>${r.name}</strong></td>
        <td>${r.phone}</td>
        <td>${r.vehicle}</td>
        <td>
          <select class="admin-select-update rider-status-select" data-id="${r.id}" style="width: 140px; color: var(--text-light); background-color: rgba(255,255,255,0.05); border-color: rgba(255,255,255,0.1);">
            <option value="active" ${r.status === 'active' ? 'selected' : ''} style="background-color: var(--bg-dark-alt);">Active (Available)</option>
            <option value="busy" ${r.status === 'busy' ? 'selected' : ''} style="background-color: var(--bg-dark-alt);">Busy (On Delivery)</option>
            <option value="inactive" ${r.status === 'inactive' ? 'selected' : ''} style="background-color: var(--bg-dark-alt);">Inactive (Offline)</option>
          </select>
        </td>
        <td>
          <button class="btn-danger delete-rider-btn" data-id="${r.id}" style="padding: 6px 12px; font-size: 11px; height: 28px; width: 35px;"><i class="fa-solid fa-trash"></i></button>
        </td>
      `;
      adminRidersTbody.appendChild(tr);
    });

    // Bind change listener for rider status
    adminRidersTbody.querySelectorAll('.rider-status-select').forEach(select => {
      select.addEventListener('change', async (e) => {
        const riderId = e.target.getAttribute('data-id');
        const status = e.target.value;
        await updateRiderStatus(riderId, status);
      });
    });

    // Bind delete click
    adminRidersTbody.querySelectorAll('.delete-rider-btn').forEach(btn => {
      btn.addEventListener('click', async (e) => {
        const riderId = e.currentTarget.getAttribute('data-id');
        if (confirm(`Are you sure you want to remove rider ${riderId}?`)) {
          await deleteRider(riderId);
        }
      });
    });
  }

  async function updateRiderStatus(riderId, status) {
    try {
      const response = await fetch(`/api/admin/riders/${riderId}`, {
        method: 'PUT',
        headers: getAdminAuthHeader(),
        body: JSON.stringify({ status })
      });
      if (response.ok) {
        showToast(`Rider status updated successfully.`, 'success');
        loadAdminRiders();
      } else {
        const data = await response.json();
        throw new Error(data.error || 'Failed to update rider status.');
      }
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  async function deleteRider(riderId) {
    try {
      const response = await fetch(`/api/admin/riders/${riderId}`, {
        method: 'DELETE',
        headers: getAdminAuthHeader()
      });
      if (response.ok) {
        showToast(`Rider removed successfully.`, 'success');
        loadAdminRiders();
      } else {
        const data = await response.json();
        throw new Error(data.error || 'Failed to delete rider.');
      }
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  // Handle register rider form submission
  if (adminAddRiderForm) {
    adminAddRiderForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = document.getElementById('rider-name-input').value.trim();
      const phone = document.getElementById('rider-phone-input').value.trim();
      const vehicle = document.getElementById('rider-vehicle-input').value.trim();
      const status = document.getElementById('rider-status-input').value;

      try {
        const response = await fetch('/api/admin/riders', {
          method: 'POST',
          headers: getAdminAuthHeader(),
          body: JSON.stringify({ name, phone, vehicle, status })
        });
        const data = await response.json();
        if (response.ok) {
          showToast(`Rider registered successfully: ${data.rider.id}`, 'success');
          adminAddRiderForm.reset();
          loadAdminRiders();
        } else {
          throw new Error(data.error || 'Failed to register rider.');
        }
      } catch (err) {
        showToast(err.message, 'error');
      }
    });
  }

  // INITIALIZE APP
  fetchMenu();
  fetchReviews();
  fetchBlog();
  renderCart(); // renders initial cart from localStorage
  detectUserCountry();
});
