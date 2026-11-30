/* ============================================================
   انتخابگرهای کمکی و ابزارها
   ============================================================ */
const getElement = selector => document.querySelector(selector);
const formatToPersianNumber = number => Math.round(number).toLocaleString('fa-IR');
const padZero = number => String(number).padStart(2, '0');

/* ============================================================
   ساخت آرایه‌ی محصولات
   ============================================================ */
const allProducts = [];

PRODUCTS.forEach(product => {
    allProducts.push({
        id: product.id,
        categoryId: product.category,
        image: product.image,
        name: product.name,
        basePrice: product.price,
        unit: product.unit,
        rating: product.rating,
        baseDiscount: product.discount || 0
    });
});

/* ============================================================
   محاسبه درصد تخفیف جمعه سیاه
   (فقط برای دسته‌های ۴ و ۵ که تنقلات و انرژی‌زا هستند)
   ============================================================ */
const getBlackFridayDiscount = product => {
    if (product.categoryId !== 4 && product.categoryId !== 5) {
        return 0;
    }
    if (product.baseDiscount > 0) {
        return product.baseDiscount;
    }
    return [50, 45, 40, 35, 30][product.id % 5];
};

/* ============================================================
   تولید اعداد تصادفی با Seed ثابت (برای fastTime)
   ============================================================ */
const createRandomGenerator = seed => () => {
    seed |= 0;
    seed = seed + 0x6D2B79F5 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
};

/* پیدا کردن بازه‌ی زمانی ۲ ساعته‌ی فعلی */
const getCurrentTimeSlot = (date = new Date()) => {
    const startTime = new Date(date);
    startTime.setHours(Math.floor(date.getHours() / 2) * 2, 0, 0, 0);
    
    return { 
        start: startTime, 
        end: new Date(startTime.getTime() + 72e5) // ۷۲۰۰ ثانیه = ۲ ساعت
    };
};

/* انتخاب ۲۰ محصول تصادفی برای بازه‌ی زمانی */
const pickRandomDeals = startTime => {
    const random = createRandomGenerator(
        startTime.getFullYear() * 1e6 +
        (startTime.getMonth() + 1) * 1e4 +
        startTime.getDate() * 100 +
        startTime.getHours()
    );
    
    const productIds = allProducts.map(product => product.id);
    
    // الگوریتم درهم‌سازی (Shuffle) برای انتخاب تصادفی
    for (let i = productIds.length - 1; i > 0; i--) {
        const j = Math.floor(random() * (i + 1));
        [productIds[i], productIds[j]] = [productIds[j], productIds[i]];
    }
    
    return productIds.slice(0, 20).map(id => ({
        id,
        percent: [10, 15, 20, 25, 30][Math.floor(random() * 5)]
    }));
};

let fastTimeDeals = new Map();
let fastTimeEndTime = new Date(Date.now() + 72e5);

function loadFastTimeDeals() {
    try {
        const { start, end } = getCurrentTimeSlot();
        fastTimeEndTime = end;
        
        const newDeals = pickRandomDeals(start);
        fastTimeDeals = new Map(newDeals.map(deal => [deal.id, deal.percent]));
        
        // ✅ ذخیره تخفیف‌ها همراه با زمان انقضا در localStorage
        const dealsObject = {};
        fastTimeDeals.forEach((percent, id) => { dealsObject[id] = percent; });
        
        const fastTimeStorage = {
            deals: dealsObject,
            expiresAt: end.getTime() // زمان انقضا به میلی‌ثانیه
        };
        localStorage.setItem('basketoo-fasttime-deals', JSON.stringify(fastTimeStorage));
        
        const railElement = document.getElementById('rail');
        if (railElement) railElement.scrollLeft = 0;
    } catch (error) {
        console.error('خطا در بارگذاری تخفیف‌های fastTime:', error);
        fastTimeEndTime = new Date(Date.now() + 72e5);
    }
}

/* ============================================================
   محاسبه قیمت نهایی محصول (با در نظر گرفتن تخفیف)
   ============================================================ */
