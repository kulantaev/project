const Dashboard = {
    async render() {
        const content = document.getElementById('content');
        content.innerHTML = '<div class="loader">Загрузка данных...</div>';
        
        try {
            const [stats, recentBookings] = await Promise.all([
                this.getStats(),
                this.getRecentBookings()
            ]);
            
            content.innerHTML = `
                <div class="dashboard">
                    <h2>Панель управления</h2>
                    
                    <div class="stats-grid">
                        <div class="stat-card">
                            <h3>Всего пациентов</h3>
                            <div class="stat-value">${stats.totalPatients || 0}</div>
                        </div>
                        <div class="stat-card">
                            <h3>Активные бронирования</h3>
                            <div class="stat-value">${stats.activeBookings || 0}</div>
                        </div>
                        <div class="stat-card">
                            <h3>Доступные номера</h3>
                            <div class="stat-value">${stats.availableRooms || 0}</div>
                        </div>
                        <div class="stat-card">
                            <h3>Выручка за месяц</h3>
                            <div class="stat-value">${stats.monthlyRevenue || 0} ₽</div>
                        </div>
                    </div>
                    
                    <div class="recent-section">
                        <h3>Последние бронирования</h3>
                        <div class="table-container">
                            <table>
                                <thead>
                                    <tr>
                                        <th>Пациент</th>
                                        <th>Номер</th>
                                        <th>Заезд</th>
                                        <th>Выезд</th>
                                        <th>Статус</th>
                                        <th>Действия</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${recentBookings.map(booking => `
                                        <tr>
                                            <td>${booking.last_name} ${booking.first_name}</td>
                                            <td>${booking.room_number}</td>
                                            <td>${new Date(booking.check_in_date).toLocaleDateString()}</td>
                                            <td>${new Date(booking.check_out_date).toLocaleDateString()}</td>
                                            <td><span class="status-badge status-${booking.status}">${booking.status}</span></td>
                                            <td>
                                                <button class="btn-view" onclick="Bookings.viewDetails(${booking.id})">Просмотр</button>
                                            </td>
                                        </tr>
                                    `).join('')}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            `;
        } catch (error) {
            content.innerHTML = `<div class="error">Ошибка загрузки данных: ${error.message}</div>`;
        }
    },
    
    async getStats() {
        try {
            const [patients, rooms, bookings] = await Promise.all([
                API.getPatients(),
                API.getRooms(),
                API.getBookings()
            ]);
            
            const activeBookings = bookings.filter(b => b.status === 'active').length;
            const availableRooms = rooms.filter(r => r.is_available).length;
            
            // Calculate monthly revenue
            const now = new Date();
            const monthlyRevenue = bookings
                .filter(b => {
                    const date = new Date(b.created_at);
                    return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
                })
                .reduce((sum, b) => sum + (parseFloat(b.total_price) || 0), 0);
            
            return {
                totalPatients: patients.length,
                activeBookings,
                availableRooms,
                monthlyRevenue: monthlyRevenue.toFixed(2)
            };
        } catch (error) {
            console.error('Error getting stats:', error);
            return {};
        }
    },
    
    async getRecentBookings() {
        try {
            const bookings = await API.getBookings();
            return bookings.slice(0, 10); // Return last 10 bookings
        } catch (error) {
            console.error('Error getting recent bookings:', error);
            return [];
        }
    }
};