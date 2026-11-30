const form = document.getElementById('f');
const okMsg = document.getElementById('ok');
if (form) {
    form.addEventListener('submit', e => {
        e.preventDefault();
        const badField = [...form.querySelectorAll('[required]')].find(input => {
            const isEmpty = !input.value.trim();
            const isBadEmail = input.type === 'email' && !/^\S+@\S+\.\S+$/.test(input.value);
            return isEmpty || isBadEmail;
        });
        if (badField) {
            okMsg.style.color = 'var(--red)';
            okMsg.textContent = badField.type === 'email'
                ? 'ایمیل واردشده معتبر نیست.'
                : 'لطفاً همه‌ی فیلدها را پر کنید.';
            badField.focus();
            return;
        }
        okMsg.style.color = '';
        okMsg.textContent = 'پیام شما ثبت شد. ممنون از شما! (نسخه‌ی نمایشی؛ پیام ارسال نمی‌شود)';
        form.reset();
    });
}