const getProductPricing = product => {
    const fastTimeDiscount = fastTimeDeals.get(product.id) || 0;
    const blackFridayDiscount = getBlackFridayDiscount(product);
    
    // بیشترین تخفیف بین دو حالت انتخاب می‌شود
    const finalDiscount = Math.max(fastTimeDiscount, blackFridayDiscount);
    
    return {
        discountPercent: finalDiscount,
        finalPrice: finalDiscount 
            ? Math.round(product.basePrice * (100 - finalDiscount) / 100 / 500) * 500 
            : product.basePrice,
        tag: blackFridayDiscount >= fastTimeDiscount && blackFridayDiscount 
            ? 'bf' 
            : fastTimeDiscount ? 'ft' : ''
    };
};

/* ============================================================
   مدیریت سبد خرید (ذخیره در حافظه مرورگر)
   ============================================================ */
let shoppingCart = {};
try {
    shoppingCart = JSON.parse(localStorage.getItem('basketoo-cart') || '{}');
} catch (error) { }

const saveCartToLocalStorage = () => {
    try {
        localStorage.setItem('basketoo-cart', JSON.stringify(shoppingCart));
    } catch (error) { }
};

/* ============================================================
   ابزارهای ظاهری (رنگ و آیکون دسته‌بندی)
   ============================================================ */
const getCategoryColor = categoryId => {
    const category = CATEGORIES.find(item => item.id === categoryId);
    return category ? category.color : `hsl(${categoryId * 36} 55% 90%)`;
};

const getCategoryIcon = categoryId => {
    const category = CATEGORIES.find(item => item.id === categoryId);
    return category ? category.icon : '📦';
};

/* ============================================================
   ساخت قالب (HTML) کارت محصول
   ============================================================ */
function createProductCard(product) {
    const pricing = getProductPricing(product);
    const quantity = shoppingCart[product.id] || 0;
    
    // خواندن امتیاز از ساختار rating در data.js
    const ratingScore = product.rating?.score || 0;
    const ratingCount = product.rating?.count || 0;
    
    // ساخت ستاره‌ها (پر، نیمه، خالی)
    const fullStars = Math.floor(ratingScore);
    const hasHalfStar = ratingScore % 1 >= 0.5;
    const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);

    // ساخت رشته‌ی ستاره‌ها با استفاده از CSS برای نیم‌ستاره
    let starsString = '★'.repeat(fullStars);
    if (hasHalfStar) {
        starsString += '<span class="half-star">★</span>';
    }
    starsString += '☆'.repeat(emptyStars);

    const starsHTML = `
        <div class="rating-stars" title="${formatToPersianNumber(ratingScore)} از ۵ (${formatToPersianNumber(ratingCount)} رأی)">
            <span class="stars">${starsString}</span>
            <small>(${formatToPersianNumber(ratingCount)})</small>
        </div>
    `;
    
    return `<article class="card">
        <a href="product-details.html?id=${product.id}" class="product-link">
            <div class="tile" style="background:${getCategoryColor(product.categoryId)}">
                <img src="${product.image}" alt="${product.name}" loading="lazy"
                    onerror="this.style.display='none';this.parentElement.textContent='${getCategoryIcon(product.categoryId)}'">
            </div>
            <h3>${product.name}</h3>
        </a>
        
        ${starsHTML}
        
        <div class="old">
            ${pricing.discountPercent 
                ? `<span class="bdg">${formatToPersianNumber(pricing.discountPercent)}٪</span>
                   <s>${formatToPersianNumber(product.basePrice)}</s>` 
                : ''}
        </div>
        
        <div class="price">
            ${formatToPersianNumber(pricing.finalPrice)} <small>تومان</small>
        </div>
        
        ${quantity
            ? `<div class="step">
                <button data-inc="${product.id}" aria-label="افزودن یکی">+</button>
                <b>${formatToPersianNumber(quantity)}</b>
                <button data-dec="${product.id}" aria-label="کم کردن یکی">−</button>
               </div>`
            : `<button class="add" data-add="${product.id}">افزودن به سبد</button>`}
    </article>`;
}

