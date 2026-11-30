/* ============================================================
   تنظیمات اولیه و ابزارها
   ============================================================ */
const categories = [
    { id: 1, name: 'لبنیات' }, 
    { id: 2, name: 'نان و غلات' }, 
    { id: 3, name: 'پروتئین' }, 
    { id: 4, name: 'تنقلات' }, 
    { id: 5, name: 'کودک' }, 
    { id: 6, name: 'نوشیدنی' }, 
    { id: 7, name: 'حبوبات و خشکبار' }, 
    { id: 8, name: 'شوینده و بهداشتی' }, 
    { id: 9, name: 'کنسرو و پخت' }
];

const params = new URLSearchParams(location.search);
const productId = Number(params.get('id')) || (window.PRODUCTS?.[0]?.id ?? 11);
const product = (window.PRODUCTS || []).find(p => p.id === productId);

let quantity = 1;
let selectedRating = 5;

const demoStock = p => 8 + ((p.id * 7) % 34);
const money = n => new Intl.NumberFormat('fa-IR').format(Math.round(n));
const categoryOf = p => categories.find(c => c.id === p.category)?.name || 'سایر محصولات';

/* ============================================================
   منطق تخفیف (هماهنگ با صفحه اصلی)
   ============================================================ */

// تخفیف جمعه سیاه (برای دسته‌های ۴ و ۵)
const getBlackFridayDiscount = (p) => {
    if (p.category !== 4 && p.category !== 5) return 0;
    if (p.discount > 0) return p.discount; // اگر خود محصول تخفیف دارد
    return [50, 45, 40, 35, 30][p.id % 5];
};

// محاسبه قیمت نهایی با در نظر گرفتن تخفیف‌های داینامیک
const getProductPricing = (p) => {
    // خواندن تخفیف‌های fastTime از localStorage با بررسی زمان انقضا
    let fastTimeDiscount = 0;
    try {
        const stored = JSON.parse(localStorage.getItem('basketoo-fasttime-deals') || 'null');
        if (stored && stored.expiresAt) {
            const now = Date.now();
            // بررسی اینکه آیا زمان انقضا گذشته است یا نه
            if (now < stored.expiresAt) {
                fastTimeDiscount = stored.deals[p.id] || 0;
            } else {
                // اگر منقضی شده، پاکش کن
                localStorage.removeItem('basketoo-fasttime-deals');
            }
        }
    } catch (e) {
        console.warn('خطا در خواندن تخفیف‌های fastTime:', e);
    }

    const blackFridayDiscount = getBlackFridayDiscount(p);
    const finalDiscount = Math.max(fastTimeDiscount, blackFridayDiscount, p.discount || 0);
    const finalPrice = finalDiscount 
        ? Math.round(p.price * (100 - finalDiscount) / 100 / 500) * 500 
        : p.price;
    
    return {
        discountPercent: finalDiscount,
        finalPrice: finalPrice,
        originalPrice: p.price,
        tag: blackFridayDiscount >= fastTimeDiscount && blackFridayDiscount ? 'bf' : fastTimeDiscount ? 'ft' : ''
    };
};

/* ============================================================
   توابع کمکی
   ============================================================ */
function getBrand(name) {
    const known = ['President','Mis','Nesquik','Quaker','Evergood','Rio','Milka','Ferrero Rocher','Takis','Lays','Doritos','Digestives','Lotus','OREO','7DAYS','Pringles','Redbull','Monster','Lipton','Starbucks','Evian','Snapple','Rowse','Finish','Dove','Ariel','Nivea','Colgate','Gillette','Softsoap','Vanish','Mutti','Tabasco','Heinz','American Green','American Garden','Green Giant','Bonduelle','Crespo','Wonderful','Sahale Snacks','Ocean Spray','Forest Feast','Ardo','Birds Eye','Lenor','Andrex','Pantene','Fairy','Goya','Biona','Tilda','Lundberg','C&H','King Arthur','Alsa'];
    return known.find(b => name.toLowerCase().includes(b.toLowerCase())) || 'متفرقه / ثبت‌نشده';
}

function descriptionFor(p) {
    const cat = categoryOf(p);
    return `محصول ${p.name} از دسته ${cat}، انتخابی مناسب برای خرید روزمره شما از Basketoo است. این کالا در بسته‌بندی درج‌شده عرضه می‌شود و قیمت آن برای هر ${p.unit} محاسبه شده است. برای اطلاع از جزئیات دقیق ترکیبات، وزن، شرایط نگهداری و تاریخ انقضا، به اطلاعات روی بسته‌بندی محصول مراجعه کنید.`;
}

