// Current user state (restored from localStorage when available)
const USER_STORAGE_KEY = 'agriconnectUser';
let currentUser = {
    type: null,
    name: '',
    email: ''
};

try {
    const savedUser = localStorage.getItem(USER_STORAGE_KEY);
    if (savedUser) {
        const parsed = JSON.parse(savedUser);
        if (parsed && typeof parsed === 'object') {
            currentUser = {
                type: parsed.type || null,
                name: parsed.name || '',
                email: parsed.email || ''
            };
        }
    }
} catch {
    // Ignore malformed stored session data
}

let loginRedirectTimer = null;

// Language translations
const translations = {
    en: {
        welcome: "Welcome to AgriConnect",
        chooseRole: "Choose your role to continue",
        farmer: "Farmer",
        farmerDesc: "Join the farming community, get expert advice, and buy quality products",
        shopkeeper: "Shopkeeper",
        shopkeeperDesc: "Sell agricultural products and manage your business efficiently",
        loginFarmer: "Login as Farmer",
        loginShopkeeper: "Login as Shopkeeper",
        back: "Back",
        farmerLogin: "Farmer Login",
        shopkeeperLogin: "Shopkeeper Login",
        emailAddress: "Email Address",
        businessEmail: "Business Email",
        password: "Password",
        enterEmail: "Enter your email",
        enterBusinessEmail: "Enter your business email",
        enterPassword: "Enter your password",
        loginSuccess: "Login successful! Redirecting to dashboard...",
        farmerDashboard: "Farmer Dashboard",
        welcomeDashboard: "Welcome to your agricultural community hub",
        community: "Community",
        weather: "Weather",
        trendingCrops: "Trending Crops",
        marketplace: "Marketplace",
        shopkeeperDashboard: "Shopkeeper Dashboard",
        manageBusiness: "Manage your agricultural business and connect with farmers",
        overview: "Overview",
        myProducts: "My Products",
        orders: "Orders",
        myProfile: "My Profile",
        settings: "Settings",
        notifications: "Notifications",
        helpSupport: "Help & Support",
        logout: "Logout"
    },
    hi: {
        welcome: "AgriConnect में आपका स्वागत है",
        chooseRole: "जारी रखने के लिए अपनी भूमिका चुनें",
        farmer: "किसान",
        farmerDesc: "कृषि समुदाय में शामिल हों, विशेषज्ञ सलाह प्राप्त करें, और गुणवत्तापूर्ण उत्पाद खरीदें",
        shopkeeper: "दुकानदार",
        shopkeeperDesc: "कृषि उत्पाद बेचें और अपने व्यवसाय को कुशलतापूर्वक प्रबंधित करें",
        loginFarmer: "किसान के रूप में लॉगिन करें",
        loginShopkeeper: "दुकानदार के रूप में लॉगिन करें",
        back: "वापस",
        farmerLogin: "किसान लॉगिन",
        shopkeeperLogin: "दुकानदार लॉगिन",
        emailAddress: "ईमेल पता",
        businessEmail: "व्यवसाय ईमेल",
        password: "पासवर्ड",
        enterEmail: "अपना ईमेल दर्ज करें",
        enterBusinessEmail: "अपना व्यवसाय ईमेल दर्ज करें",
        enterPassword: "अपना पासवर्ड दर्ज करें",
        loginSuccess: "लॉगिन सफल! डैशबोर्ड पर पुनर्निर्देशित किया जा रहा है...",
        farmerDashboard: "किसान डैशबोर्ड",
        welcomeDashboard: "अपने कृषि समुदाय हब में आपका स्वागत है",
        community: "समुदाय",
        weather: "मौसम",
        trendingCrops: "ट्रेंडिंग फसलें",
        marketplace: "बाज़ार",
        shopkeeperDashboard: "दुकानदार डैशबोर्ड",
        manageBusiness: "अपने कृषि व्यवसाय को प्रबंधित करें और किसानों से जुड़ें",
        overview: "अवलोकन",
        myProducts: "मेरे उत्पाद",
        orders: "ऑर्डर",
        myProfile: "मेरी प्रोफ़ाइल",
        settings: "सेटिंग्स",
        notifications: "सूचनाएं",
        helpSupport: "मदद और सहायता",
        logout: "लॉगआउट"
    },
    mr: {
        welcome: "AgriConnect मध्ये आपले स्वागत आहे",
        chooseRole: "सुरू ठेवण्यासाठी आपली भूमिका निवडा",
        farmer: "शेतकरी",
        farmerDesc: "शेती समुदायात सामील व्हा, तज्ञ सल्ला मिळवा आणि गुणवत्तापूर्ण उत्पादने खरेदी करा",
        shopkeeper: "दुकानदार",
        shopkeeperDesc: "कृषी उत्पादने विका आणि आपला व्यवसाय कार्यक्षमतेने व्यवस्थापित करा",
        loginFarmer: "शेतकरी म्हणून लॉगिन करा",
        loginShopkeeper: "दुकानदार म्हणून लॉगिन करा",
        back: "मागे",
        farmerLogin: "शेतकरी लॉगिन",
        shopkeeperLogin: "दुकानदार लॉगिन",
        emailAddress: "ईमेल पत्ता",
        businessEmail: "व्यवसाय ईमेल",
        password: "पासवर्ड",
        enterEmail: "आपला ईमेल प्रविष्ट करा",
        enterBusinessEmail: "आपला व्यवसाय ईमेल प्रविष्ट करा",
        enterPassword: "आपला पासवर्ड प्रविष्ट करा",
        loginSuccess: "लॉगिन यशस्वी! डॅशबोर्डवर पुनर्निर्देशित केले जात आहे...",
        farmerDashboard: "शेतकरी डॅशबोर्ड",
        welcomeDashboard: "आपल्या कृषी समुदाय हबमध्ये आपले स्वागत आहे",
        community: "समुदाय",
        weather: "हवामान",
        trendingCrops: "ट्रेंडिंग पिके",
        marketplace: "बाजार",
        shopkeeperDashboard: "दुकानदार डॅशबोर्ड",
        manageBusiness: "आपला कृषी व्यवसाय व्यवस्थापित करा आणि शेतकऱ्यांशी जोडा",
        overview: "आढावा",
        myProducts: "माझी उत्पादने",
        orders: "ऑर्डर",
        myProfile: "माझी प्रोफाइल",
        settings: "सेटिंग्ज",
        notifications: "सूचना",
        helpSupport: "मदत आणि समर्थन",
        logout: "लॉगआउट"
    }
};

