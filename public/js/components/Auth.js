const Auth = {
    container: document.getElementById('auth-container'),
    
    render() {
        this.container.innerHTML = `
            <div class="auth-container">
                <div class="auth-header">
                    <h1 class="auth-title">Санаторий</h1>
                    <p class="auth-subtitle">Панель управления</p>
                </div>
                
                <div class="auth-tabs">
                    <button class="auth-tab active" onclick="Auth.showLogin()">Вход</button>
                    <button class="auth-tab" onclick="Auth.showRegister()">Регистрация</button>
                </div>
                
                <!-- Форма входа -->
                <div id="login-form" class="auth-form">
                    <form onsubmit="Auth.handleLogin(event)">
                        <div class="form-group">
                            <label>Имя пользователя</label>
                            <input type="text" id="login-username" placeholder="Введите имя пользователя" required>
                        </div>
                        
                        <div class="form-group">
                            <label>Пароль</label>
                            <input type="password" id="login-password" placeholder="Введите пароль" required>
                        </div>
                        
                        <button type="submit" class="btn-primary">Войти</button>
                    </form>
                </div>
                
                <!-- Форма регистрации -->
                <div id="register-form" class="auth-form hidden">
                    <form onsubmit="Auth.handleRegister(event)">
                        <div class="form-group">
                            <label>Полное имя</label>
                            <input type="text" id="register-fullname" placeholder="Иванов Иван Иванович" required>
                        </div>
                        
                        <div class="form-group">
                            <label>Имя пользователя</label>
                            <input type="text" id="register-username" placeholder="ivan_ivanov" required>
                        </div>
                        
                        <div class="form-group">
                            <label>Email</label>
                            <input type="email" id="register-email" placeholder="ivan@mail.ru" required>
                        </div>
                        
                        <div class="form-group">
                            <label>Пароль</label>
                            <input type="password" id="register-password" placeholder="Минимум 6 символов" required>
                        </div>
                        
                        <div class="form-group">
                            <label>Подтверждение пароля</label>
                            <input type="password" id="register-confirm" placeholder="Повторите пароль" required>
                        </div>
                        
                        <button type="submit" class="btn-primary">Зарегистрироваться</button>
                    </form>
                </div>
            </div>
        `;
    },
    
    showLogin() {
        document.querySelector('.auth-tab.active')?.classList.remove('active');
        document.querySelectorAll('.auth-tab')[0]?.classList.add('active');
        document.getElementById('login-form')?.classList.remove('hidden');
        document.getElementById('register-form')?.classList.add('hidden');
    },
    
    showRegister() {
        document.querySelector('.auth-tab.active')?.classList.remove('active');
        document.querySelectorAll('.auth-tab')[1]?.classList.add('active');
        document.getElementById('register-form')?.classList.remove('hidden');
        document.getElementById('login-form')?.classList.add('hidden');
    },
    
    async handleLogin(event) {
        event.preventDefault();
        
        const username = document.getElementById('login-username')?.value;
        const password = document.getElementById('login-password')?.value;
        
        if (!username || !password) {
            alert('Заполните все поля');
            return;
        }
        
        try {
            const result = await API.login({ username, password });
            
            if (result.token) {
                document.getElementById('user-name').textContent = result.user?.full_name || username;
                this.container.style.display = 'none';
                document.getElementById('main-container').style.display = 'block';
                App.init();
            }
        } catch (error) {
            alert(error.error || 'Ошибка входа');
        }
    },
    
    async handleRegister(event) {
        event.preventDefault();
        
        const fullname = document.getElementById('register-fullname')?.value;
        const username = document.getElementById('register-username')?.value;
        const email = document.getElementById('register-email')?.value;
        const password = document.getElementById('register-password')?.value;
        const confirm = document.getElementById('register-confirm')?.value;
        
        if (!fullname || !username || !email || !password || !confirm) {
            alert('Заполните все поля');
            return;
        }
        
        if (password !== confirm) {
            alert('Пароли не совпадают');
            return;
        }
        
        if (password.length < 6) {
            alert('Пароль должен быть не менее 6 символов');
            return;
        }
        
        const userData = {
            username: username,
            password: password,
            email: email,
            full_name: fullname,
            role: 'admin'
        };
        
        try {
            const result = await API.register(userData);
            alert('Регистрация успешна! Теперь вы можете войти.');
            this.showLogin();
            document.getElementById('register-form').reset();
        } catch (error) {
            alert(error.error || 'Ошибка регистрации');
        }
    }
};