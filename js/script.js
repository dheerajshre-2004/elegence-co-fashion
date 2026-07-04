// Ensure Framework is loaded
const { Store, Router, Component } = window.Framework;

const safeJSONParse = (key, defaultVal) => {
    try {
        const val = localStorage.getItem(key);
        return val ? JSON.parse(val) : defaultVal;
    } catch (e) {
        return defaultVal;
    }
};

const safeLocalGet = (key, defaultVal) => {
    try {
        const val = localStorage.getItem(key);
        return val !== null ? val : defaultVal;
    } catch (e) {
        return defaultVal;
    }
};

// --- 1. Global Store Setup ---
const store = new Store({
    category: 'all',
    searchQuery: '',
    sortBy: 'default', // 'default', 'price-asc', 'price-desc'
    cart: safeJSONParse('eleganceCart', []),
    wishlist: safeJSONParse('eleganceWishlist', []),
    theme: safeLocalGet('eleganceTheme', 'light'),
    user: safeJSONParse('eleganceUser', null)
});

// Sync cart & wishlist to local storage automatically
store.subscribe((state, key, value) => {
    try {
        if(key === 'cart') localStorage.setItem('eleganceCart', JSON.stringify(value));
        if(key === 'wishlist') localStorage.setItem('eleganceWishlist', JSON.stringify(value));
    } catch (e) { /* ignore */ }
});

