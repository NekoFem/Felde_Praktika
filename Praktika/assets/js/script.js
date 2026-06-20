let allAnnouncements = [];
let filteredAnnouncements = [];
let isAdminLogged = false;

const announcementsList = document.getElementById('announcementsList');
const adminAnnouncementsList = document.getElementById('adminAnnouncementsList');
const searchInput = document.getElementById('searchInput');
const openFormBtn = document.getElementById('openFormBtn');
const closeFormBtn = document.getElementById('closeFormBtn');
const announcementModal = document.getElementById('announcementModal');
const announcementForm = document.getElementById('announcementForm');
const viewModal = document.getElementById('viewModal');
const closeViewBtn = document.getElementById('closeViewBtn');
const toggleAdminBtn = document.getElementById('toggleAdminBtn');
const closeAdminBtn = document.getElementById('closeAdminBtn');
const adminPanel = document.getElementById('adminPanel');
const loginForm = document.getElementById('loginForm');
const adminLoginForm = document.getElementById('adminLoginForm');
const adminControlsSection = document.getElementById('adminControlsSection');
const logoutBtn = document.getElementById('logoutBtn');
document.addEventListener('DOMContentLoaded', function() {
    loadAnnouncements();
    checkAdminStatus();
    setupEventListeners();
});
function loadAnnouncements() {
    const admin = isAdminLogged ? 'true' : 'false';
    
    fetch(`php/api_announcements.php?action=get_all&admin=${admin}`)
        .then(response => response.json())
        .then(data => {
            console.log('Загруженные объявления с сервера:', data);
            if (Array.isArray(data)) {
                // Преобразуем ID в число
                allAnnouncements = data.map(ann => ({
                    ...ann,
                    id: parseInt(ann.id)
                }));
                filteredAnnouncements = allAnnouncements;
                console.log('Все объявления загружены:', allAnnouncements);
                renderAnnouncements();
            } else if (data.error) {
                showError('Ошибка загрузки объявлений: ' + data.error);
            }
        })
        .catch(error => {
            console.error('Ошибка:', error);
            showError('Ошибка при загрузке объявлений');
        });
}

function renderAnnouncements(announcements = null) {
    const list = announcements || filteredAnnouncements;
    
    if (list.length === 0) {
        announcementsList.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">📭</div>
                <p>Объявлений не найдено</p>
            </div>
        `;
        return;
    }
    
    announcementsList.innerHTML = list.map(announcement => `
        <div class="announcement-card" data-id="${announcement.id}">
            <div class="announcement-header">
                <div class="announcement-title">${escapeHtml(announcement.title)}</div>
                ${isAdminLogged ? `<span class="announcement-status status-${announcement.status}">${announcement.status === 'active' ? 'Активно' : 'Скрыто'}</span>` : ''}
            </div>
            
            <div class="announcement-price">${announcement.price_formatted}</div>
            
            <div class="announcement-meta">
                <div class="meta-item">📅 ${announcement.created_at_formatted}</div>
                <div class="meta-item">👤 ${announcement.author_name || 'Аноним'}</div>
            </div>
            
            <div class="announcement-text">${escapeHtml(announcement.text)}</div>
            
            <div class="announcement-footer">
                <div class="announcement-phone">☎️ ${formatPhoneDisplay(announcement.phone)}</div>
            </div>
        </div>
    `).join('');
    
    document.querySelectorAll('.announcement-card').forEach(card => {
        card.addEventListener('click', function() {
            const id = this.getAttribute('data-id');
            console.log('Клик по объявлению с ID:', id);
            viewAnnouncement(id);
        });
    });
}

function renderAdminAnnouncements() {
    if (allAnnouncements.length === 0) {
        adminAnnouncementsList.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">📭</div>
                <p>Объявлений не найдено</p>
            </div>
        `;
        return;
    }
    
    adminAnnouncementsList.innerHTML = allAnnouncements.map(announcement => `
        <div class="admin-announcement-item">
            <div class="admin-announcement-info">
                <div class="admin-announcement-title">${escapeHtml(announcement.title)}</div>
                <div class="admin-announcement-meta">
                    Автор: ${announcement.author_name || 'Аноним'} | 
                    ${announcement.created_at_formatted} |
                    ${announcement.price_formatted}
                </div>
                <div class="admin-announcement-meta">${escapeHtml(announcement.text.substring(0, 100))}...</div>
            </div>
            <div class="admin-announcement-actions">
                <button class="btn-small ${announcement.status === 'active' ? 'btn-secondary' : 'btn-success'}" 
                        onclick="toggleAnnouncementStatus(${announcement.id}, '${announcement.status}')">
                    ${announcement.status === 'active' ? '👁️ Скрыть' : '✓ Показать'}
                </button>
                <button class="btn-small btn-danger" onclick="deleteAnnouncement(${announcement.id})">
                    🗑️ Удалить
                </button>
            </div>
        </div>
    `).join('');
}