function showToast(message) {
    const t = document.getElementById('toast');
    if (!t) return;
    t.textContent = message;
    t.classList.add('show');
    clearTimeout(showToast.timer);
    showToast.timer = setTimeout(() => t.classList.remove('show'), 2600);
}

function escapeHTML(s) {
    return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}

/* ============================================================
   رندر صفحه
   ============================================================ */
function render() {
    if (!product) {
        document.getElementById('productView').innerHTML = '<div class="details-card"><h1>محصول پیدا نشد</h1><p>شناسه محصول در فهرست محصولات وجود ندارد.</p><a href="index.html">بازگشت به فروشگاه</a></div>';
        return;
    }

    const brand = getBrand(product.name);
    const stock = demoStock(product);
    const pricing = getProductPricing(product);
    const cat = categoryOf(product);

    document.title = `${product.name} | Basketoo`;
    document.getElementById('crumbName').textContent = product.name;
    document.getElementById('productImage').src = product.image;
    document.getElementById('productImage').alt = product.name;
    document.getElementById('productImage').onerror = () => {
        document.getElementById('productImage').alt = 'تصویر محصول در مسیر مشخص‌شده پیدا نشد';
        document.getElementById('productImage').style.opacity = '.2';
    };

    document.getElementById('productName').textContent = product.name;
    document.getElementById('brandName').textContent = brand;
    document.getElementById('categoryName').textContent = cat;
    document.getElementById('shortDescription').textContent = `خرید ${product.name} با قیمت مناسب از Basketoo.`;
    document.getElementById('currentPrice').textContent = money(pricing.finalPrice);
    document.getElementById('productId').textContent = product.id;
    document.getElementById('productUnit').textContent = product.unit;
    document.getElementById('quantity').textContent = money(quantity);
    document.getElementById('stockText').textContent = `موجود در انبار (${money(stock)} ${product.unit})`;
    document.getElementById('description').textContent = descriptionFor(product);
    document.getElementById('specName').textContent = product.name;
    document.getElementById('specBrand').textContent = brand;
    document.getElementById('specCategory').textContent = cat;
    document.getElementById('specStock').textContent = `${money(stock)} عدد (نمونه)`;

    // مدیریت نمایش تخفیف
    if (pricing.discountPercent > 0) {
        document.getElementById('discountBadge').hidden = false;
        document.getElementById('discountBadge').textContent = `٪${money(pricing.discountPercent)} تخفیف`;
        document.getElementById('oldPriceRow').hidden = false;
        document.getElementById('oldPrice').textContent = `${money(pricing.originalPrice)} تومان`;
        document.getElementById('discountText').textContent = `٪${money(pricing.discountPercent)} تخفیف`;
    } else {
        document.getElementById('discountBadge').hidden = true;
        document.getElementById('oldPriceRow').hidden = true;
    }

    renderRelated();
    renderReviews();
}

function renderRelated() {
    const related = (window.PRODUCTS || []).filter(p => p.category === product.category && p.id !== product.id).slice(0, 4);
    document.getElementById('relatedProducts').innerHTML = related.map(p => {
        const pricing = getProductPricing(p);
        return `
            <article class="related-card" tabindex="0" data-id="${p.id}">
                <img src="${p.image}" alt="${p.name}" loading="lazy">
                <h3>${p.name}</h3>
                <p>${money(pricing.finalPrice)} تومان</p>
                ${pricing.discountPercent > 0 ? `<small style="color:var(--red);text-decoration:line-through;">${money(pricing.originalPrice)}</small>` : ''}
                <small>${categoryOf(p)}</small>
            </article>
        `;
    }).join('') || '<p>محصول مرتبطی موجود نیست.</p>';

    document.querySelectorAll('.related-card').forEach(card => {
        const go = () => location.href = `product-details.html?id=${card.dataset.id}`;
        card.addEventListener('click', go);
        card.addEventListener('keydown', e => { if (e.key === 'Enter') go(); });
    });
}

/* ============================================================
   نظرات
   ============================================================ */
function reviews() {
    const key = `basketoo-reviews-${product.id}`;
    return JSON.parse(localStorage.getItem(key) || 'null') || [
        { name: 'مریم', rating: 5, text: 'کیفیت محصول خوب بود و مطابق انتظارم به دستم رسید.' },
        { name: 'علی', rating: 4, text: 'بسته‌بندی مناسب بود. از خریدم راضی هستم.' }
    ];
}