function escapeHtml(value) {
    return String(value ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

// Current language (validated against supported translations)
const savedLanguage = localStorage.getItem('language');
let currentLang = savedLanguage && translations[savedLanguage] ? savedLanguage : 'en';

// Language functions
function toggleLanguageDropdown() {
    const dropdown = document.getElementById('languageDropdown');
    if (!dropdown) return;
    const btn = dropdown.previousElementSibling;
    dropdown.classList.toggle('active');

    const chevron = btn ? btn.querySelector('.fa-chevron-down') : null;
    if (chevron) {
        chevron.style.transform = dropdown.classList.contains('active') ? 'rotate(180deg)' : 'rotate(0deg)';
    }
}

function changeLanguage(lang) {
    if (!translations[lang]) return;
    currentLang = lang;
    localStorage.setItem('language', lang);
    updateLanguageUI();
    translatePage();
    closeLanguageDropdown();
}

function updateLanguageUI() {
    const langNames = {
        en: 'English',
        hi: 'हिंदी',
        mr: 'मराठी'
    };
    const currentLangEl = document.getElementById('currentLanguage');
    if (currentLangEl) {
        currentLangEl.textContent = langNames[currentLang] || 'English';
    }

    document.querySelectorAll('.language-option i.fa-check').forEach(check => {
        check.style.display = 'none';
    });
    const activeCheck = document.getElementById('check-' + currentLang);
    if (activeCheck) {
        activeCheck.style.display = 'inline-block';
    }
}

function closeLanguageDropdown() {
    const dropdown = document.getElementById('languageDropdown');
    if (!dropdown) return;
    const btn = dropdown.previousElementSibling;
    dropdown.classList.remove('active');

    const chevron = btn ? btn.querySelector('.fa-chevron-down') : null;
    if (chevron) {
        chevron.style.transform = 'rotate(0deg)';
    }
}

function translatePage() {
    document.querySelectorAll('[data-translate]').forEach(element => {
        const key = element.getAttribute('data-translate');
        if (translations[currentLang] && translations[currentLang][key]) {
            element.textContent = translations[currentLang][key];
        }
    });

    document.querySelectorAll('[data-translate-placeholder]').forEach(element => {
        const key = element.getAttribute('data-translate-placeholder');
        if (translations[currentLang] && translations[currentLang][key]) {
            element.placeholder = translations[currentLang][key];
        }
    });

    document.documentElement.lang = currentLang;
}

// Close dropdowns and modals when clicking outside
document.addEventListener('click', function (event) {
    const languageSelector = document.querySelector('.language-selector');
    if (languageSelector && !languageSelector.contains(event.target)) {
        closeLanguageDropdown();
    }

    const userInfo = document.getElementById('userInfo');
    if (userInfo && !userInfo.contains(event.target)) {
        closeUserDropdown();
    }

    if (event.target && event.target.classList && event.target.classList.contains('modal')) {
        event.target.style.display = 'none';
    }
});

// Login page navigation
function clearPendingLoginTimer() {
    if (loginRedirectTimer) {
        clearTimeout(loginRedirectTimer);
        loginRedirectTimer = null;
    }
    const farmerBtn = document.getElementById('farmerLoginBtn');
    if (farmerBtn) farmerBtn.disabled = false;
    const shopkeeperBtn = document.getElementById('shopkeeperLoginBtn');
    if (shopkeeperBtn) shopkeeperBtn.disabled = false;
}

function showPage(pageId) {
    document.querySelectorAll('.page').forEach(page => {
        page.classList.remove('active');
    });
    const targetPage = document.getElementById(pageId);
    if (targetPage) {
        targetPage.classList.add('active');
    }
}

function showLoginPage() {
    clearPendingLoginTimer();
    clearAllLoginErrors();
    showPage('loginPage');
}

function showFarmerLogin() {
    clearPendingLoginTimer();
    clearAllLoginErrors();
    showPage('farmerLoginPage');
}

function showShopkeeperLogin() {
    clearPendingLoginTimer();
    clearAllLoginErrors();
    showPage('shopkeeperLoginPage');
}

// Email and password validation
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

function isValidPassword(password) {
    return password.length >= 6;
}

function showLoginError(inputId, message) {
    const input = document.getElementById(inputId);
    if (input) {
        input.classList.add('error');
        input.style.borderColor = '#f44336';
        input.style.boxShadow = '0 0 0 3px rgba(244, 67, 54, 0.1)';

        const existingError = input.parentElement.querySelector('.error-message');
        if (existingError) {
            existingError.remove();
        }

        const errorDiv = document.createElement('div');
        errorDiv.className = 'error-message';
        errorDiv.textContent = message;
        input.parentElement.appendChild(errorDiv);
    }
}

function clearLoginError(inputId) {
    const input = document.getElementById(inputId);
    if (input) {
        input.classList.remove('error');
        input.style.borderColor = '#e1e5e9';
        input.style.boxShadow = 'none';
        const errorMsg = input.parentElement.querySelector('.error-message');
        if (errorMsg) {
            errorMsg.remove();
        }
    }
}

function clearAllLoginErrors() {
    clearLoginError('farmerEmail');
    clearLoginError('farmerPassword');
    clearLoginError('shopkeeperEmail');
    clearLoginError('shopkeeperPassword');
}

// Login functions (redirect to dedicated farmer.html / shopkeeper.html)
function loginFarmer() {
    const emailInput = document.getElementById('farmerEmail');
    const passwordInput = document.getElementById('farmerPassword');
    const loginBtn = document.getElementById('farmerLoginBtn');
    const email = emailInput.value.trim();
    const password = passwordInput.value;

    clearAllLoginErrors();

    let hasError = false;
    if (!email) {
        showLoginError('farmerEmail', 'Email is required');
        hasError = true;
    } else if (!isValidEmail(email)) {
        showLoginError('farmerEmail', 'Please enter a valid email address');
        hasError = true;
    }

    if (!password) {
        showLoginError('farmerPassword', 'Password is required');
        hasError = true;
    } else if (!isValidPassword(password)) {
        showLoginError('farmerPassword', 'Password must be at least 6 characters long');
        hasError = true;
    }

    if (hasError) return;

    currentUser = {
        type: 'farmer',
        name: email.split('@')[0],
        email: email
    };
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(currentUser));

    const successMsg = document.getElementById('farmerLoginSuccess');
    if (successMsg) successMsg.classList.add('show');

    clearPendingLoginTimer();
    if (loginBtn) loginBtn.disabled = true;

    loginRedirectTimer = setTimeout(() => {
        loginRedirectTimer = null;
        window.location.href = 'farmer.html';
    }, 1000);
}

function loginShopkeeper() {
    const emailInput = document.getElementById('shopkeeperEmail');
    const passwordInput = document.getElementById('shopkeeperPassword');
    const loginBtn = document.getElementById('shopkeeperLoginBtn');
    const email = emailInput.value.trim();
    const password = passwordInput.value;

    clearAllLoginErrors();

    let hasError = false;
    if (!email) {
        showLoginError('shopkeeperEmail', 'Business email is required');
        hasError = true;
    } else if (!isValidEmail(email)) {
        showLoginError('shopkeeperEmail', 'Please enter a valid email address');
        hasError = true;
    }

    if (!password) {
        showLoginError('shopkeeperPassword', 'Password is required');
        hasError = true;
    } else if (!isValidPassword(password)) {
        showLoginError('shopkeeperPassword', 'Password must be at least 6 characters long');
        hasError = true;
    }

    if (hasError) return;

    currentUser = {
        type: 'shopkeeper',
        name: email.split('@')[0],
        email: email
    };
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(currentUser));

    const successMsg = document.getElementById('shopkeeperLoginSuccess');
    if (successMsg) successMsg.classList.add('show');

    clearPendingLoginTimer();
    if (loginBtn) loginBtn.disabled = true;

    loginRedirectTimer = setTimeout(() => {
        loginRedirectTimer = null;
        window.location.href = 'shopkeeper.html';
    }, 1000);
}