document.addEventListener('DOMContentLoaded', () => {

    // Global Toast Function
    window.showGlobalToast = (message, type = 'success') => {
        const toastEl = document.getElementById('globalToast');
        if (!toastEl) return;
        
        const msgEl = document.getElementById('globalToastMessage');
        const icon = type === 'success' ? 'fa-check-circle' : 'fa-heart';
        msgEl.innerHTML = `<i class="fas ${icon} me-2"></i> ${message}`;
        
        // Remove existing color classes and add new
        toastEl.classList.remove('bg-success', 'bg-danger', 'bg-dark', 'bg-info');
        toastEl.classList.add(type === 'success' ? 'bg-success' : 'bg-danger');
        
        const toast = new bootstrap.Toast(toastEl, { delay: 3000 });
        toast.show();
    };

    // --- 2. Product Component ---
    class ProductComponent extends Component {
        template() {
            const { product, delay } = this.props;
            return `
                <div class="col-lg-3 col-md-4 col-sm-6 mb-4 fade-in-up" style="animation-delay: ${delay}s">
                    <div class="product-card h-100">
                        <div class="product-img-wrapper">
                            <img src="${product.image}" alt="${product.name}">
                            <div class="product-overlay">
                                <button class="btn btn-gold text-uppercase" data-click="viewDetails">View Details</button>
                            </div>
                        </div>
                        <div class="card-body p-4 text-center">
                            <h5 class="font-playfair text-dark mb-1">${product.name}</h5>
                            <p class="text-gold font-lato fw-bold mb-2">${formatPrice(product.price)}</p>
                            <p class="text-muted small font-lato">${product.description}</p>
                        </div>
                    </div>
                </div>
            `;
        }

        viewDetails() {
            openDetails(this.props.product.id);
        }
    }

    // --- 3. Product List Component ---
    class ProductList extends Component {
        constructor() {
            super();
            // Subscribe to filtering/sorting state
            store.subscribe((state, key) => {
                if (['category', 'searchQuery', 'sortBy'].includes(key)) {
                    this.renderProducts();
                }
            });
            this.container = document.getElementById('product-grid');
        }

        renderProducts() {
            if(!this.container) return;
            this.container.innerHTML = '';
            
            const { category, searchQuery, sortBy } = store.state;
            
            // Filter
            let filteredProducts = products.filter(p => {
                const matchCategory = category === 'all' || p.category === category;
                const matchSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                                    p.description.toLowerCase().includes(searchQuery.toLowerCase());
                return matchCategory && matchSearch;
            });
            
            // Sort
            if (sortBy === 'price-asc') {
                filteredProducts.sort((a, b) => a.price - b.price);
            } else if (sortBy === 'price-desc') {
                filteredProducts.sort((a, b) => b.price - a.price);
            }
            
            if(filteredProducts.length === 0) {
                this.container.innerHTML = `<div class="col-12 text-center py-5">
                    <p class="text-muted font-lato">No products found matching your criteria.</p>
                </div>`;
                return;
            }

            filteredProducts.forEach((product, index) => {
                const delay = (index % 4) * 0.1;
                const comp = new ProductComponent({ product, delay });
                this.container.appendChild(comp.render());
            });
        }

        init() {
            this.renderProducts();
        }
    }

    const productList = new ProductList();
    productList.init();

    // --- 4. Search and Sort Interactions ---
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            store.state.searchQuery = e.target.value;
        });
    }

    const sortSelect = document.getElementById('sortSelect');
    if (sortSelect) {
        sortSelect.addEventListener('change', (e) => {
            store.state.sortBy = e.target.value;
        });
    }

    // --- 5. Category Filtering ---
    const filterButtons = document.querySelectorAll('#filter-buttons button');
    filterButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            filterButtons.forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            store.state.category = e.target.getAttribute('data-filter');
        });
    });

    // --- 6. Cart and Wishlist Badges ---
    const updateBadges = () => {
        const cartCountEl = document.getElementById('cartCount');
        const wishlistCountEl = document.getElementById('wishlistCount');
        
        if (cartCountEl) {
            cartCountEl.innerText = store.state.cart.length;
            cartCountEl.style.display = store.state.cart.length > 0 ? 'inline-block' : 'none';
        }
        if (wishlistCountEl) {
            wishlistCountEl.innerText = store.state.wishlist.length;
            wishlistCountEl.style.display = store.state.wishlist.length > 0 ? 'inline-block' : 'none';
        }
    };
    
    // Initial UI update
    updateBadges();

    store.subscribe((state, key) => {
        if (key === 'cart' || key === 'wishlist') {
            updateBadges();
        }
    });

    // --- Theme State Reaction ---
    const themeToggleBtn = document.getElementById('themeToggle');
    const themeIcon = themeToggleBtn ? themeToggleBtn.querySelector('i') : null;

    const applyTheme = (theme) => {
        if (theme === 'dark') {
            document.documentElement.setAttribute('data-theme', 'dark');
            if(themeIcon) themeIcon.className = 'fas fa-sun';
        } else {
            document.documentElement.removeAttribute('data-theme');
            if(themeIcon) themeIcon.className = 'fas fa-moon';
        }
    };

    applyTheme(store.state.theme);

    store.subscribe((state, key, value) => {
        if(key === 'theme') {
            applyTheme(value);
            try { localStorage.setItem('eleganceTheme', value); } catch(e) {}
        }
    });

    if(themeToggleBtn) {
        themeToggleBtn.addEventListener('click', () => {
            store.state.theme = store.state.theme === 'dark' ? 'light' : 'dark';
        });
    }

    // --- Auth State Reaction ---
    const updateAuthUI = (user) => {
        if (user) {
            document.getElementById('navSignIn').classList.add('d-none');
            const navUserAccount = document.getElementById('navUserAccount');
            navUserAccount.classList.remove('d-none');
            document.getElementById('userAccountText').innerText = `Welcome, ${user.name}`;
            
            const emailField = document.getElementById('email');
            const nameField = document.getElementById('name');
            if(emailField) emailField.value = user.email;
            if(nameField) nameField.value = user.name;
        } else {
            document.getElementById('navSignIn').classList.remove('d-none');
            document.getElementById('navUserAccount').classList.add('d-none');
            
            const emailField = document.getElementById('email');
            const nameField = document.getElementById('name');
            if(emailField) emailField.value = '';
            if(nameField) nameField.value = '';
        }
    };

    updateAuthUI(store.state.user);

    store.subscribe((state, key, value) => {
        if(key === 'user') {
            updateAuthUI(value);
        }
    });

    const signOutBtn = document.getElementById('signOutBtn');
    if(signOutBtn) {
        signOutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            try { localStorage.removeItem('eleganceUser'); } catch(e) {}
            store.state.user = null; 
            showGlobalToast('You have been signed out.', 'success');
        });
    }

    // --- Other interactions (Scroll, Nav, etc.) ---
    const navbarShrink = () => {
        const mainNav = document.body.querySelector('#mainNav');
        if (!mainNav) return;
        if (window.scrollY === 0) {
            mainNav.classList.remove('navbar-shrink');
        } else {
            mainNav.classList.add('navbar-shrink');
        }
    };
    navbarShrink();
    document.addEventListener('scroll', navbarShrink);

    const scrollElements = document.querySelectorAll('.fade-in-scroll');
    const elementInView = (el, dividend = 1) => {
        const elementTop = el.getBoundingClientRect().top;
        return (elementTop <= (window.innerHeight || document.documentElement.clientHeight) / dividend);
    };
    const displayScrollElement = (element) => {
        element.classList.add('show-scroll');
        element.classList.remove('hidden-scroll');
    };
    const handleScrollAnimation = () => {
        scrollElements.forEach((el) => {
            if (elementInView(el, 1.25)) {
                displayScrollElement(el);
            }
        });
    };
    scrollElements.forEach(el => el.classList.add('hidden-scroll'));
    window.addEventListener('scroll', handleScrollAnimation);
    handleScrollAnimation();

    // --- Modals logic (Auth) ---
    let isRegistering = false;
    const nameFieldGroup = document.getElementById('nameFieldGroup');
    const signInTitle = document.getElementById('signInTitle');
    const signInSubmitBtn = document.getElementById('signInSubmitBtn');
    const regNameInput = document.getElementById('regName');
    const signInPrompt = document.getElementById('signInPrompt');
    const registerPrompt = document.getElementById('registerPrompt');
    
    const toggleAuthMode = () => {
        if(isRegistering) {
            nameFieldGroup.style.display = 'block';
            regNameInput.required = true;
            signInTitle.innerText = 'Create Account';
            signInSubmitBtn.innerText = 'Register';
            signInPrompt.classList.add('d-none');
            registerPrompt.classList.remove('d-none');
        } else {
            nameFieldGroup.style.display = 'none';
            regNameInput.required = false;
            signInTitle.innerText = 'Member Sign In';
            signInSubmitBtn.innerText = 'Sign In';
            signInPrompt.classList.remove('d-none');
            registerPrompt.classList.add('d-none');
        }
    };

    const showRegisterBtn = document.getElementById('showRegisterBtn');
    if(showRegisterBtn) {
        showRegisterBtn.addEventListener('click', (e) => {
            e.preventDefault();
            isRegistering = true;
            toggleAuthMode();
        });
    }

    const showSignInBtn = document.getElementById('showSignInBtn');
    if(showSignInBtn) {
        showSignInBtn.addEventListener('click', (e) => {
            e.preventDefault();
            isRegistering = false;
            toggleAuthMode();
        });
    }

    const signInForm = document.getElementById('signInForm');
    if(signInForm) {
        // Add instant validation feedback
        signInForm.querySelectorAll('input').forEach(input => {
            input.addEventListener('input', () => {
                if (input.value.trim() !== '') {
                    if (input.checkValidity()) {
                        input.classList.add('is-valid');
                        input.classList.remove('is-invalid');
                    } else {
                        input.classList.add('is-invalid');
                        input.classList.remove('is-valid');
                    }
                } else {
                    input.classList.remove('is-valid', 'is-invalid');
                }
            });
        });

        signInForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            if (!signInForm.checkValidity()) {
                e.stopPropagation();
                signInForm.classList.add('was-validated');
                return;
            }
            
            signInForm.classList.remove('was-validated');
            
            signInSubmitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing...';
            signInSubmitBtn.disabled = true;
            
            setTimeout(() => {
                const userEmail = document.getElementById('signInEmail').value;
                const userName = isRegistering ? regNameInput.value : userEmail.split('@')[0];
                
                const newUser = { email: userEmail, name: userName };
                try { localStorage.setItem('eleganceUser', JSON.stringify(newUser)); } catch(e) {}
                store.state.user = newUser; 
                
                const modal = bootstrap.Modal.getInstance(document.getElementById('signInModal'));
                modal.hide();
                signInForm.reset();
                signInForm.classList.remove('was-validated');
                signInForm.querySelectorAll('input').forEach(input => input.classList.remove('is-valid', 'is-invalid'));
                signInSubmitBtn.innerText = isRegistering ? 'Register' : 'Sign In';
                signInSubmitBtn.disabled = false;
                showGlobalToast(`Welcome back, ${userName}!`, 'success');
            }, 1000);
        });

        const signInModalEl = document.getElementById('signInModal');
        if (signInModalEl) {
            signInModalEl.addEventListener('hidden.bs.modal', () => {
                signInForm.reset();
                signInForm.classList.remove('was-validated');
                signInForm.querySelectorAll('input').forEach(input => input.classList.remove('is-valid', 'is-invalid'));
                if (isRegistering) {
                    isRegistering = false;
                    toggleAuthMode();
                }
            });
        }

    } // end of if(signInForm) block

    const bookingForm = document.getElementById('bookingForm');
    const bookingSuccess = document.getElementById('bookingSuccess');
    if(bookingForm) {
        bookingForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const btn = bookingForm.querySelector('button[type="submit"]');
            const dateVal = document.getElementById('date').value;
            const serviceSelect = document.getElementById('service');
            const serviceVal = serviceSelect.options[serviceSelect.selectedIndex].text;
            
            btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing...';
            btn.disabled = true;
            
            setTimeout(() => {
                document.getElementById('successDate').innerText = dateVal;
                document.getElementById('successService').innerText = serviceVal;
                
                bookingForm.classList.add('d-none');
                bookingSuccess.classList.remove('d-none');
                
                const toastEl = document.getElementById('appointmentToast');
                if (toastEl) {
                    const toast = new bootstrap.Toast(toastEl, { delay: 5000 });
                    toast.show();
                }
                
                btn.innerHTML = 'Confirm Appointment';
                btn.disabled = false;
            }, 1500);
        });

        const bookingModalEl = document.getElementById('bookingModal');
        if (bookingModalEl) {
            bookingModalEl.addEventListener('hidden.bs.modal', () => {
                bookingForm.reset();
                bookingForm.classList.remove('d-none');
                bookingSuccess.classList.add('d-none');
            });
        }
    }

    const checkoutForm = document.getElementById('checkoutForm');
    const checkoutSuccess = document.getElementById('checkoutSuccess');
    if(checkoutForm) {
        checkoutForm.querySelectorAll('input, select').forEach(input => {
            input.addEventListener('input', () => {
                if (input.value.trim() !== '') {
                    if (input.checkValidity()) {
                        input.classList.add('is-valid');
                        input.classList.remove('is-invalid');
                    } else {
                        input.classList.add('is-invalid');
                        input.classList.remove('is-valid');
                    }
                } else {
                    input.classList.remove('is-valid', 'is-invalid');
                }
            });
        });

        checkoutForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            if (!checkoutForm.checkValidity()) {
                e.stopPropagation();
                checkoutForm.classList.add('was-validated');
                return;
            }
            
            checkoutForm.classList.remove('was-validated');
            const btn = document.getElementById('checkoutSubmitBtn');
            btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing...';
            btn.disabled = true;
            
            setTimeout(() => {
                // Clear cart
                store.state.cart = [];
                window.renderCart();
                
                // Show success view
                checkoutForm.classList.add('d-none');
                checkoutSuccess.classList.remove('d-none');
                
                // Reset button
                btn.innerHTML = 'Pay Now';
                btn.disabled = false;
            }, 1500);
        });
    }

    // Bind data-click globally for elements outside of Components
    document.querySelectorAll('[data-click]').forEach(el => {
        el.addEventListener('click', (e) => {
            e.preventDefault();
            const methodName = el.getAttribute('data-click');
            if (typeof window[methodName] === 'function') {
                window[methodName](e, el);
            }
        });
    });

    // Payment Method Toggle Logic
    const paymentRadios = document.querySelectorAll('input[name="paymentMethod"]');
    const cardDetailsContainer = document.getElementById('cardDetailsContainer');
    const upiDetailsContainer = document.getElementById('upiDetailsContainer');
    const codContainer = document.getElementById('codContainer');
    const upiInput = document.getElementById('upiId');
    const cardInputs = [
        document.getElementById('cardName'),
        document.getElementById('cardNumber'),
        document.getElementById('cardExpiry'),
        document.getElementById('cardCvv')
    ];

    if(paymentRadios.length > 0) {
        paymentRadios.forEach(radio => {
            radio.addEventListener('change', (e) => {
                const method = e.target.value;
                
                // Hide everything first
                cardDetailsContainer.classList.add('d-none');
                if(upiDetailsContainer) upiDetailsContainer.classList.add('d-none');
                if(codContainer) codContainer.classList.add('d-none');
                
                // Remove required flags
                cardInputs.forEach(input => { if(input) input.required = false; });
                if(upiInput) upiInput.required = false;
                
                // Show selected
                if(method === 'card') {
                    cardDetailsContainer.classList.remove('d-none');
                    cardInputs.forEach(input => { if(input) input.required = true; });
                } else if(method === 'upi') {
                    if(upiDetailsContainer) upiDetailsContainer.classList.remove('d-none');
                    if(upiInput) upiInput.required = true;
                } else if(method === 'cod') {
                    if(codContainer) codContainer.classList.remove('d-none');
                }
            });
        });
    }
});

