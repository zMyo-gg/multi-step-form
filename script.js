// =====================================
// STATE MANAGEMENT
// =====================================

const formState = {
    currentStep: 1,
    name: '',
    email: '',
    phone: '',
    plan: 'arcade',
    isYearly: false,
    addons: [],
    planPrice: { monthly: 9, yearly: 90 }
};

// =====================================
// INITIALIZATION
// =====================================

document.addEventListener('DOMContentLoaded', () => {
    initializeEventListeners();
    renderStep(1);
    selectPlanCard('arcade');
});

function initializeEventListeners() {
    // Plan cards
    document.querySelectorAll('.plan-card').forEach(card => {
        card.addEventListener('click', () => {
            selectPlanCard(card.dataset.plan);
        });
    });

    // Add-on cards
    document.querySelectorAll('.addon-card').forEach(card => {
        card.addEventListener('click', () => {
            toggleAddon(card);
        });
    });

    // Form inputs
    document.getElementById('name').addEventListener('input', (e) => {
        formState.name = e.target.value;
        clearError('name');
    });

    document.getElementById('email').addEventListener('input', (e) => {
        formState.email = e.target.value;
        clearError('email');
    });

    document.getElementById('phone').addEventListener('input', (e) => {
        formState.phone = e.target.value;
        clearError('phone');
    });
}

// =====================================
// STEP NAVIGATION
// =====================================

function nextStep(currentStep) {
    if (currentStep === 1) {
        if (validateStep1()) {
            goToStep(2);
        }
    } else if (currentStep === 2) {
        goToStep(3);
    } else if (currentStep === 3) {
        goToStep(4);
        updateSummary();
    }
}

function prevStep(currentStep) {
    goToStep(currentStep - 1);
}

function goToStep(stepNumber) {
    // Hide current step
    document.getElementById(`step-${formState.currentStep}`).classList.remove('active');

    // Update sidebar
    document.querySelectorAll('.step').forEach(step => {
        step.classList.remove('active');
    });

    // Show new step
    formState.currentStep = stepNumber;
    document.getElementById(`step-${stepNumber}`).classList.add('active');
    document.querySelector(`.step[data-step="${stepNumber}"]`)?.classList.add('active');
}

function renderStep(stepNumber) {
    goToStep(stepNumber);
}

// =====================================
// VALIDATION
// ===================================== 

function validateStep1() {
    let isValid = true;

    // Validate Name
    if (!formState.name.trim()) {
        showError('name', 'This field is required');
        isValid = false;
    } else {
        clearError('name');
    }

    // Validate Email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formState.email.trim()) {
        showError('email', 'This field is required');
        isValid = false;
    } else if (!emailRegex.test(formState.email)) {
        showError('email', 'Please enter a valid email');
        isValid = false;
    } else {
        clearError('email');
    }

    // Validate Phone
    if (!formState.phone.trim()) {
        showError('phone', 'This field is required');
        isValid = false;
    } else if (!/^[+\d\s()-]+$/.test(formState.phone)) {
        showError('phone', 'Please enter a valid phone number');
        isValid = false;
    } else {
        clearError('phone');
    }

    return isValid;
}

function showError(fieldId, message) {
    const field = document.getElementById(fieldId);
    const errorElement = document.getElementById(`${fieldId}-error`);

    field.classList.add('error');
    errorElement.textContent = message;
}

function clearError(fieldId) {
    const field = document.getElementById(fieldId);
    const errorElement = document.getElementById(`${fieldId}-error`);

    field.classList.remove('error');
    errorElement.textContent = '';
}

// =====================================
// PLAN SELECTION
// ===================================== 

function selectPlanCard(plan) {
    formState.plan = plan;

    // Update UI
    document.querySelectorAll('.plan-card').forEach(card => {
        const checkbox = card.querySelector('input');
        checkbox.checked = card.dataset.plan === plan;
    });

    updatePlanPrices();
}

function updatePlanPrices() {
    const plans = {
        arcade: { monthly: 9, yearly: 90 },
        advanced: { monthly: 12, yearly: 120 },
        pro: { monthly: 15, yearly: 150 }
    };

    formState.planPrice = plans[formState.plan];
    updatePricesDisplay();
    updateSummary();
}

