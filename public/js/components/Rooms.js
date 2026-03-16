const Rooms = {
    modal: null,
    
    render() {
        const content = document.getElementById('content');
        content.innerHTML = `
            <div class="rooms-page">
                <div class="page-header">
                    <h2>Управление номерами</h2>
                    <button class="btn-primary" onclick="Rooms.showModal()">Добавить номер</button>
                </div>
                
                <div class="table-container">
                    <table id="rooms-table">
                        <thead>
                            <tr>
                                <th>Номер</th>
                                <th>Тип</th>
                                <th>Вместимость</th>
                                <th>Цена за день</th>
                                <th>Статус</th>
                                <th>Действия</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td colspan="6" class="loader">Загрузка...</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
            
            <div id="room-modal" class="modal">
                <div class="modal-content">
                    <div class="modal-header">
                        <h3 id="room-modal-title">Добавить номер</h3>
                        <span class="close" onclick="Rooms.closeModal()">&times;</span>
                    </div>
                    <form id="room-form" onsubmit="Rooms.handleSubmit(event)">
                        <input type="hidden" id="room-id">
                        
                        <div class="form-group">
                            <label>Номер комнаты *</label>
                            <input type="text" id="room-number" required>
                        </div>
                        
                        <div class="form-group">
                            <label>Тип номера *</label>
                            <select id="room-type" required>
                                <option value="">Выберите тип</option>
                                <option value="standard">Стандарт</option>
                                <option value="superior">Улучшенный</option>
                                <option value="suite">Люкс</option>
                                <option value="family">Семейный</option>
                            </select>
                        </div>
                        
                        <div class="form-group">
                            <label>Вместимость *</label>
                            <input type="number" id="capacity" min="1" max="6" required>
                        </div>
                        
                        <div class="form-group">
                            <label>Цена за день (₽) *</label>
                            <input type="number" id="price-per-day" min="0" step="0.01" required>
                        </div>
                        
                        <div class="form-group">
                            <label>Описание</label>
                            <textarea id="room-description" rows="3"></textarea>
                        </div>
                        
                        <div class="form-group">
                            <label>
                                <input type="checkbox" id="is-available" checked>
                                Доступен для бронирования
                            </label>
                        </div>
                        
                        <button type="submit" class="btn-primary">Сохранить</button>
                    </form>
                </div>
            </div>
        `;
        
        this.modal = document.getElementById('room-modal');
        this.loadRooms();
    },
    
    async loadRooms() {
        try {
            const rooms = await API.getRooms();
            this.displayRooms(rooms);
        } catch (error) {
            console.error('Error loading rooms:', error);
        }
    },
    
    displayRooms(rooms) {
        const tbody = document.querySelector('#rooms-table tbody');
        
        if (rooms.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" style="text-align: center;">Нет данных</td></tr>';
            return;
        }
        
        tbody.innerHTML = rooms.map(room => `
            <tr>
                <td>${room.room_number}</td>
                <td>${this.getRoomTypeName(room.room_type)}</td>
                <td>${room.capacity} чел.</td>
                <td>${room.price_per_day} ₽</td>
                <td>
                    <span class="status-badge ${room.is_available ? 'status-active' : 'status-cancelled'}">
                        ${room.is_available ? 'Доступен' : 'Занят'}
                    </span>
                </td>
                <td class="action-buttons">
                    <button class="btn-edit" onclick="Rooms.editRoom(${room.id})">Редактировать</button>
                    <button class="btn-delete" onclick="Rooms.deleteRoom(${room.id})">Удалить</button>
                    <button class="btn-view" onclick="Rooms.viewSchedule(${room.id})">Расписание</button>
                </td>
            </tr>
        `).join('');
    },
    
    getRoomTypeName(type) {
        const types = {
            'standard': 'Стандарт',
            'superior': 'Улучшенный',
            'suite': 'Люкс',
            'family': 'Семейный'
        };
        return types[type] || type;
    },
    
    showModal(room = null) {
        if (room) {
            document.getElementById('room-modal-title').textContent = 'Редактировать номер';
            document.getElementById('room-id').value = room.id;
            document.getElementById('room-number').value = room.room_number;
            document.getElementById('room-type').value = room.room_type;
            document.getElementById('capacity').value = room.capacity;
            document.getElementById('price-per-day').value = room.price_per_day;
            document.getElementById('room-description').value = room.description || '';
            document.getElementById('is-available').checked = room.is_available;
        } else {
            document.getElementById('room-modal-title').textContent = 'Добавить номер';
            document.getElementById('room-form').reset();
            document.getElementById('room-id').value = '';
            document.getElementById('is-available').checked = true;
        }
        
        this.modal.classList.add('show');
    },
    
    closeModal() {
        this.modal.classList.remove('show');
    },
    
    async handleSubmit(event) {
        event.preventDefault();
        
        const roomData = {
            room_number: document.getElementById('room-number').value,
            room_type: document.getElementById('room-type').value,
            capacity: parseInt(document.getElementById('capacity').value),
            price_per_day: parseFloat(document.getElementById('price-per-day').value),
            description: document.getElementById('room-description').value,
            is_available: document.getElementById('is-available').checked
        };
        
        const id = document.getElementById('room-id').value;
        
        try {
            if (id) {
                await API.updateRoom(id, roomData);
            } else {
                await API.createRoom(roomData);
            }
            
            this.closeModal();
            this.loadRooms();
        } catch (error) {
            alert(error.error || 'Ошибка сохранения');
        }
    },
    
    async editRoom(id) {
        try {
            const room = await API.getRoom(id);
            this.showModal(room);
        } catch (error) {
            alert('Ошибка загрузки данных номера');
        }
    },
    
    async deleteRoom(id) {
        if (confirm('Вы уверены, что хотите удалить этот номер?')) {
            try {
                await API.deleteRoom(id);
                this.loadRooms();
            } catch (error) {
                alert(error.error || 'Ошибка удаления');
            }
        }
    },
    
    async viewSchedule(id) {
        try {
            const bookings = await API.getBookings();
            const roomBookings = bookings.filter(b => b.room_id === id);
            
            let message = `Расписание номера:\n\n`;
            roomBookings.forEach(booking => {
                message += `${booking.last_name} ${booking.first_name}: ` +
                          `${new Date(booking.check_in_date).toLocaleDateString()} - ` +
                          `${new Date(booking.check_out_date).toLocaleDateString()}\n`;
            });
            
            if (roomBookings.length === 0) {
                message += 'Нет бронирований';
            }
            
            alert(message);
        } catch (error) {
            console.error('Error viewing schedule:', error);
        }
    }
};