// Current active product for the modal
let currentProduct = null;

// Global functions for inline usage
window.openDetails = function(productId) {
    currentProduct = products.find(p => p.id === productId);
    if (currentProduct) {
        document.getElementById('modalProductName').innerText = currentProduct.name;
        
        const mainImg = document.getElementById('modalProductImage');
        mainImg.src = currentProduct.images ? currentProduct.images[0] : currentProduct.image;
        mainImg.style.opacity = 0;
        setTimeout(() => { mainImg.style.opacity = 1; }, 50); // slight fade effect
        
        document.getElementById('modalProductDesc').innerText = currentProduct.description;
        document.getElementById('modalProductPrice').innerText = formatPrice(currentProduct.price);
        
        // Render thumbnails
        const thumbsContainer = document.getElementById('modalThumbnails');
        if (currentProduct.images && currentProduct.images.length > 1) {
            let thumbsHtml = '';
            currentProduct.images.forEach((imgUrl, idx) => {
                thumbsHtml += `<img src="${imgUrl}" class="img-thumbnail thumbnail-btn cursor-pointer ${idx === 0 ? 'border-gold' : ''}" style="width: 60px; height: 60px; object-fit: cover; cursor: pointer;" onclick="changeModalImage(this, '${imgUrl}')">`;
            });
            thumbsContainer.innerHTML = thumbsHtml;
        } else {
            thumbsContainer.innerHTML = '';
        }
        
        const modal = new bootstrap.Modal(document.getElementById('productModal'));
        modal.show();
    }
};