/* ============================================================
   وضعیت فیلتر و جستجو
   ============================================================ */
let activeFilter = 'all';
let searchQuery = '';
let visibleProductCount = 20;

const getFilteredProducts = () => allProducts.filter(product => {
    const matchesFilter = 
        activeFilter === 'all' || 
        (activeFilter === 'bf' ? getBlackFridayDiscount(product) > 0 : product.categoryId === activeFilter);
    
    const matchesSearch = product.name.includes(searchQuery);
    
    return matchesFilter && matchesSearch;
});

/* ============================================================
   رندر (نمایش) بخش فروشگاه
   ============================================================ */
function renderShopSection() {
    const filteredList = getFilteredProducts();
    
    getElement('#grid').innerHTML =
        filteredList.slice(0, visibleProductCount).map(createProductCard).join('') ||
        '<div class="empty">محصولی پیدا نشد. عبارت دیگری را جستجو کنید.</div>';
        
    getElement('#res').textContent = formatToPersianNumber(filteredList.length) + ' محصول';
    getElement('#more').hidden = filteredList.length <= visibleProductCount;

    // ساخت دکمه‌های فیلتر دسته‌بندی
    const filterButtons = [
        ['all', 'همه'], 
        ['bf', '⚫ جمعه سیاه'], 
        ...CATEGORIES.map(category => [category.id, category.name])
    ];
    
    getElement('#chips').innerHTML = filterButtons.map(([filterKey, filterTitle]) =>
        `<button class="chip" data-f="${filterKey}" aria-pressed="${String(filterKey) === String(activeFilter)}">${filterTitle}</button>`
    ).join('');
}

/* رندر بخش fastTime */
function renderFastTimeSection() {
    getElement('#rail').innerHTML = [...fastTimeDeals.keys()]
        .map(id => {
            const product = allProducts.find(p => p.id === id);

            return product ? createProductCard(product) : '';
        })
        .join('');
};

/* رندر بخش هیرو (جمعه سیاه) */
function renderHeroSection() {
    const heroProducts = [4, 5].flatMap(categoryId =>
        allProducts.filter(product => 
            product.categoryId === categoryId && getBlackFridayDiscount(product) > 0
        ).slice(0, 2)
    );
    
    getElement('#bfmini').innerHTML = heroProducts.map(product => {
        const pricing = getProductPricing(product);
        return `<button class="mini" data-add="${product.id}" aria-label="افزودن ${product.name} به سبد">
            <span class="pc">${formatToPersianNumber(pricing.discountPercent)}٪</span>
            <div class="mini-img" style="background:${getCategoryColor(product.categoryId)}">
                <img src="${product.image}" alt="${product.name}" loading="lazy"
                     onerror="this.style.display='none';this.parentElement.textContent='${getCategoryIcon(product.categoryId)}'">
            </div>
            <div class="n">${product.name}</div>
            <s>${formatToPersianNumber(product.basePrice)}</s>
            <strong>${formatToPersianNumber(pricing.finalPrice)} تومان</strong>
        </button>`;
    }).join('');
}