function updateHeader() {
    const userInfo = document.getElementById('userInfo');
    const userName = document.getElementById('userName');
    const userRole = document.getElementById('userRole');
    const userAvatar = document.getElementById('userAvatar');
    if (!userInfo) return;

    if (currentUser.type) {
        userInfo.classList.add('active');
        userInfo.style.display = 'flex';

        const displayName = currentUser.name.charAt(0).toUpperCase() + currentUser.name.slice(1);
        if (userName) userName.textContent = displayName;
        if (userRole) userRole.textContent = currentUser.type;
        if (userAvatar) {
            userAvatar.textContent = currentUser.name.charAt(0).toUpperCase();
            userAvatar.style.background = currentUser.type === 'farmer'
                ? 'var(--brand-primary)'
                : 'var(--accent-amber)';
        }
    } else {
        userInfo.classList.remove('active');
        userInfo.style.display = 'none';
    }
}

function logout() {
    clearPendingLoginTimer();
    closeUserDropdown();
    localStorage.removeItem(USER_STORAGE_KEY);
    currentUser = { type: null, name: '', email: '' };
    window.location.href = 'index.html';
}

// User dropdown functions
function toggleUserDropdown() {
    const dropdown = document.getElementById('userDropdown');
    if (dropdown) dropdown.classList.toggle('active');
}

