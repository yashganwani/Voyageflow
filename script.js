// Function to show/hide page containers
function navigateTo(pageId) {
    const pages = document.querySelectorAll('.page-container');
    pages.forEach(page => {
        page.classList.remove('active');
    });
    const activePage = document.getElementById(pageId);
    if (activePage) {
        activePage.classList.add('active');
    }
}

// Global Modal variables
let successModal, confirmModal;
let closeSuccessBtn, closeConfirmBtn;

// Runs when the page content is loaded
document.addEventListener('DOMContentLoaded', () => {
    // Get Modal elements
    successModal = document.getElementById('success-modal');
    confirmModal = document.getElementById('confirm-modal');
    closeSuccessBtn = document.getElementById('close-success-modal');
    closeConfirmBtn = document.getElementById('close-confirm-modal');

    // Setup all event listeners
    setupModalListeners();
    setupPage1Validation(); 
    setupPage3Calculator(); 
    setupPage2Buttons(); 

    // Start on the registration page
    navigateTo('page-registration');
});

// Sets up click listeners for modals (close button, outside click)
function setupModalListeners() {
    const hideAllModals = () => {
        if (successModal) successModal.style.display = 'none';
        if (confirmModal) confirmModal.style.display = 'none';
    };

    if (closeSuccessBtn) {
        closeSuccessBtn.onclick = hideAllModals;
    }
    if (closeConfirmBtn) {
        closeConfirmBtn.onclick = hideAllModals;
    }

    window.onclick = function(event) {
        if (event.target == successModal || event.target == confirmModal) {
            hideAllModals();
        }
    }
}

// --- PAGE 1: Interactive Form Validation ---
function setupPage1Validation() {
    const form = document.getElementById('registration-form');
    if (!form) return; // Stop if form doesn't exist

    const allInputs = form.querySelectorAll('input');

    // Helper to show an error message
    function showError(input, message) {
        const errorSpan = document.getElementById(input.id + '-error');
        if (errorSpan) {
            errorSpan.textContent = message;
            errorSpan.style.display = 'block';
        }
        input.classList.add('invalid');
        input.classList.remove('valid');
    }

    // Helper to show a success state (green border)
    function showSuccess(input) {
        const errorSpan = document.getElementById(input.id + '-error');
        if (errorSpan) {
            errorSpan.style.display = 'none';
        }
        input.classList.remove('invalid');
        input.classList.add('valid');
    }

    // Main validation logic for a single field
    function validateField(input) {
        if (!input) return true; 
        const value = input.value.trim();
        let isValid = true;
        let errorMessage = '';

        // If field is not required and is empty, it's valid
        if (!input.required && value === '') {
            input.classList.remove('invalid', 'valid');
            const errorSpan = document.getElementById(input.id + '-error');
            if (errorSpan) errorSpan.style.display = 'none';
            return true;
        }

        // Validation rules
        switch(input.id) {
            case 'name':
                if (value.length < 3) {
                    isValid = false;
                    errorMessage = 'Full name must be at least 3 characters.';
                }
                break;
            case 'email':
                if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
                    isValid = false;
                    errorMessage = 'Please enter a valid email address.';
                }
                break;
            case 'phone':
                if (!/^\d{10}$/.test(value)) {
                    isValid = false;
                    errorMessage = 'Phone number must be exactly 10 digits.';
                }
                break;
            case 'pin':
                if (!/^\d{6}$/.test(value)) {
                    isValid = false;
                    errorMessage = 'PIN code must be exactly 6 digits.';
                }
                break;
            case 'address': // Optional field
                if (value !== '' && value.length < 10) {
                    isValid = false;
                    errorMessage = 'Address must be at least 10 characters.';
                }
                break;
        }

        if (isValid) {
            showSuccess(input);
        } else {
            showError(input, errorMessage);
        }
        return isValid;
    }

    // Add 'blur' (focus lost) listener for real-time validation
    allInputs.forEach(input => {
        input.addEventListener('blur', () => {
            validateField(input);
        });
    });

    // Final check on form submit
    form.addEventListener('submit', function(event) {
        event.preventDefault();
        
        let isFormValid = true;
        form.querySelectorAll('input[required]').forEach(input => {
            if (!validateField(input)) {
                isFormValid = false;
            }
        });
        
        // Also validate optional fields if they are filled
        validateField(document.getElementById('address'));

        if (isFormValid) {
            if (successModal) successModal.style.display = 'block'; 
            setTimeout(() => {
                if (successModal) successModal.style.display = 'none';
                navigateTo('page-blog');
            }, 2000);
        }
    });
}
// --- END OF PAGE 1 LOGIC ---


// Global function to update price (callable from Page 2 & 3)
function updateTotalPrice() {
    const options = document.querySelectorAll('.calc-option');
    const totalPriceSpan = document.getElementById('total-price');
    const confirmBtn = document.getElementById('confirm-booking-btn');

    let currentTotal = 0;
    options.forEach(option => {
        if (option.checked) {
            currentTotal += Number(option.dataset.price); 
        }
    });

    if (totalPriceSpan) {
        totalPriceSpan.textContent = currentTotal;
        // Price pulse animation
        totalPriceSpan.classList.add('price-updated');
        setTimeout(() => {
            totalPriceSpan.classList.remove('price-updated');
        }, 400);
    }

    // Enable/disable confirm button based on price
    if (confirmBtn) {
        confirmBtn.disabled = (currentTotal <= 0);
    }
}

// --- PAGE 3: Calculator Logic ---
function setupPage3Calculator() {
    const options = document.querySelectorAll('.calc-option');
    const confirmBtn = document.getElementById('confirm-booking-btn');

    if (confirmBtn) {
        confirmBtn.disabled = true; 
    }

    options.forEach(option => {
        option.addEventListener('change', updateTotalPrice);
    });

    if (confirmBtn) {
        confirmBtn.addEventListener('click', () => {
            if (confirmModal) confirmModal.style.display = 'block'; 
            setTimeout(() => {
                if (confirmModal) confirmModal.style.display = 'none';
                navigateTo('page-confirmation');
            }, 2000);
        });
    }
}

// --- PAGE 2: 'Select Trip' Button Logic ---
function setupPage2Buttons() {
    document.querySelectorAll('.btn-select-trip').forEach(button => {
        button.addEventListener('click', (event) => {
            const priceToSelect = event.target.dataset.price;
            
            // Reset all calculator options
            document.querySelectorAll('#page-calculator .calc-option').forEach(cb => {
                cb.checked = false;
            });
            
            // Find and check the matching option on Page 3
            const targetOption = document.querySelector('#page-calculator .calc-option[data-price="' + priceToSelect + '"]');
            if (targetOption) {
                targetOption.checked = true;
            }
            
            // Go to Page 3 and update the price
            navigateTo('page-calculator');
            updateTotalPrice();
        });
    });
}

// --- RESET FUNCTION (for 'Start Over' button) ---
function resetAndStartOver() {
    const form = document.getElementById('registration-form');
    if (form) {
        form.reset();
        // Clear all validation styles
        form.querySelectorAll('input').forEach(input => {
            input.classList.remove('valid', 'invalid');
        });
    }
    
    // Hide all error messages
    document.querySelectorAll('.error-message').forEach(span => {
        if (span) span.style.display = 'none';
    });
    
    // Uncheck all calculator options
    document.querySelectorAll('.calc-option').forEach(cb => {
        cb.checked = false;
    });
    
    // Reset price to 0 and disable button
    updateTotalPrice(); 
    
    // Go back to Page 1
    navigateTo('page-registration');
}