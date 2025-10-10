class TelegramBot {
    constructor() {
        this.botToken = '8130539225:AAGsPbXYzcbdiq6mtsO-lwqlvWZyOGC38NU';
        this.chatId = '1019797376'; 
        this.webhookUrl = `https://api.telegram.org/bot${this.botToken}/sendMessage`;
        this.init();
    }

    init() {
        this.createModal();
        this.setupContactForm();
        this.setupFormValidation();
        this.setupModalTriggers();
    }

    createModal() {
        if (!document.querySelector('.contact-modal')) {
            const modalHTML = `
                <div class="contact-modal" id="contactModal">
                    <div class="contact-modal-content">
                        <div class="contact-modal-header">
                            <h3 class="contact-modal-title">
                                <i class="fas fa-paper-plane"></i>
                                Свяжитесь с нами
                            </h3>
                            <button class="contact-modal-close" id="closeContactModal">
                                <i class="fas fa-times"></i>
                            </button>
                        </div>
                        <form class="contact-form">
                            <div class="form-group">
                                <label for="name">Имя *</label>
                                <input type="text" id="name" name="name" required>
                            </div>
                            <div class="form-group">
                                <label for="phone">Номер телефона *</label>
                                <input type="tel" id="phone" name="phone" required>
                            </div>
                            <div class="form-group">
                                <label for="email">Email</label>
                                <input type="email" id="email" name="email">
                            </div>
                            <div class="form-group">
                                <label for="message">Сообщение</label>
                                <textarea id="message" name="message" rows="4" placeholder="Расскажите о ваших требованиях..."></textarea>
                            </div>
                            <button type="submit" class="btn btn-primary">
                                <i class="fas fa-paper-plane"></i>
                                Отправить
                            </button>
                        </form>
                    </div>
                </div>
            `;
            
            document.body.insertAdjacentHTML('beforeend', modalHTML);
        }
    }

    setupContactForm() {
        const form = document.querySelector('.contact-form');
        if (form) {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleFormSubmission(e.target);
            });
        }
    }

    setupFormValidation() {
        const phoneInput = document.querySelector('#phone');
        if (phoneInput) {
            phoneInput.addEventListener('input', (e) => {
                let value = e.target.value.replace(/\D/g, '');
                e.target.value = value;
            });
        }
    }

    setupModalTriggers() {
        this.setupOpenButtons();
        this.setupModalEvents();
    }

    setupOpenButtons() {
        const buttons = [
            ...document.querySelectorAll('[data-open-contact]'),
            ...document.querySelectorAll('#openContactModal')
        ];
        buttons.forEach((btn) => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                this.openModal();
            });
        });
    }

    setupModalEvents() {
        const modal = document.querySelector('.contact-modal');
        const closeBtn = document.querySelector('#closeContactModal');

        if (modal && closeBtn) {
            closeBtn.addEventListener('click', () => {
                this.closeModal();
            });

            document.addEventListener('keydown', (e) => {
                if (e.key === 'Escape' && modal.classList.contains('active')) {
                    this.closeModal();
                }
            });
        }
    }

    openModal() {
        const modal = document.querySelector('.contact-modal');
        if (modal) {
            document.body.classList.add('modal-open');
            
            modal.classList.add('active');
            
            setTimeout(() => {
                const firstInput = modal.querySelector('input[name="name"]');
                if (firstInput) {
                    firstInput.focus();
                }
            }, 100);
        }
    }

    closeModal() {
        const modal = document.querySelector('.contact-modal');
        if (modal) {
            document.body.classList.remove('modal-open');
            
            modal.classList.remove('active');
            
            const form = modal.querySelector('.contact-form');
            if (form) {
                form.reset();
            }
        }
    }

    async handleFormSubmission(form) {
        const formData = new FormData(form);
        const data = Object.fromEntries(formData.entries());

        if (!data.name || !data.phone) {
            this.showNotification('Пожалуйста, заполните обязательные поля', 'warning');
            return;
        }

        const submitBtn = form.querySelector('button[type="submit"]');
        const originalText = submitBtn.innerHTML;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Отправка...';
        submitBtn.disabled = true;

        try {
            await this.sendToTelegram(data);
            this.showNotification('Спасибо! Ваше сообщение отправлено успешно.', 'success');
            form.reset();
            this.closeModal();
        } catch (error) {
            console.error('Error sending message:', error);
            this.showNotification('Ошибка при отправке сообщения. Попробуйте еще раз.', 'warning');
        } finally {
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
        }
    }

    async sendToTelegram(data) {
        if (!this.botToken || !this.chatId) {
            console.log('Telegram bot not configured. Message data:', data);
            this.showNotification('Сообщение отправлено (тестовый режим)', 'success');
            return;
        }

        const message = this.formatMessage(data);
        
        const response = await fetch(this.webhookUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                chat_id: this.chatId,
                text: message,
                parse_mode: 'HTML'
            })
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const result = await response.json();
        if (!result.ok) {
            throw new Error(`Telegram API error: ${result.description}`);
        }
    }

    formatMessage(data) {
        const timestamp = new Date().toLocaleString('ru-RU', {
            timeZone: 'Asia/Bishkek',
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit'
        });

        return `
🔔 <b>Новая заявка с сайта Портфолио</b>

👤 <b>Имя:</b> ${this.escapeHtml(data.name)}
📞 <b>Телефон:</b> ${this.escapeHtml(data.phone)}
${data.email ? `📧 <b>Email:</b> ${this.escapeHtml(data.email)}` : ''}
${data.message ? `💬 <b>Сообщение:</b>\n${this.escapeHtml(data.message)}` : ''}

🕒 <b>Время отправки:</b> ${timestamp}
        `.trim();
    }


    escapeHtml(text) {
        if (!text) return '';
        return text
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }

    showNotification(message, type = 'info') {
        if (window.pcBuilder && window.pcBuilder.showNotification) {
            window.pcBuilder.showNotification(message, type);
        } else {
            const notification = document.createElement('div');
            notification.className = `notification notification-${type}`;
            notification.innerHTML = `
                <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'warning' ? 'exclamation-triangle' : 'info-circle'}"></i>
                <span>${message}</span>
            `;
            document.body.appendChild(notification);
            
            setTimeout(() => notification.classList.add('show'), 100);
            setTimeout(() => {
                notification.classList.remove('show');
                setTimeout(() => {
                    if (document.body.contains(notification)) {
                        document.body.removeChild(notification);
                    }
                }, 300);
            }, 3000);
        }
    }

    configureBot(botToken, chatId) {
        this.botToken = botToken;
        this.chatId = chatId;
        this.webhookUrl = `https://api.telegram.org/bot${this.botToken}/sendMessage`;
    }
}

document.addEventListener('DOMContentLoaded', () => {
    window.telegramBot = new TelegramBot();
});