/* رندر سبد خرید */
function renderShoppingCart() {
    const cartProductIds = Object.keys(shoppingCart);
    let totalItems = 0;
    let totalPrice = 0;
    let originalTotalPrice = 0;

    getElement('#items').innerHTML = cartProductIds.length
        ? cartProductIds.map(id => {
            const product = allProducts.find(p => p.id === Number(id));
            const quantity = shoppingCart[id];
            const pricing = getProductPricing(product);
            
            totalItems += quantity;
            totalPrice += pricing.finalPrice * quantity;
            originalTotalPrice += product.basePrice * quantity;
            
            return `<div class="it">
                <div class="tile" style="background:${getCategoryColor(product.categoryId)}">
                    <img src="${product.image}" alt="${product.name}"
                         onerror="this.style.display='none';this.parentElement.textContent='${getCategoryIcon(product.categoryId)}'">
                </div>
                <div>
                    <div class="nm">${product.name}</div>
                    <div class="qt">
                        <button data-inc="${id}" aria-label="افزودن">+</button>
                        <b>${formatToPersianNumber(quantity)}</b>
                        <button data-dec="${id}" aria-label="کم کردن">−</button>
                        <button class="rm" data-rm="${id}">حذف</button>
                    </div>
                </div>
                <b>${formatToPersianNumber(pricing.finalPrice * quantity)}</b>
            </div>`;
        }).join('')
        : '<div class="empty">🧺<br>سبد شما خالی است.<br>از بین محصولات انتخاب کنید.</div>';

    getElement('#df').innerHTML = cartProductIds.length
        ? `<div class="row"><span>جمع کل</span><b>${formatToPersianNumber(totalPrice)} تومان</b></div>
           <div class="row save"><span>سود شما</span><span>${formatToPersianNumber(originalTotalPrice - totalPrice)} تومان</span></div>
           <button class="pay" data-pay>ادامه و پرداخت</button>
           <button class="clr" data-clear>خالی کردن سبد</button>`
        : '';

    getElement('#cnt').textContent = formatToPersianNumber(totalItems);
    getElement('#cnt').hidden = !totalItems;
}

/* فراخوانی همه‌ی توابع رندر */
const renderAllSections = () => {
    renderFastTimeSection();
    renderShopSection();
    renderHeroSection();
    renderShoppingCart();
};

/* ============================================================
   نمایش پیام کوچک (Toast)
   ============================================================ */
let toastTimer;
const showToastMessage = message => {
    const toastElement = getElement('#toast');
    toastElement.textContent = message;
    toastElement.classList.add('on');
    
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastElement.classList.remove('on'), 1800);
};

/* ============================================================
   تغییر تعداد محصول در سبد خرید
   ============================================================ */
const updateCartQuantity = (productId, changeAmount) => {
    shoppingCart[productId] = (shoppingCart[productId] || 0) + changeAmount;
    
    if (shoppingCart[productId] <= 0) {
        delete shoppingCart[productId];
    }
    
    saveCartToLocalStorage();
    renderAllSections();
};

/* ============================================================
   مدیریت کلیک‌ها در صفحه (Event Delegation)
   ============================================================ */
document.addEventListener('click', event => {
    const targetElement = event.target.closest(
        '[data-add],[data-inc],[data-dec],[data-rm],[data-f],[data-clear],[data-pay]'
    );
    
    if (!targetElement) return;
    const dataset = targetElement.dataset;

    if ('add' in dataset) {
        const product = allProducts.find(p => p.id === Number(dataset.add));
        if (!product) return;
        updateCartQuantity(product.id, 1);
        showToastMessage(product.name + ' به سبد اضافه شد');
    } else if ('inc' in dataset) {
        updateCartQuantity(dataset.inc, 1);
    } else if ('dec' in dataset) {
        updateCartQuantity(dataset.dec, -1);
    } else if ('rm' in dataset) {
        delete shoppingCart[dataset.rm];
        saveCartToLocalStorage();
        renderAllSections();
    } else if ('f' in dataset) {
        activeFilter = dataset.f === 'all' || dataset.f === 'bf' ? dataset.f : +dataset.f;
        visibleProductCount = 20;
        renderShopSection();
    } else if ('clear' in dataset) {
        shoppingCart = {};
        saveCartToLocalStorage();
        renderAllSections();
    } else if ('pay' in dataset) {
        showToastMessage('در این نسخه فقط صفحه‌ی اصلی ساخته شده است');
    }
});

/* ============================================================
   جستجو و دکمه‌های نمایش بیشتر / جمعه سیاه
   ============================================================ */
getElement('#q').addEventListener('input', event => {
    searchQuery = event.target.value.trim();
    visibleProductCount = 20;
    renderShopSection();
    if (searchQuery) getElement('#shop').scrollIntoView();
});

