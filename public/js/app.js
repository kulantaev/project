const App = {
    currentPage: 'dashboard',
    
    init() {
        console.log('App initialized');
        console.log('API object:', window.API);
        
        const token = API.getToken();
        console.log('Token from storage:', token);
        
        // Проверяем валидность токена
        if (token && token !== 'undefined' && token !== 'null') {
            console.log('Token found, showing main container');
            // Устанавливаем токен в заголовки axios
            axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
            
            document.getElementById('auth-container').style.display = 'none';
            document.getElementById('main-container').style.display = 'block';
            
            // Загружаем имя пользователя
            this.loadUserInfo();
            
            this.setupEventListeners();
            this.loadPage('dashboard');
        } else {
            console.log('No valid token, showing auth');
            API.removeToken(); // Очищаем невалидный токен
            document.getElementById('auth-container').style.display = 'block';
            document.getElementById('main-container').style.display = 'none';
            
            if (typeof Auth !== 'undefined') {
                Auth.render();
            } else {
                console.error('Auth component not loaded');
            }
        }
    },
    
    async loadUserInfo() {
        try {
            // Пытаемся получить информацию о пользователе
            const response = await axios.get('/api/auth/profile', {
                headers: {
                    'Authorization': `Bearer ${API.getToken()}`
                }
            });
            document.getElementById('user-name').textContent = response.data.full_name || response.data.username;
        } catch (error) {
            console.error('Error loading user info:', error);
            // Если ошибка авторизации - выходим
            if (error.response?.status === 401) {
                API.removeToken();
                window.location.reload();
            }
        }
    },
    
    setupEventListeners() {
        const navLinks = document.querySelectorAll('.nav-menu a');
        navLinks.forEach(link => {
            link.removeEventListener('click', this.handleNavClick);
            link.addEventListener('click', this.handleNavClick.bind(this));
        });
        
        const logoutBtn = document.getElementById('logout-btn');
        if (logoutBtn) {
            logoutBtn.removeEventListener('click', this.handleLogout);
            logoutBtn.addEventListener('click', this.handleLogout.bind(this));
        }
    },
    
    handleNavClick(e) {
        e.preventDefault();
        const page = e.target.dataset.page;
        this.loadPage(page);
    },
    
    handleLogout() {
        console.log('Logout clicked');
        API.removeToken();
        delete axios.defaults.headers.common['Authorization'];
        window.location.reload();
    },
    
    async loadPage(page) {
        console.log('Loading page:', page);
        this.currentPage = page;
        
        // Update active menu
        document.querySelectorAll('.nav-menu a').forEach(link => {
            if (link.dataset.page === page) {
                link.classList.add('active');
            } else {
                link.classList.remove('active');
            }
        });
        
        const content = document.getElementById('content');
        if (!content) return;
        
        // Показываем загрузку
        content.innerHTML = '<div class="loader">Загрузка...</div>';
        
        try {
            switch(page) {
                case 'dashboard':
                    if (typeof Dashboard !== 'undefined') {
                        await Dashboard.render();
                    }
                    break;
                case 'patients':
                    if (typeof Patients !== 'undefined') {
                        await Patients.render();
                    }
                    break;
                case 'rooms':
                    if (typeof Rooms !== 'undefined') {
                        await Rooms.render();
                    }
                    break;
                case 'bookings':
                    if (typeof Bookings !== 'undefined') {
                        await Bookings.render();
                    }
                    break;
                case 'services':
                    if (typeof Services !== 'undefined') {
                        await Services.render();
                    }
                    break;
                default:
                    content.innerHTML = '<div class="error">Страница не найдена</div>';
            }
        } catch (error) {
            console.error('Error loading page:', error);
            content.innerHTML = '<div class="error">Ошибка загрузки страницы</div>';
        }
    }
};

// Ждем загрузки DOM
document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM loaded');
    // Небольшая задержка чтобы убедиться что все скрипты загружены
    setTimeout(() => {
        App.init();
    }, 100);
});