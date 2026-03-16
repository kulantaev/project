// Глобальный объект API
const API = {
    baseURL: '/api',
    
    setToken(token) {
        console.log('Setting token:', token ? 'Token received' : 'No token');
        if (token) {
            localStorage.setItem('token', token);
            // Также устанавливаем в axios для всех последующих запросов
            axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        }
    },
    
    getToken() {
        const token = localStorage.getItem('token');
        console.log('Getting token from storage:', token ? 'Token exists' : 'No token');
        return token;
    },
    
    removeToken() {
        console.log('Removing token');
        localStorage.removeItem('token');
        delete axios.defaults.headers.common['Authorization'];
    },
    
    async request(method, url, data = null) {
        try {
            console.log(`Making ${method} request to ${url}`, data);
            
            const config = {
                method: method,
                url: this.baseURL + url,
                data: data,
                headers: {}
            };
            
            const token = this.getToken();
            if (token) {
                config.headers['Authorization'] = `Bearer ${token}`;
            }
            
            const response = await axios(config);
            console.log('Response:', response.data);
            return response.data;
        } catch (error) {
            console.error('API Error:', error.response || error);
            
            // Если ошибка 401 (неавторизован) - удаляем токен
            if (error.response?.status === 401) {
                console.log('Unauthorized, removing token');
                this.removeToken();
                // Перенаправляем на страницу входа
                window.location.reload();
            }
            
            throw error.response?.data || { error: 'Ошибка соединения с сервером' };
        }
    },
    
    // Auth
    async register(userData) {
        return this.request('post', '/auth/register', userData);
    },
    
    async login(credentials) {
        console.log('Login attempt for user:', credentials.username);
        const data = await this.request('post', '/auth/login', credentials);
        console.log('Login response:', data);
        
        if (data.token) {
            console.log('Token received, saving...');
            this.setToken(data.token);
            
            // Проверяем, что токен сохранился
            const savedToken = this.getToken();
            console.log('Token saved:', savedToken ? 'Yes' : 'No');
        }
        return data;
    },
    
    // Patients
    async getPatients() {
        return this.request('get', '/patients');
    },
    
    async getPatient(id) {
        return this.request('get', `/patients/${id}`);
    },
    
    async createPatient(patientData) {
        return this.request('post', '/patients', patientData);
    },
    
    async updatePatient(id, patientData) {
        return this.request('put', `/patients/${id}`, patientData);
    },
    
    async deletePatient(id) {
        return this.request('delete', `/patients/${id}`);
    },
    
    async searchPatients(query) {
        return this.request('get', `/patients/search?q=${query}`);
    },
    
    // Rooms
    async getRooms() {
        return this.request('get', '/rooms');
    },
    
    async getRoom(id) {
        return this.request('get', `/rooms/${id}`);
    },
    
    async createRoom(roomData) {
        return this.request('post', '/rooms', roomData);
    },
    
    async updateRoom(id, roomData) {
        return this.request('put', `/rooms/${id}`, roomData);
    },
    
    async deleteRoom(id) {
        return this.request('delete', `/rooms/${id}`);
    },
    
    async getAvailableRooms(checkIn, checkOut) {
        return this.request('get', `/rooms/available?checkIn=${checkIn}&checkOut=${checkOut}`);
    },
    
    // Bookings
    async getBookings() {
        return this.request('get', '/bookings');
    },
    
    async getBooking(id) {
        return this.request('get', `/bookings/${id}`);
    },
    
    async createBooking(bookingData) {
        return this.request('post', '/bookings', bookingData);
    },
    
    async updateBooking(id, bookingData) {
        return this.request('put', `/bookings/${id}`, bookingData);
    },
    
    async deleteBooking(id) {
        return this.request('delete', `/bookings/${id}`);
    },
    
    // Services
    async getServices() {
        return this.request('get', '/services');
    },
    
    async getService(id) {
        return this.request('get', `/services/${id}`);
    },
    
    async createService(serviceData) {
        return this.request('post', '/services', serviceData);
    },
    
    async updateService(id, serviceData) {
        return this.request('put', `/services/${id}`, serviceData);
    },
    
    async deleteService(id) {
        return this.request('delete', `/services/${id}`);
    }
};

// Делаем API глобально доступным
window.API = API;

console.log('API.js loaded successfully');