function viewAnnouncement(id) {
    console.log('Попытка открыть объявление ID:', id, 'тип:', typeof id);
    console.log('Все объявления в массиве:', allAnnouncements.map(a => ({ id: a.id, title: a.title, idType: typeof a.id })));
   
    allAnnouncements.forEach(a => {
        console.log(`Сравнение: ${a.id} (${typeof a.id}) === ${parseInt(id)} (${typeof parseInt(id)}) = ${a.id === parseInt(id)}`);
    });
    
    const announcement = allAnnouncements.find(a => a.id === parseInt(id));
    console.log('Найденное объявление:', announcement);
    
    if (!announcement) {
        showError('Объявление не найдено');
        return;
    }
    
    if (announcement.status === 'hidden' && !isAdminLogged) {
        showError('Это объявление скрыто');
        return;
    }
    
    document.getElementById('viewTitle').textContent = escapeHtml(announcement.title);
    document.getElementById('viewBody').innerHTML = `
        <div style="display: grid; gap: 20px;">
            <div>
                <h4 style="color: var(--text-secondary); margin-bottom: 5px;">Цена</h4>
                <div style="font-size: 1.8rem; font-weight: 700; color: var(--accent-color);">
                    ${announcement.price_formatted}
                </div>
            </div>
            
            <div>
                <h4 style="color: var(--text-secondary); margin-bottom: 5px;">Описание</h4>
                <p style="white-space: pre-wrap; line-height: 1.6;">${escapeHtml(announcement.text)}</p>
            </div>
            
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px;">
                <div>
                    <h4 style="color: var(--text-secondary); margin-bottom: 5px;">Контактный телефон</h4>
                    <a href="tel:${announcement.phone}" style="font-size: 1.1rem; font-weight: 600; color: var(--primary-dark); text-decoration: none;">
                        ${formatPhoneDisplay(announcement.phone)}
                    </a>
                </div>
                <div>
                    <h4 style="color: var(--text-secondary); margin-bottom: 5px;">Автор</h4>
                    <p style="font-weight: 600;">${announcement.author_name || 'Аноним'}</p>
                </div>
            </div>
            
            <div>
                <h4 style="color: var(--text-secondary); margin-bottom: 5px;">Опубликовано</h4>
                <p style="color: var(--text-light);">${announcement.created_at_formatted}</p>
            </div>
            
            ${isAdminLogged ? `
                <div style="padding-top: 15px; border-top: 2px solid var(--border-color); display: flex; gap: 10px;">
                    <button class="btn-small ${announcement.status === 'active' ? 'btn-secondary' : 'btn-success'}" 
                            onclick="toggleAnnouncementStatus(${announcement.id}, '${announcement.status}'); closeViewModal();">
                        ${announcement.status === 'active' ? '👁️ Скрыть' : '✓ Показать'}
                    </button>
                    <button class="btn-small btn-danger" onclick="deleteAnnouncement(${announcement.id}); closeViewModal();">
                        🗑️ Удалить
                    </button>
                </div>
            ` : ''}
        </div>
    `;
    
    viewModal.classList.add('active');
}

function closeViewModal() {
    viewModal.classList.remove('active');
}

announcementForm.addEventListener('submit', function(e) {
    e.preventDefault();
    
    const formData = new FormData(announcementForm);
    formData.append('action', 'create');
    
    const submitBtn = announcementForm.querySelector('button[type="submit"]');
    const originalText = submitBtn.textContent;
    submitBtn.disabled = true;
    submitBtn.textContent = 'Публикация...';
    
    fetch('php/api_announcements.php', {
        method: 'POST',
        body: formData
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            showSuccess('Объявление успешно опубликовано!');
            announcementForm.reset();
            closeAnnouncementModal();
            setTimeout(() => loadAnnouncements(), 500);
        } else {
            showError(data.error || 'Ошибка при создании объявления');
        }
    })
    .catch(error => {
        console.error('Ошибка:', error);
        showError('Ошибка при создании объявления');
    })
    .finally(() => {
        submitBtn.disabled = false;
        submitBtn.textContent = originalText;
    });
});

function openAnnouncementModal() {
    announcementModal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeAnnouncementModal() {
    announcementModal.classList.remove('active');
    document.body.style.overflow = 'auto';
}

searchInput.addEventListener('input', function() {
    const searchTerm = this.value.toLowerCase().trim();
    
    if (searchTerm === '') {
        filteredAnnouncements = allAnnouncements;
    } else {
        filteredAnnouncements = allAnnouncements.filter(announcement => 
            announcement.title.toLowerCase().includes(searchTerm)
        );
    }
    
    renderAnnouncements();
});

function checkAdminStatus() {
    fetch('php/admin_login.php', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: 'action=check'
    })
    .then(response => response.json())
    .then(data => {
        isAdminLogged = data.logged;
        if (isAdminLogged) {
            showAdminControls();
            loadAnnouncements();
        }
    });
}