window.changeModalImage = function(element, imgUrl) {
    const mainImg = document.getElementById('modalProductImage');
    mainImg.style.opacity = 0.5;
    setTimeout(() => {
        mainImg.src = imgUrl;
        mainImg.style.opacity = 1;
    }, 150);
    
    // Update active thumbnail border
    document.querySelectorAll('.thumbnail-btn').forEach(btn => btn.classList.remove('border-gold'));
    element.classList.add('border-gold');
};

window.bookFromProduct = function() {
    const productModalEl = document.getElementById('productModal');
    const productModal = bootstrap.Modal.getInstance(productModalEl);
    if (productModal) {
        productModal.hide();
    }
    
    const name = document.getElementById('modalProductName').innerText;
    document.getElementById('notes').value = `I am interested in viewing/fitting: ${name}`;
    
    setTimeout(() => {
        const bookingModal = new bootstrap.Modal(document.getElementById('bookingModal'));
        bookingModal.show();
    }, 400);
};

// Add to Cart / Wishlist Actions
document.getElementById('modalAddToCartBtn')?.addEventListener('click', () => {
    if(!currentProduct) return;
    store.state.cart = [...store.state.cart, currentProduct];
    window.showGlobalToast(`${currentProduct.name} added to cart!`, 'success');
});