function renderReviews() {
    const list = reviews();
    document.getElementById('reviewList').innerHTML = list.map(r => `
        <article class="review-item">
            <div class="review-head">
                <strong>${escapeHTML(r.name)}</strong>
                <span>${'★'.repeat(r.rating)}${'☆'.repeat(5 - r.rating)}</span>
            </div>
            <p>${escapeHTML(r.text)}</p>
        </article>
    `).join('');

    const avg = list.reduce((s, r) => s + r.rating, 0) / list.length;
    document.getElementById('reviewSummary').textContent = `★ ${avg.toLocaleString('fa-IR', { maximumFractionDigits: 1 })} از ۵`;
    document.getElementById('ratingStars').textContent = '★★★★★';
    document.getElementById('ratingNumber').textContent = avg.toLocaleString('fa-IR', { maximumFractionDigits: 1 });
    document.getElementById('reviewJump').textContent = `(${list.length.toLocaleString('fa-IR')} دیدگاه)`;
}

/* ============================================================
   رویدادهای صفحه
   ============================================================ */

// تغییر تعداد
const decreaseBtn = document.getElementById('decrease');
const increaseBtn = document.getElementById('increase');
if (decreaseBtn) decreaseBtn.addEventListener('click', () => { quantity = Math.max(1, quantity - 1); document.getElementById('quantity').textContent = money(quantity); });
if (increaseBtn) increaseBtn.addEventListener('click', () => { quantity = Math.min(demoStock(product), quantity + 1); document.getElementById('quantity').textContent = money(quantity); });

// افزودن به سبد خرید
const addToCartBtn = document.getElementById('addToCart');
if (addToCartBtn) {
    addToCartBtn.addEventListener('click', () => {
        if (!product) return;
        const pricing = getProductPricing(product);
        const cart = JSON.parse(localStorage.getItem('basketoo-cart') || '[]');
        const existing = cart.find(i => i.id === product.id);
        if (existing) existing.quantity += quantity;
        else cart.push({ 
            id: product.id, 
            name: product.name, 
            image: product.image, 
            price: pricing.finalPrice, 
            originalPrice: pricing.originalPrice,
            discountPercent: pricing.discountPercent,
            quantity 
        });
        localStorage.setItem('basketoo-cart', JSON.stringify(cart));
        updateCartCount();
        renderCartDrawer();
        showToast(`${product.name} به سبد خرید اضافه شد.`);
    });
}

function updateCartCount() {
    const cart = JSON.parse(localStorage.getItem('basketoo-cart') || '[]');
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    
    const cartCountEl = document.getElementById('cnt');
    if (cartCountEl) {
        cartCountEl.textContent = money(totalItems);
        cartCountEl.hidden = totalItems === 0;
    }

    const oldCartCountEl = document.getElementById('cartCount');
    if (oldCartCountEl) {
        oldCartCountEl.textContent = money(totalItems);
    }
}

// رویداد دکمه سبد خرید در هدر
const cartButton = document.getElementById('openCart');
if (cartButton) {
    cartButton.addEventListener('click', () => showToast('سبد خرید نمونه در حافظه مرورگر ذخیره شده است.'));
}

// امتیازدهی
const ratingButtons = document.querySelectorAll('#ratingPicker button');
ratingButtons.forEach(btn => btn.addEventListener('click', () => {
    selectedRating = Number(btn.dataset.rating);
    ratingButtons.forEach(b => b.classList.toggle('active', Number(b.dataset.rating) <= selectedRating));
}));
const defaultRatingBtn = document.querySelector('#ratingPicker button[data-rating="5"]');
if (defaultRatingBtn) defaultRatingBtn.click();

// ثبت نظر
const reviewForm = document.getElementById('reviewForm');
if (reviewForm) {
    reviewForm.addEventListener('submit', e => {
        e.preventDefault();
        const text = document.getElementById('reviewText').value.trim();
        if (!text) { showToast('لطفاً متن دیدگاه را وارد کنید.'); return; }
        const list = reviews();
        list.unshift({ name: 'کاربر مهمان', rating: selectedRating, text });
        localStorage.setItem(`basketoo-reviews-${product.id}`, JSON.stringify(list));
        document.getElementById('reviewText').value = '';
        renderReviews();
        showToast('دیدگاه آزمایشی شما ثبت شد.');
    });
}

/* ============================================================
   راه‌اندازی
   ============================================================ */
render();
updateCartCount();
/* ============================================================
   مدیریت سبد خرید (Drawer) در صفحه جزئیات
   ============================================================ */

// باز و بسته کردن سبد خرید
const toggleCartDrawer = (isOpen) => {
    const drawer = document.getElementById('drawer');
    const ov = document.getElementById('ov');
    if (!drawer || !ov) return;
    
    drawer.classList.toggle('on', isOpen);
    ov.classList.toggle('on', isOpen);
    drawer.setAttribute('aria-hidden', !isOpen);
    
    if (isOpen) {
        document.getElementById('closeCart').focus();
        renderCartDrawer(); // رندر محتوای سبد
    } else {
        document.getElementById('openCart').focus();
    }
};

