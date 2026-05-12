(function() {
    'use strict';
    
    const $ = (selector) => document.querySelector(selector);
    const $$ = (selector) => document.querySelectorAll(selector);
    
    let needHelpSelected = false;
    let cartItems = [];
    
    const lengthPrices = {
        short: 799,
        medium: 1400,
        long: 1700
    };
    
    const lengthNames = {
        short: 'Short (15-30 sec)',
        medium: 'Medium (30-60 sec)',
        long: 'Long (60-120 sec)'
    };
    
    // Update cart display
    const updateCartDisplay = () => {
        const cartContainer = $('#cartItems');
        const cartSummary = $('#cartSummary');
        const totalVideosSpan = $('#totalVideosCount');
        const grandTotalSpan = $('#grandTotal');
        const cartDataInput = $('#cartData');
        
        console.log('Updating cart display. Cart items:', cartItems);
        
        let totalVideos = cartItems.length;
        let grandTotal = 0;
        
        cartItems.forEach(item => {
            grandTotal += item.price;
        });
        
        console.log('Total videos:', totalVideos, 'Grand total:', grandTotal);
        
        // Update payment deposit amounts
        updatePaymentDeposit(grandTotal);
        
        if (totalVideos === 0) {
            console.log('Cart is empty, showing empty cart message');
            cartContainer.innerHTML = `
                <div class="empty-cart">
                    <i class="fas fa-shopping-cart"></i>
                            <p>Your cart is empty</p>
                            <p style="font-size: 0.85rem;">Click "Start Your Project" below to start building your package</p>
                        </div>
            `;
            cartSummary.style.display = 'none';
            if (cartDataInput) cartDataInput.value = '';
            return;
        }
        
        cartSummary.style.display = 'block';
        if (totalVideosSpan) totalVideosSpan.textContent = totalVideos;
        if (grandTotalSpan) grandTotalSpan.textContent = `${grandTotal} EGP`;
        if (cartDataInput) cartDataInput.value = JSON.stringify(cartItems);
        
        // Build cart items HTML
        let cartHtml = '';
        cartItems.forEach((item, index) => {
            cartHtml += `
                <div class="cart-item" data-index="${index}" data-label="Video ${index + 1}">
                    <div class="cart-item-service">${item.service}</div>
                    <div class="cart-item-length">${item.lengthName}</div>
                    <div class="cart-item-team">
                        <img src="images/${item.team.toLowerCase().replace('-', '')}.jpeg" alt="${item.team}" class="cart-team-avatar" onerror="this.style.display='none'">
                        <span>${item.team}</span>
                    </div>
                    <div class="cart-item-price">${item.price} EGP</div>
                    <button type="button" class="delete-item-btn" data-index="${index}">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            `;
        });
        cartContainer.innerHTML = cartHtml;
        
        // Add delete event listeners
        $$('.delete-item-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const index = parseInt(btn.getAttribute('data-index'));
                cartItems.splice(index, 1);
                updateCartDisplay();
            });
        });
    };
    
    // Update payment deposit amounts
    const updatePaymentDeposit = (grandTotal) => {
        const totalPriceElement = $('#totalPrice');
        const depositAmountElement = $('#depositAmount');
        const remainingAmountElement = $('#remainingAmount');
        
        if (totalPriceElement) totalPriceElement.textContent = `${grandTotal} EGP`;
        
        const depositAmount = Math.round(grandTotal * 0.5);
        const remainingAmount = grandTotal - depositAmount;
        
        if (depositAmountElement) depositAmountElement.textContent = `${depositAmount} EGP`;
        if (remainingAmountElement) remainingAmountElement.textContent = `${remainingAmount} EGP`;
    };
    
    // Validate payment form
    const validatePaymentForm = () => {
        const cardNumber = $('#cardNumber').value.trim();
        const cardName = $('#cardName').value.trim();
        const expiryDate = $('#expiryDate').value.trim();
        const cvv = $('#cvv').value.trim();
        
        // Validate card number (basic check for 16 digits)
        const cardNumberClean = cardNumber.replace(/\s/g, '');
        if (!cardNumberClean || cardNumberClean.length !== 16 || !/^\d+$/.test(cardNumberClean)) {
            showFormMessage('Please enter a valid 16-digit card number', 'error');
            return false;
        }
        
        // Validate cardholder name
        if (!cardName || cardName.length < 3) {
            showFormMessage('Please enter the cardholder name', 'error');
            return false;
        }
        
        // Validate expiry date (MM/YY format)
        if (!expiryDate || !/^\d{2}\/\d{2}$/.test(expiryDate)) {
            showFormMessage('Please enter a valid expiry date (MM/YY)', 'error');
            return false;
        }
        
        // Check if expiry date is in the future
        const [month, year] = expiryDate.split('/');
        const expiry = new Date(2000 + parseInt(year), parseInt(month) - 1);
        const now = new Date();
        if (expiry < now) {
            showFormMessage('Card has expired. Please use a valid card', 'error');
            return false;
        }
        
        // Validate CVV
        if (!cvv || !/^\d{3,4}$/.test(cvv)) {
            showFormMessage('Please enter a valid CVV (3 or 4 digits)', 'error');
            return false;
        }
        
        return true;
    };
    
    // Format card number input
    const initCardFormatting = () => {
        const cardNumberInput = $('#cardNumber');
        const expiryDateInput = $('#expiryDate');
        
        if (cardNumberInput) {
            cardNumberInput.addEventListener('input', function(e) {
                let value = e.target.value.replace(/\s/g, '');
                let formattedValue = value.match(/.{1,4}/g)?.join(' ') || value;
                e.target.value = formattedValue;
            });
        }
        
        if (expiryDateInput) {
            expiryDateInput.addEventListener('input', function(e) {
                let value = e.target.value.replace(/\D/g, '');
                if (value.length >= 2) {
                    value = value.slice(0, 2) + '/' + value.slice(2, 4);
                }
                e.target.value = value;
            });
        }
    };
    
    // Show Add Video Modal
    const showAddVideoModal = () => {
        const modal = $('#videoModal');
        if (modal) {
            // Reset selects
            $('#modalService').value = '';
            $('#modalLength').value = '';
            $('#modalTeam').value = '';
            modal.classList.add('active');
            document.body.style.overflow = 'hidden';
        }
    };
    
    const hideAddVideoModal = () => {
        const modal = $('#videoModal');
        if (modal) {
            modal.classList.remove('active');
            document.body.style.overflow = '';
        }
    };
    
    // Add video to cart
    const addVideoToCart = () => {
        const service = $('#modalService').value;
        const lengthValue = $('#modalLength').value;
        const team = $('#modalTeam').value;
        
        console.log('Adding to cart - Service:', service, 'Length:', lengthValue, 'Team:', team);
        
        if (!service || !lengthValue || !team) {
            alert('Please select all options before adding to cart');
            return;
        }
        
        const lengthOption = $('#modalLength option:checked');
        const price = parseInt(lengthOption.getAttribute('data-price'));
        const lengthName = lengthNames[lengthValue];
        
        const newItem = {
            service: service,
            length: lengthValue,
            lengthName: lengthName,
            team: team,
            price: price
        };
        
        console.log('New item to add:', newItem);
        
        cartItems.push(newItem);
        
        console.log('Cart items after push:', cartItems);
        
        updateCartDisplay();
        hideAddVideoModal();
    };
    
    const initCharCounter = () => {
        const textarea = $('#project-description');
        const charCount = $('#charCount');
        
        if (!textarea || !charCount) return;
        
        textarea.addEventListener('input', () => {
            let length = textarea.value.length;
            
            if (length > 1000) {
                textarea.value = textarea.value.substring(0, 1000);
                length = 1000;
            }
            
            charCount.textContent = length;
            charCount.style.color = length > 900 ? '#ff6b35' : '#495057';
        });
    };
    
    // Show Success Modal
    const showSuccessModal = (message) => {
        const modal = $('#successModal');
        const modalMessage = $('#modalMessage');
        
        if (modalMessage) {
            modalMessage.textContent = message;
        }
        
        if (modal) {
            modal.classList.add('active');
            document.body.style.overflow = 'hidden';
        }
    };
    
    // Close Success Modal and redirect to home
    const closeSuccessModal = () => {
        const modal = $('#successModal');
        if (modal) {
            modal.classList.remove('active');
            document.body.style.overflow = '';
            window.location.href = 'index.html';
        }
    };
    
    // Need Help Button
    const initNeedHelpButton = () => {
        const needHelpBtn = $('#needHelpBtn');
        const textarea = $('#project-description');
        const helpMessage = $('#helpMessage');
        
        if (!needHelpBtn) return;
        
        needHelpBtn.addEventListener('click', function() {
            needHelpSelected = true;
            
            const autoMessage = "I don't have a script ready. Please contact me to help create the perfect script for my marketing campaign.";
            textarea.value = autoMessage;
            
            const inputEvent = new Event('input', { bubbles: true });
            textarea.dispatchEvent(inputEvent);
            
            helpMessage.style.display = 'flex';
            
            needHelpBtn.innerHTML = '<i class="fas fa-check"></i><span>Help Requested!</span>';
            needHelpBtn.style.background = '#28a745';
            needHelpBtn.style.borderColor = '#28a745';
            needHelpBtn.style.color = 'white';
            needHelpBtn.disabled = true;
            
            needHelpBtn.scrollIntoView({ behavior: 'smooth', block: 'center' });
            
            setTimeout(() => {
                if (helpMessage) {
                    helpMessage.style.opacity = '0';
                    setTimeout(() => {
                        helpMessage.style.display = 'none';
                        helpMessage.style.opacity = '1';
                    }, 500);
                }
            }, 5000);
        });
    };
    
    const initCustomForm = () => {
        const form = $('#customPackageForm');
        const formMessage = $('#formMessage');
        const addVideoBtn = $('#addVideoBtn');
        const confirmAddBtn = $('#confirmAddBtn');
        const cancelModalBtn = $('#cancelModalBtn');
        const closeModalBtn = $('#closeModalBtn');
        const closeSuccessModalBtn = $('#closeSuccessModalBtn');
        
        if (addVideoBtn) {
            addVideoBtn.addEventListener('click', showAddVideoModal);
        }
        
        if (confirmAddBtn) {
            confirmAddBtn.addEventListener('click', addVideoToCart);
        }
        
        if (cancelModalBtn) {
            cancelModalBtn.addEventListener('click', hideAddVideoModal);
        }
        
        if (closeModalBtn) {
            closeModalBtn.addEventListener('click', hideAddVideoModal);
        }
        
        if (closeSuccessModalBtn) {
            closeSuccessModalBtn.addEventListener('click', closeSuccessModal);
        }
        
        // Close modals when clicking outside
        window.addEventListener('click', (e) => {
            const videoModal = $('#videoModal');
            const successModal = $('#successModal');
            if (e.target === videoModal) {
                hideAddVideoModal();
            }
            if (e.target === successModal) {
                closeSuccessModal();
            }
        });
        
        if (!form) return;
        
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const formData = new FormData(form);
            let description = formData.get('project-description');
            const name = formData.get('name');
            const email = formData.get('email');
            
            if (cartItems.length === 0) {
                showFormMessage('Please add at least one video to your package', 'error');
                return;
            }
            
            // Validate payment form
            if (!validatePaymentForm()) {
                return;
            }
            
            if (!description || description.trim().length < 20) {
                if (needHelpSelected) {
                    description = description || "User needs help with script. Will be contacted by agency.";
                } else {
                    showFormMessage('Please provide more details about your project (at least 20 characters) or click "Don\'t have a script? We\'ll help you!"', 'error');
                    return;
                }
            }
            
            if (!name || name.trim().length < 2) {
                showFormMessage('Please enter your full name', 'error');
                return;
            }
            
            if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                showFormMessage('Please enter a valid email address', 'error');
                return;
            }
            
            const submitBtn = form.querySelector('button[type="submit"]');
            const originalText = submitBtn.innerHTML;
            submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> <span>Submitting...</span>';
            submitBtn.disabled = true;
            
            let grandTotal = 0;
            cartItems.forEach(item => {
                grandTotal += item.price;
            });
            
            console.log('Custom Package Request:', {
                cartItems: cartItems,
                totalVideos: cartItems.length,
                totalAmount: grandTotal,
                needHelpWithScript: needHelpSelected,
                description: description,
                name: name,
                email: email,
                company: formData.get('company'),
                phone: formData.get('phone')
            });
            
            setTimeout(() => {
                let grandTotal = 0;
                cartItems.forEach(item => {
                    grandTotal += item.price;
                });
                
                const depositAmount = Math.round(grandTotal * 0.5);
                
                let successMessage = `Thank you! Your custom package request has been submitted successfully. Total: ${grandTotal} EGP for ${cartItems.length} video/s. Deposit of ${depositAmount} EGP has been processed. We'll contact you within 24 hours.`;
                if (needHelpSelected) {
                    successMessage = `Thank you! We received your request. Your deposit of ${depositAmount} EGP has been processed. Our team will contact you within 24 hours to help create the perfect script for your campaign! Total: ${grandTotal} EGP for ${cartItems.length} video(s).`;
                }
                
                showSuccessModal(successMessage);
                
                form.reset();
                const charCount = $('#charCount');
                if (charCount) charCount.textContent = '0';
                submitBtn.innerHTML = originalText;
                submitBtn.disabled = false;
                needHelpSelected = false;
                cartItems = [];
                updateCartDisplay();
                
                const needHelpBtn = $('#needHelpBtn');
                const helpMessage = $('#helpMessage');
                if (needHelpBtn) {
                    needHelpBtn.innerHTML = '<i class="fas fa-question-circle"></i><span>Don\'t have a script? We\'ll help you!</span>';
                    needHelpBtn.style.background = 'transparent';
                    needHelpBtn.style.borderColor = 'var(--accent-color, #ff6b35)';
                    needHelpBtn.style.color = 'var(--accent-color, #ff6b35)';
                    needHelpBtn.disabled = false;
                }
                if (helpMessage) {
                    helpMessage.style.display = 'none';
                }
            }, 2000);
        });
        
        function showFormMessage(message, type) {
            formMessage.textContent = message;
            formMessage.className = `form-message ${type}`;
            formMessage.style.display = 'block';
            
            setTimeout(() => {
                formMessage.className = 'form-message';
                formMessage.textContent = '';
                formMessage.style.display = 'none';
            }, 5000);
        }
    };
    
    const init = () => {
        initCharCounter();
        initNeedHelpButton();
        initCustomForm();
        initCardFormatting();
        updateCartDisplay();
    };
    
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();