document.getElementById('modalAddWishlistBtn')?.addEventListener('click', () => {
    if(!currentProduct) return;
    const exists = store.state.wishlist.find(p => p.id === currentProduct.id);
    if(!exists) {
        store.state.wishlist = [...store.state.wishlist, currentProduct];
        window.showGlobalToast(`${currentProduct.name} added to wishlist!`, 'danger');
    } else {
        window.showGlobalToast(`${currentProduct.name} is already in wishlist!`, 'info');
    }
});

// Cart and Wishlist Modals Logic
window.toggleCart = function() {
    window.renderCart();
    const cartOffcanvasEl = document.getElementById('cartOffcanvas');
    if(cartOffcanvasEl) {
        const offcanvas = new bootstrap.Offcanvas(cartOffcanvasEl);
        offcanvas.show();
    }
};

window.renderCart = function() {
    const container = document.getElementById('cartItemsContainer');
    const totalEl = document.getElementById('cartTotal');
    if(!container || !totalEl) return;
    
    const cart = store.state.cart;
    if(cart.length === 0) {
        container.innerHTML = '<p class="text-muted text-center mt-5 font-lato">Your cart is empty.</p>';
        totalEl.innerText = '₹0';
        return;
    }
    
    let html = '';
    let total = 0;
    cart.forEach((item, index) => {
        total += item.price;
        html += `
            <div class="d-flex align-items-center mb-3 pb-3 border-bottom">
                <img src="${item.images ? item.images[0] : item.image}" alt="${item.name}" class="img-thumbnail me-3" style="width: 60px; height: 60px; object-fit: cover;">
                <div class="flex-grow-1">
                    <h6 class="mb-1 font-playfair text-dark" style="font-size: 0.9rem;">${item.name}</h6>
                    <span class="text-gold font-lato fw-bold">${formatPrice(item.price)}</span>
                </div>
                <button class="btn btn-sm btn-outline-danger ms-2" onclick="removeFromCart(${index})"><i class="fas fa-trash"></i></button>
            </div>
        `;
    });
    
    container.innerHTML = html;
    totalEl.innerText = formatPrice(total);
};