// رندر محتوای سبد خرید در Drawer
function renderCartDrawer() {
    const cart = JSON.parse(localStorage.getItem('basketoo-cart') || '[]');
    const itemsContainer = document.getElementById('items');
    const dfContainer = document.getElementById('df');
    
    if (!itemsContainer || !dfContainer) return;

    let totalItems = 0;
    let totalPrice = 0;
    let originalTotalPrice = 0;

    if (cart.length === 0) {
        itemsContainer.innerHTML = '<div class="empty">🧺<br>سبد شما خالی است.<br>از بین محصولات انتخاب کنید.</div>';
        dfContainer.innerHTML = '';
        return;
    }

    itemsContainer.innerHTML = cart.map(item => {
        totalItems += item.quantity;
        totalPrice += item.price * item.quantity;
        originalTotalPrice += (item.originalPrice || item.price) * item.quantity;

        return `
            <div class="it">
                <div class="tile">
                    <img src="${item.image}" alt="${item.name}" 
                         onerror="this.style.display='none';this.parentElement.textContent='📦'">
                </div>
                <div>
                    <div class="nm">${item.name}</div>
                    <div class="qt">
                        <button data-inc="${item.id}" aria-label="افزودن">+</button>
                        <b>${money(item.quantity)}</b>
                        <button data-dec="${item.id}" aria-label="کم کردن">−</button>
                        <button class="rm" data-rm="${item.id}">حذف</button>
                    </div>
                </div>
                <b>${money(item.price * item.quantity)}</b>
            </div>
        `;
    }).join('');

    dfContainer.innerHTML = `
        <div class="row"><span>جمع کل</span><b>${money(totalPrice)} تومان</b></div>
        <div class="row save"><span>سود شما</span><span>${money(originalTotalPrice - totalPrice)} تومان</span></div>
        <button class="pay" data-pay>ادامه و پرداخت</button>
        <button class="clr" data-clear>خالی کردن سبد</button>
    `;
}

// به‌روزرسانی تعداد در هدر (شناسه cnt)
function updateCartCount() {
    const cart = JSON.parse(localStorage.getItem('basketoo-cart') || '[]');
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    const cartCountEl = document.getElementById('cnt');
    if (cartCountEl) {
        cartCountEl.textContent = money(totalItems);
        cartCountEl.hidden = totalItems === 0;
    }
}

// رویدادهای Drawer
const openCartBtn = document.getElementById('openCart');
const closeCartBtn = document.getElementById('closeCart');
const ovEl = document.getElementById('ov');

if (openCartBtn) openCartBtn.addEventListener('click', () => toggleCartDrawer(true));
if (closeCartBtn) closeCartBtn.addEventListener('click', () => toggleCartDrawer(false));
if (ovEl) ovEl.addEventListener('click', () => toggleCartDrawer(false));

document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') toggleCartDrawer(false);
});

// مدیریت کلیک روی دکمه‌های داخل Drawer
document.addEventListener('click', (e) => {
    const target = e.target.closest('[data-inc],[data-dec],[data-rm],[data-clear],[data-pay]');
    if (!target) return;

    const dataset = target.dataset;
    const cart = JSON.parse(localStorage.getItem('basketoo-cart') || '[]');

    if ('inc' in dataset) {
        const item = cart.find(i => i.id == dataset.inc);
        if (item) item.quantity += 1;
        localStorage.setItem('basketoo-cart', JSON.stringify(cart));
        renderCartDrawer();
        updateCartCount();
    } 
    else if ('dec' in dataset) {
        const item = cart.find(i => i.id == dataset.dec);
        if (item) {
            item.quantity -= 1;
            if (item.quantity <= 0) {
                const index = cart.indexOf(item);
                cart.splice(index, 1);
            }
        }
        localStorage.setItem('basketoo-cart', JSON.stringify(cart));
        renderCartDrawer();
        updateCartCount();
    } 
    else if ('rm' in dataset) {
        const filtered = cart.filter(i => i.id != dataset.rm);
        localStorage.setItem('basketoo-cart', JSON.stringify(filtered));
        renderCartDrawer();
        updateCartCount();
    } 
    else if ('clear' in dataset) {
        localStorage.removeItem('basketoo-cart');
        renderCartDrawer();
        updateCartCount();
    } 
    else if ('pay' in dataset) {
        showToast('در این نسخه فقط صفحه‌ی اصلی ساخته شده است');
    }
});

// رندر اولیه سبد خرید
renderCartDrawer();
updateCartCount();