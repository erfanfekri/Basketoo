/* ============================================================
   مدیریت وضعیت ورود در هدر (مشترک بین همه صفحات)
   ============================================================ */

// --- ابزار کمکی ---
const $ = id => document.getElementById(id);

// تابع تبدیل عدد به فارسی (در صورت نبودن، تعریف می‌شود)
if (typeof window.formatToPersianNumber === 'undefined') {
    window.formatToPersianNumber = (n) => Math.round(n).toLocaleString('fa-IR');
}

// تابع نمایش پیام (در صورت نبودن، تعریف می‌شود)
if (typeof window.showToastMessage === 'undefined') {
    window.showToastMessage = (msg) => {
        const toast = $('toast');
        if (!toast) return;
        toast.textContent = msg;
        toast.classList.add('on');
        clearTimeout(window.showToastMessage.timer);
        window.showToastMessage.timer = setTimeout(() => toast.classList.remove('on'), 1800);
    };
}

// --- توابع مربوط به هدر ---
window.getCurrentUser = () => JSON.parse(localStorage.getItem('tm-current-user') || 'null');

window.logoutUser = () => {
    localStorage.removeItem('tm-current-user');
    window.location.reload();
};

window.updateHeaderAuthState = () => {
    const authSection = $('authSection');
    if (!authSection) return;

    const currentUser = window.getCurrentUser();

    if (currentUser) {
        const walletBalance = currentUser.wallet || 0;
        const firstName = currentUser.name.split(' ')[0];

        authSection.innerHTML = `
            <div class="user-menu-container">
                <button class="user-menu-trigger" id="userMenuBtn" aria-haspopup="true" aria-expanded="false">
                    <span>👤</span>
                    <span>${firstName} عزیز</span>
                    <span class="arrow-down">▼</span>
                </button>
                <div class="user-dropdown" id="userDropdown">
                    <div class="dropdown-wallet">
                        <span>💳 کیف پول</span>
                        <b>${window.formatToPersianNumber(walletBalance)} تومان</b>
                    </div>
                    <a href="#" class="dropdown-item" onclick="showToastMessage('این بخش در نسخه‌های بعدی فعال می‌شود.'); return false;">
                        <span>📦</span> سفارش‌های من
                    </a>
                    <a href="#" class="dropdown-item" onclick="showToastMessage('این بخش در نسخه‌های بعدی فعال می‌شود.'); return false;">
                        <span>⚙️</span> تنظیمات حساب
                    </a>
                    <div class="dropdown-divider"></div>
                    <button class="dropdown-item logout" id="logoutBtn">
                        <span>🚪</span> خروج از حساب
                    </button>
                </div>
            </div>
        `;

        const userMenuBtn = $('userMenuBtn');
        const userDropdown = $('userDropdown');

        userMenuBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            const isOpen = userDropdown.classList.contains('on');
            userDropdown.classList.toggle('on', !isOpen);
            userMenuBtn.classList.toggle('active', !isOpen);
            userMenuBtn.setAttribute('aria-expanded', !isOpen);
        });

        document.addEventListener('click', (e) => {
            if (!userDropdown.contains(e.target) && !userMenuBtn.contains(e.target)) {
                userDropdown.classList.remove('on');
                userMenuBtn.classList.remove('active');
                userMenuBtn.setAttribute('aria-expanded', 'false');
            }
        });

        $('logoutBtn').addEventListener('click', () => {
            window.logoutUser();
        });

    } else {
        authSection.innerHTML = `
            <button class="login-btn" id="openAuthModal" aria-label="ورود یا ثبت نام">
                <span>👤</span>
                <span>ورود / ثبت نام</span>
            </button>
        `;

        const loginBtn = $('openAuthModal');
        if (loginBtn) {
            loginBtn.addEventListener('click', () => {
                if (typeof window.openAuthModal === 'function') {
                    window.openAuthModal();
                } else {
                    // اگر در این صفحه مودال نبود، به صفحه اصلی برو
                    window.location.href = 'index.html';
                }
            });
        }
    }
};

// اجرای اولیه
document.addEventListener('DOMContentLoaded', window.updateHeaderAuthState);