getElement('#more').onclick = () => {
    visibleProductCount += 20;
    renderShopSection();
};

getElement('#bfgo').onclick = () => {
    activeFilter = 'bf';
    visibleProductCount = 20;
    renderShopSection();
    getElement('#shop').scrollIntoView();
};

/* ============================================================
   باز و بسته کردن سبد خرید (Drawer)
   ============================================================ */
const toggleCartDrawer = isOpen => {
    getElement('#drawer').classList.toggle('on', isOpen);
    getElement('#ov').classList.toggle('on', isOpen);
    getElement('#drawer').setAttribute('aria-hidden', !isOpen);
    
    if (isOpen) {
        getElement('#closeCart').focus();
    } else {
        getElement('#openCart').focus();
    }
};

getElement('#openCart').onclick = () => toggleCartDrawer(true);
getElement('#closeCart').onclick = getElement('#ov').onclick = () => toggleCartDrawer(false);

document.addEventListener('keydown', event => {
    if (event.key === 'Escape') toggleCartDrawer(false);
});

/* اسکرول افقی در بخش fastTime */
getElement('#rl').onclick = () => getElement('#rail').scrollBy({ left: -420, behavior: 'smooth' });
getElement('#rr').onclick = () => getElement('#rail').scrollBy({ left: 420, behavior: 'smooth' });

/* ============================================================
   شمارنده‌ها (تایمر جمعه سیاه و fastTime)
   ============================================================ */
const BLACK_FRIDAY_DATE = new Date(2026, 11, 5, 23, 59, 59);

function updateTimers() {
    try {
        const currentTime = new Date();
        let remainingTime = fastTimeEndTime - currentTime;

        // اگر زمان fastTime تمام شده بود، لیست جدید بارگذاری شود
        if (!fastTimeEndTime || isNaN(remainingTime) || remainingTime <= 0) {
            loadFastTimeDeals();
            renderAllSections();
            remainingTime = fastTimeEndTime - new Date();
        }

        remainingTime = Math.floor(remainingTime / 1000);

        // آپدیت تایمر fastTime
        const fastTimeDisplay = getElement('#ftt2');
        if (fastTimeDisplay) {
            fastTimeDisplay.textContent = [
                remainingTime / 3600 | 0, 
                remainingTime % 3600 / 60 | 0, 
                remainingTime % 60
            ]
            .map(value => padZero(value).replace(/\d/g, digit => '۰۱۲۳۴۵۶۷۸۹'[digit]))
            .join(':');
        }

        // آپدیت تایمر جمعه سیاه
        let blackFridayRemaining = Math.max(0, Math.floor((BLACK_FRIDAY_DATE - currentTime) / 1000));
        const blackFridayDisplay = getElement('#bfcd');
        
        if (blackFridayDisplay) {
            blackFridayDisplay.innerHTML = blackFridayRemaining
                ? [
                    [blackFridayRemaining / 86400 | 0, 'روز'], 
                    [blackFridayRemaining % 86400 / 3600 | 0, 'ساعت'], 
                    [blackFridayRemaining % 3600 / 60 | 0, 'دقیقه'], 
                    [blackFridayRemaining % 60, 'ثانیه']
                  ]
                  .map(([value, label]) => `<div><b>${formatToPersianNumber(value)}</b><small>${label}</small></div>`)
                  .join('')
                : '<div><b>پایان یافت</b></div>';
        }
    } catch (error) {
        console.error('خطا در به‌روزرسانی شمارنده‌ها:', error);
    }
}

/* ============================================================
   راه‌اندازی اولیه برنامه
   ============================================================ */
loadFastTimeDeals();
renderAllSections();
updateTimers();
setInterval(updateTimers, 1000);


/* ============================================================
   مدیریت مودال ورود / ثبت نام (فقط در صفحه اصلی)
   ============================================================ */