window.removeFromCart = function(index) {
    const newCart = [...store.state.cart];
    newCart.splice(index, 1);
    store.state.cart = newCart;
    window.renderCart(); 
};

window.checkout = function() {
    if(store.state.cart.length === 0) return;
    
    // Hide cart offcanvas
    const cartOffcanvasEl = document.getElementById('cartOffcanvas');
    if(cartOffcanvasEl) {
        const offcanvas = bootstrap.Offcanvas.getInstance(cartOffcanvasEl);
        if(offcanvas) offcanvas.hide();
    }
    
    // Reset modal state
    const checkoutForm = document.getElementById('checkoutForm');
    const checkoutSuccess = document.getElementById('checkoutSuccess');
    if(checkoutForm && checkoutSuccess) {
        checkoutForm.reset();
        checkoutForm.classList.remove('d-none', 'was-validated');
        checkoutForm.querySelectorAll('input, select').forEach(input => input.classList.remove('is-valid', 'is-invalid'));
        checkoutSuccess.classList.add('d-none');
    }
    
    // Show checkout modal
    const checkoutModal = new bootstrap.Modal(document.getElementById('checkoutModal'));
    checkoutModal.show();
};

window.toggleWishlist = function() {
    window.renderWishlist();
    const wishlistOffcanvasEl = document.getElementById('wishlistOffcanvas');
    if(wishlistOffcanvasEl) {
        const offcanvas = new bootstrap.Offcanvas(wishlistOffcanvasEl);
        offcanvas.show();
    }
};

window.renderWishlist = function() {
    const container = document.getElementById('wishlistItemsContainer');
    if(!container) return;
    
    const wishlist = store.state.wishlist;
    if(wishlist.length === 0) {
        container.innerHTML = '<p class="text-muted text-center mt-5 font-lato">Your wishlist is empty.</p>';
        return;
    }
    
    let html = '';
    wishlist.forEach((item, index) => {
        html += `
            <div class="d-flex align-items-center mb-3 pb-3 border-bottom">
                <img src="${item.images ? item.images[0] : item.image}" alt="${item.name}" class="img-thumbnail me-3" style="width: 60px; height: 60px; object-fit: cover;">
                <div class="flex-grow-1">
                    <h6 class="mb-1 font-playfair text-dark" style="font-size: 0.9rem;">${item.name}</h6>
                    <span class="text-gold font-lato fw-bold">${formatPrice(item.price)}</span>
                </div>
                <div class="d-flex flex-column gap-2 ms-2">
                    <button class="btn btn-sm btn-outline-dark" onclick="moveToCart(${index})" title="Move to Cart"><i class="fas fa-cart-plus"></i></button>
                    <button class="btn btn-sm btn-outline-danger" onclick="removeFromWishlist(${index})" title="Remove"><i class="fas fa-trash"></i></button>
                </div>
            </div>
        `;
    });
    
    container.innerHTML = html;
};

window.removeFromWishlist = function(index) {
    const newWishlist = [...store.state.wishlist];
    newWishlist.splice(index, 1);
    store.state.wishlist = newWishlist;
    window.renderWishlist(); 
};

window.moveToCart = function(index) {
    const item = store.state.wishlist[index];
    store.state.cart = [...store.state.cart, item];
    window.showGlobalToast(`${item.name} added to cart!`, 'success');
    window.removeFromWishlist(index);
};