toggleAdminBtn.addEventListener('click', function() {
    adminPanel.classList.add('active');
});

closeAdminBtn.addEventListener('click', function() {
    adminPanel.classList.remove('active');
});

// Закрытие админ-панели при клике вне её
adminPanel.addEventListener('click', function(e) {
    if (e.target === adminPanel) {
        adminPanel.classList.remove('active');
    }
});

loginForm.addEventListener('submit', function(e) {
    e.preventDefault();
    
    const username = document.getElementById('adminUsername').value;
    const password = document.getElementById('adminPassword').value;
    
    const submitBtn = loginForm.querySelector('button[type="submit"]');
    const originalText = submitBtn.textContent;
    submitBtn.disabled = true;
    submitBtn.textContent = 'Вход...';
    
    fetch('php/admin_login.php', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: `action=login&username=${encodeURIComponent(username)}&password=${encodeURIComponent(password)}`
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            isAdminLogged = true;
            showAdminControls();
            loadAnnouncements();
            showSuccess('Вы авторизованы как администратор');
            loginForm.reset();
        } else {
            showError(data.error || 'Ошибка при входе');
        }
    })
    .catch(error => {
        console.error('Ошибка:', error);
        showError('Ошибка при входе');
    })
    .finally(() => {
        submitBtn.disabled = false;
        submitBtn.textContent = originalText;
    });
});

function showAdminControls() {
    adminLoginForm.style.display = 'none';
    adminControlsSection.style.display = 'block';
    renderAdminAnnouncements();
}

logoutBtn.addEventListener('click', function() {
    fetch('php/admin_login.php', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: 'action=logout'
    })
    .then(response => response.json())
    .then(data => {
        isAdminLogged = false;
        adminLoginForm.style.display = 'block';
        adminControlsSection.style.display = 'none';
        loginForm.reset();
        document.getElementById('adminUsername').value = '';
        document.getElementById('adminPassword').value = '';
        loadAnnouncements();
        showSuccess('Вы вышли из аккаунта администратора');
    });
});

function toggleAnnouncementStatus(id, currentStatus) {
    const newStatus = currentStatus === 'active' ? 'hidden' : 'active';
    
    fetch('php/api_announcements.php', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: `action=toggle&id=${id}&status=${currentStatus}`
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            // Обновляем статус в локальном массиве
            const announcement = allAnnouncements.find(a => a.id === parseInt(id));
            if (announcement) {
                announcement.status = data.newStatus;
            }
            renderAdminAnnouncements();
            loadAnnouncements();
            showSuccess(`Объявление ${data.newStatus === 'active' ? 'активировано' : 'скрыто'}`);
        } else {
            showError(data.error || 'Ошибка при изменении статуса');
        }
    })
    .catch(error => {
        console.error('Ошибка:', error);
        showError('Ошибка при изменении статуса');
    });
}

function deleteAnnouncement(id) {
    if (!confirm('Вы уверены, что хотите удалить это объявление? Это действие необратимо.')) {
        return;
    }
    
    fetch('php/api_announcements.php', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: `action=delete&id=${id}`
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            allAnnouncements = allAnnouncements.filter(a => a.id !== parseInt(id));
            filteredAnnouncements = filteredAnnouncements.filter(a => a.id !== parseInt(id));
            renderAnnouncements();
            renderAdminAnnouncements();
            showSuccess('Объявление удалено');
        } else {
            showError(data.error || 'Ошибка при удалении объявления');
        }
    })
    .catch(error => {
        console.error('Ошибка:', error);
        showError('Ошибка при удалении объявления');
    });
}

function setupEventListeners() {
    openFormBtn.addEventListener('click', openAnnouncementModal);
    closeFormBtn.addEventListener('click', closeAnnouncementModal);
    closeViewBtn.addEventListener('click', closeViewModal);
    
    // Закрытие модалей при клике вне их
    announcementModal.addEventListener('click', function(e) {
        if (e.target === announcementModal) {
            closeAnnouncementModal();
        }
    });
    
    viewModal.addEventListener('click', function(e) {
        if (e.target === viewModal) {
            closeViewModal();
        }
    });
}

function showError(message) {
    showNotification(message, 'error');
}

function showSuccess(message) {
    showNotification(message, 'success');
}

function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `${type}-message`;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        z-index: 3000;
        animation: slideUp 0.3s ease;
        max-width: 400px;
    `;
    notification.innerHTML = message;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'fadeOut 0.3s ease forwards';
        setTimeout(() => notification.remove(), 300);
    }, 5000);
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function formatPhoneDisplay(phone) {
    return phone.replace(/(\d{1})(\d{3})(\d{3})(\d{2})(\d{2})/, '+$1 ($2) $3-$4-$5');
}