const authModal = document.getElementById('authModal');
const authOverlay = document.getElementById('authOverlay');
const closeAuthBtn = document.getElementById('closeAuthModal');
const authSwitchBtn = document.getElementById('authSwitchBtn');
const authSwitchText = document.getElementById('authSwitchText');
const authForm = document.getElementById('authForm');
const authTitle = document.getElementById('authTitle');
const authSubtitle = document.getElementById('authSubtitle');
const authSubmitBtn = document.getElementById('authSubmitBtn');
const authMessage = document.getElementById('authMessage');
const nameField = document.getElementById('nameField');
const authName = document.getElementById('authName');
const authEmail = document.getElementById('authEmail');
const authPassword = document.getElementById('authPassword');

let isLoginMode = true;

// فقط اگر مودال در صفحه وجود داشت، کد اجرا شود
if (authModal) {

    // باز کردن مودال (به صورت global تعریف می‌شود تا auth.js به آن دسترسی داشته باشد)
    window.openAuthModal = () => {
        authModal.classList.add('on');
        authOverlay.classList.add('on');
        authModal.setAttribute('aria-hidden', 'false');
        if (closeAuthBtn) closeAuthBtn.focus();
        if (authMessage) authMessage.textContent = '';
    };

    // بستن مودال
    const closeAuthModal = () => {
        authModal.classList.remove('on');
        authOverlay.classList.remove('on');
        authModal.setAttribute('aria-hidden', 'true');
        if (authForm) authForm.reset();
    };

    // رویداد بستن
    if (closeAuthBtn) closeAuthBtn.onclick = closeAuthModal;
    if (authOverlay) authOverlay.onclick = closeAuthModal;

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && authModal.classList.contains('on')) {
            closeAuthModal();
        }
    });

    // جابجایی بین ورود و ثبت نام
    if (authSwitchBtn) {
        authSwitchBtn.onclick = () => {
            isLoginMode = !isLoginMode;
            if (isLoginMode) {
                authTitle.textContent = 'ورود به Basketoo';
                authSubtitle.textContent = 'برای ادامه، وارد حساب کاربری خود شوید.';
                authSubmitBtn.textContent = 'ورود به حساب';
                authSwitchText.textContent = 'حساب کاربری ندارید؟';
                authSwitchBtn.textContent = 'ثبت نام کنید';
                nameField.style.display = 'none';
                authName.removeAttribute('required');
            } else {
                authTitle.textContent = 'ثبت نام در Basketoo';
                authSubtitle.textContent = 'برای ساخت حساب، اطلاعات زیر را وارد کنید.';
                authSubmitBtn.textContent = 'ساخت حساب کاربری';
                authSwitchText.textContent = 'قبلاً ثبت نام کرده‌اید؟';
                authSwitchBtn.textContent = 'وارد شوید';
                nameField.style.display = 'flex';
                authName.setAttribute('required', 'required');
            }
            authMessage.textContent = '';
        };
    }

    // اعتبارسنجی و ثبت فرم
    if (authForm) {
        authForm.addEventListener('submit', (event) => {
            event.preventDefault();
            authMessage.textContent = '';

            if (!isLoginMode && !authName.value.trim()) {
                authMessage.textContent = 'لطفاً نام و نام خانوادگی خود را وارد کنید.';
                authName.focus();
                return;
            }

            const emailValue = authEmail.value.trim();
            const isEmailValid = /^\S+@\S+\.\S+$/.test(emailValue);
            const isPhoneValid = /^09\d{9}$/.test(emailValue);

            if (!emailValue || (!isEmailValid && !isPhoneValid)) {
                authMessage.textContent = 'ایمیل یا شماره موبایل وارد شده معتبر نیست.';
                authEmail.focus();
                return;
            }

            if (authPassword.value.length < 6) {
                authMessage.textContent = 'رمز عبور باید حداقل ۶ کاراکتر باشد.';
                authPassword.focus();
                return;
            }

            // منطق LocalStorage
            let registeredUsers = JSON.parse(localStorage.getItem('basketoo-users') || '[]');
            const userData = {
                name: isLoginMode ? 'کاربر' : authName.value.trim(),
                email: authEmail.value.trim(),
                password: authPassword.value,
                wallet: 500000
            };

            if (isLoginMode) {
                const foundUser = registeredUsers.find(u => u.email === userData.email && u.password === userData.password);
                if (!foundUser) {
                    authMessage.textContent = 'ایمیل یا رمز عبور اشتباه است.';
                    return;
                }
                localStorage.setItem('basketoo-current-user', JSON.stringify(foundUser));
                authMessage.style.color = 'var(--brand)';
                authMessage.textContent = `خوش آمدید ${foundUser.name}!`;
            } else {
                if (registeredUsers.some(u => u.email === userData.email)) {
                    authMessage.textContent = 'این ایمیل قبلاً ثبت نام کرده است.';
                    return;
                }
                registeredUsers.push(userData);
                localStorage.setItem('basketoo-users', JSON.stringify(registeredUsers));
                localStorage.setItem('basketoo-current-user', JSON.stringify(userData));
                authMessage.style.color = 'var(--brand)';
                authMessage.textContent = 'حساب کاربری شما ساخته شد!';
            }

            setTimeout(() => {
                closeAuthModal();
                if (typeof window.updateHeaderAuthState === 'function') {
                    window.updateHeaderAuthState();
                }
                authMessage.style.color = 'var(--red)';
            }, 1500);
        });
    }
}

