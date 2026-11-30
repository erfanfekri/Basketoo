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
        id: allProducts.length,
        categoryId: product.category,
        image: product.image,
        name: product.name,
        basePrice: product.price,
        unit: product.unit,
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
        
        const railElement = getElement('#rail');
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
    shoppingCart = JSON.parse(localStorage.getItem('tm-cart') || '{}');
} catch (error) { }

const saveCartToLocalStorage = () => {
    try {
        localStorage.setItem('tm-cart', JSON.stringify(shoppingCart));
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
    
    return `<article class="card">
        <div class="tile" style="background:${getCategoryColor(product.categoryId)}">
            <img src="${product.image}" alt="${product.name}" loading="lazy"
                 onerror="this.style.display='none';this.parentElement.textContent='${getCategoryIcon(product.categoryId)}'">
        </div>
        <h3>${product.name}</h3>
        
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
        .map(id => createProductCard(allProducts[id]))
        .join('');
}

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
            const product = allProducts[id];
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
        updateCartQuantity(dataset.add, 1);
        showToastMessage(allProducts[dataset.add].name + ' به سبد اضافه شد');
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
const BLACK_FRIDAY_DATE = new Date(2026, 10, 28, 0, 0, 0);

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