function updatePricesDisplay() {
    const period = formState.isYearly ? 'yearly' : 'monthly';
    const price = formState.planPrice[period];

    // Update plan cards
    document.querySelectorAll('.plan-card').forEach(card => {
        const priceElement = card.querySelector('.price-amount');
        const period = formState.isYearly ? 'yearly' : 'monthly';

        if (formState.isYearly) {
            priceElement.textContent = card.dataset.priceYearly;
            card.querySelector('.price').textContent = `$${card.dataset.priceYearly}/yr`;
        } else {
            priceElement.textContent = card.dataset.priceMonthly;
            card.querySelector('.price').textContent = `$${card.dataset.priceMonthly}/mo`;
        }
    });

    // Update add-ons
    document.querySelectorAll('.addon-card').forEach(card => {
        const priceElement = card.querySelector('.price-amount');

        if (formState.isYearly) {
            priceElement.textContent = card.dataset.priceYearly;
            card.querySelector('.addon-price').innerHTML = `+$<span class="price-amount">${card.dataset.priceYearly}</span>/yr`;
        } else {
            priceElement.textContent = card.dataset.priceMonthly;
            card.querySelector('.addon-price').innerHTML = `+$<span class="price-amount">${card.dataset.priceMonthly}</span>/mo`;
        }
    });
}

// =====================================
// BILLING TOGGLE
// ===================================== 

function toggleBilling() {
    const toggle = document.getElementById('billing-toggle');
    formState.isYearly = toggle.checked;

    // Update monthly/yearly labels
    const monthlyLabel = document.getElementById('monthly-label');
    const yearlyLabel = document.getElementById('yearly-label');

    if (formState.isYearly) {
        monthlyLabel.style.color = 'var(--color-grey-500)';
        yearlyLabel.style.color = 'var(--color-blue-950)';
        yearlyLabel.style.fontWeight = '700';
    } else {
        monthlyLabel.style.color = 'var(--color-blue-950)';
        monthlyLabel.style.fontWeight = '700';
        yearlyLabel.style.color = 'var(--color-grey-500)';
        yearlyLabel.style.fontWeight = '400';
    }

    updatePricesDisplay();
    updateSummary();
}

// =====================================
// ADD-ONS MANAGEMENT
// ===================================== 

function toggleAddon(card) {
    const checkbox = card.querySelector('input');
    const addonId = card.dataset.addon;

    if (checkbox.checked) {
        checkbox.checked = false;
        formState.addons = formState.addons.filter(a => a !== addonId);
    } else {
        checkbox.checked = true;
        formState.addons.push(addonId);
    }

    updateSummary();
}

// =====================================
// SUMMARY UPDATE
// ===================================== 

function updateSummary() {
    updatePlanSummary();
    updateAddonsSummary();
    updateTotalPrice();
}

function updatePlanSummary() {
    const planNames = {
        arcade: 'Arcade',
        advanced: 'Advanced',
        pro: 'Pro'
    };

    const periodText = formState.isYearly ? 'Yearly' : 'Monthly';
    const period = formState.isYearly ? 'yearly' : 'monthly';
    const price = formState.planPrice[period];

    document.getElementById('summary-plan-name').textContent = 
        `${planNames[formState.plan]} (${periodText})`;
    document.getElementById('summary-plan-price').textContent = 
        `$${price}/${formState.isYearly ? 'yr' : 'mo'}`;
}

function updateAddonsSummary() {
    const addonsContainer = document.getElementById('summary-addons');
    addonsContainer.innerHTML = '';

    if (formState.addons.length === 0) {
        addonsContainer.innerHTML = '';
        return;
    }

    const addonNames = {
        'online-service': 'Online service',
        'larger-storage': 'Larger storage',
        'customizable-profile': 'Customizable profile'
    };

    formState.addons.forEach(addonId => {
        const card = document.querySelector(`[data-addon="${addonId}"]`);
        const price = formState.isYearly ? 
            card.dataset.priceYearly : 
            card.dataset.priceMonthly;

        const addonItem = document.createElement('div');
        addonItem.className = 'summary-addon-item';
        addonItem.innerHTML = `
            <span>${addonNames[addonId]}</span>
            <span>+$${price}/${formState.isYearly ? 'yr' : 'mo'}</span>
        `;
        addonsContainer.appendChild(addonItem);
    });
}

function updateTotalPrice() {
    let total = formState.planPrice[formState.isYearly ? 'yearly' : 'monthly'];

    formState.addons.forEach(addonId => {
        const card = document.querySelector(`[data-addon="${addonId}"]`);
        const price = parseInt(formState.isYearly ? 
            card.dataset.priceYearly : 
            card.dataset.priceMonthly);
        total += price;
    });

    const period = formState.isYearly ? 'year' : 'month';
    const periodLabel = formState.isYearly ? 'yr' : 'mo';

    document.getElementById('total-period').textContent = period;
    document.getElementById('total-price').textContent = `$${total}/${periodLabel}`;
}

// =====================================
// CONFIRMATION
// ===================================== 

function confirmOrder() {
    goToStep(5);
}