/* ============================================================
   بنر تصویری جمعه سیاه (Black Friday Image Banner)
   ============================================================ */
const bfBannerOverlay = document.getElementById('bfBannerOverlay');
const closeBfBanner = document.getElementById('closeBfBanner');
const bfBannerGoBtn = document.getElementById('bfBannerGoBtn');

// بررسی اینکه آیا بنر قبلاً در این نشست نمایش داده شده است یا نه
const hasSeenBfBanner = sessionStorage.getItem('basketoo-bf-banner-seen');

if (!hasSeenBfBanner && bfBannerOverlay) {
    // بعد از ۵ ثانیه بنر را نمایش بده
    setTimeout(() => {
        bfBannerOverlay.classList.add('on');
    }, 3000);
}

// تابع بستن بنر
const closeBfBannerFunc = () => {
    if (bfBannerOverlay) {
        bfBannerOverlay.classList.remove('on');
        sessionStorage.setItem('basketoo-bf-banner-seen', 'true');
    }
};

// رویداد بستن با دکمه ✕
if (closeBfBanner) {
    closeBfBanner.addEventListener('click', closeBfBannerFunc);
}

// بستن با کلیک روی پس‌زمینه (بیرون از کارت)
if (bfBannerOverlay) {
    bfBannerOverlay.addEventListener('click', (e) => {
        if (e.target === bfBannerOverlay) {
            closeBfBannerFunc();
        }
    });
}

// بستن با کلید Escape
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && bfBannerOverlay?.classList.contains('on')) {
        closeBfBannerFunc();
    }
});

// رویداد دکمه «مشاهده تخفیف‌ها»
if (bfBannerGoBtn) {
    bfBannerGoBtn.addEventListener('click', () => {
        closeBfBannerFunc();
        
        // اسکرول به بخش محصولات
        const shopSection = document.getElementById('shop');
        if (shopSection) {
            shopSection.scrollIntoView({ behavior: 'smooth' });
        }
        
        // اعمال فیلتر جمعه سیاه
        if (typeof activeFilter !== 'undefined') {
            activeFilter = 'bf';
            visibleProductCount = 20;
            if (typeof renderShopSection === 'function') {
                renderShopSection();
            }
        }
    });
}
/* ============================================================
   نوار ناوبری پایین (Bottom Navigation) و منوی دسته‌بندی
   ============================================================ */
const bottomNav = document.getElementById('bottomNav');
const openCategoryMenu = document.getElementById('openCategoryMenu');
const closeCategoryMenu = document.getElementById('closeCategoryMenu');
const categoryMenu = document.getElementById('categoryMenu');
const categoryMenuOverlay = document.getElementById('categoryMenuOverlay');
const categoryMenuList = document.getElementById('categoryMenuList');
const openCartMobile = document.getElementById('openCartMobile');
const mobileCartCount = document.getElementById('mobileCartCount');