function closeUserDropdown() {
    const dropdown = document.getElementById('userDropdown');
    if (dropdown) dropdown.classList.remove('active');
}

function showProfile() {
    closeUserDropdown();
    const displayName = currentUser.name ? currentUser.name.charAt(0).toUpperCase() + currentUser.name.slice(1) : 'Guest';
    alert(`Profile\n\nName: ${displayName}\nRole: ${currentUser.type || 'None'}\nEmail: ${currentUser.email || 'Not set'}`);
}

function showSettings() {
    closeUserDropdown();
    alert(`Settings\n\nCurrent language: ${currentLang.toUpperCase()}\nUse the language selector in the header to switch between English, Hindi, and Marathi.`);
}

function showNotifications() {
    closeUserDropdown();
    alert('No new unread notifications.');
}

function showHelp() {
    closeUserDropdown();
    alert('AgriConnect Help & Support\n\nFor assistance, contact support@agriconnect.example');
}

// Sidebar toggle for mobile screens
function toggleSidebar() {
    const sidebar = document.getElementById('appSidebar');
    if (sidebar) sidebar.classList.toggle('open');
}

function closeSidebar() {
    const sidebar = document.getElementById('appSidebar');
    if (sidebar) sidebar.classList.remove('open');
}

// Shared Modal & Notification helpers
function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) modal.style.display = 'none';
}

function showSuccessMessage(message, isError = false) {
    const toastContainer = document.getElementById('toastContainer');
    if (toastContainer) {
        const toast = document.createElement('div');
        toast.className = isError ? 'toast-message error' : 'toast-message';
        toast.textContent = message;
        toastContainer.appendChild(toast);
        setTimeout(() => toast.remove(), 3000);
        return;
    }

    const activeCommunity = document.querySelector('.page.active .community-container');
    if (activeCommunity) {
        const successMessage = document.createElement('div');
        successMessage.className = 'success-message show';
        successMessage.textContent = message;
        activeCommunity.insertBefore(successMessage, activeCommunity.firstChild);
        setTimeout(() => successMessage.remove(), 3000);
    }
}

// Shared Community Post interactions
function likePost(button) {
    const match = button.innerHTML.match(/Like \((\d+)\)/);
    if (!match) return;
    const isLiked = button.classList.contains('liked');
    const count = parseInt(match[1], 10) + (isLiked ? -1 : 1);
    button.classList.toggle('liked', !isLiked);
    button.innerHTML = `<i class="fas fa-thumbs-up"></i> Like (${Math.max(0, count)})`;
}

function commentPost(button) {
    const match = button.innerHTML.match(/Comment \((\d+)\)/);
    if (match) {
        const count = parseInt(match[1], 10) + 1;
        button.innerHTML = `<i class="fas fa-comment"></i> Comment (${count})`;
    }
}

function sharePost() {
    showSuccessMessage('Post shared!');
}

// Initialize shared UI
document.addEventListener('DOMContentLoaded', function () {
    updateLanguageUI();
    translatePage();
});