// --- ساخت لیست دسته‌بندی‌ها در منوی کشویی ---
function renderCategoryMenu() {
    if (!categoryMenuList) return;
    
    // دکمه "همه محصولات"
    let html = `
        <button class="category-menu-item ${activeFilter === 'all' ? 'active' : ''}" data-cat="all">
            <span class="cat-icon">🛍️</span>
            <span class="cat-name">همه محصولات</span>
        </button>
    `;
    
    // دکمه "جمعه سیاه"
    html += `
        <button class="category-menu-item ${activeFilter === 'bf' ? 'active' : ''}" data-cat="bf">
            <span class="cat-icon">⚫</span>
            <span class="cat-name">جمعه سیاه</span>
        </button>
    `;
    
    // سایر دسته‌بندی‌ها
    CATEGORIES.forEach(cat => {
        html += `
            <button class="category-menu-item ${activeFilter === cat.id ? 'active' : ''}" data-cat="${cat.id}">
                <span class="cat-icon">${cat.icon}</span>
                <span class="cat-name">${cat.name}</span>
            </button>
        `;
    });
    
    categoryMenuList.innerHTML = html;
    
    // رویداد کلیک روی هر دسته‌بندی
    categoryMenuList.querySelectorAll('.category-menu-item').forEach(item => {
        item.addEventListener('click', () => {
            const catValue = item.dataset.cat;
            activeFilter = catValue === 'all' || catValue === 'bf' ? catValue : +catValue;
            visibleProductCount = 20;
            renderShopSection();
            closeCategoryMenuFunc();
            
            // اسکرول به بخش محصولات
            document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' });
        });
    });
}

// --- باز و بسته کردن منوی دسته‌بندی ---
const openCategoryMenuFunc = () => {
    if (categoryMenu && categoryMenuOverlay) {
        renderCategoryMenu();
        categoryMenu.classList.add('on');
        categoryMenuOverlay.classList.add('on');
        categoryMenu.setAttribute('aria-hidden', 'false');
    }
};

const closeCategoryMenuFunc = () => {
    if (categoryMenu && categoryMenuOverlay) {
        categoryMenu.classList.remove('on');
        categoryMenuOverlay.classList.remove('on');
        categoryMenu.setAttribute('aria-hidden', 'true');
    }
};

// رویدادهای باز و بسته کردن
if (openCategoryMenu) openCategoryMenu.addEventListener('click', openCategoryMenuFunc);
if (closeCategoryMenu) closeCategoryMenu.addEventListener('click', closeCategoryMenuFunc);
if (categoryMenuOverlay) categoryMenuOverlay.addEventListener('click', closeCategoryMenuFunc);

// بستن با کلید Escape
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeCategoryMenuFunc();
});

// --- باز کردن سبد خرید از نوار پایین ---
if (openCartMobile) {
    openCartMobile.addEventListener('click', () => {
        // استفاده از تابع باز کردن سبد خرید که قبلاً تعریف شده
        if (typeof toggleCartDrawer === 'function') {
            toggleCartDrawer(true);
        }
    });
}

// --- به‌روزرسانی شماره سبد خرید در نوار پایین ---
function updateMobileCartCount() {
    if (!mobileCartCount) return;
    const cart = JSON.parse(localStorage.getItem('basketoo-cart') || '[]');
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    mobileCartCount.textContent = formatToPersianNumber(totalItems);
    mobileCartCount.hidden = totalItems === 0;
}

// فراخوانی اولیه
updateMobileCartCount();

// به‌روزرسانی شماره سبد خرید هر بار که سبد تغییر می‌کند
// (این تابع را در کنار updateCartQuantity یا renderShoppingCart فراخوانی کنید)
const originalRenderAllSections = renderAllSections;
renderAllSections = function() {
    originalRenderAllSections();
    updateMobileCartCount();
};