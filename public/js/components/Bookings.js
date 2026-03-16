const Bookings = {
    modal: null,
    
    render() {
        const content = document.getElementById('content');
        content.innerHTML = `
            <div class="bookings-page">
                <div class="page-header">
                    <h2>Управление бронированиями</h2>
                    <button class="btn-primary" onclick="Bookings.showModal()">Новое бронирование</button>
                </div>
                
                <div class="table-container">
                    <table id="bookings-table">
                        <thead>
                            <tr>
                                <th>Пациент</th>
                                <th>Номер</th>
                                <th>Заезд</th>
                                <th>Выезд</th>
                                <th>Сумма</th>
                                <th>Статус</th>
                                <th>Действия</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td colspan="7" class="loader">Загрузка...</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
            
            <div id="booking-modal" class="modal">
                <div class="modal-content">
                    <div class="modal-header">
                        <h3 id="booking-modal-title">Новое бронирование</h3>
                        <span class="close" onclick="Bookings.closeModal()">&times;</span>
                    </div>
                    <form id="booking-form" onsubmit="Bookings.handleSubmit(event)">
                        <input type="hidden" id="booking-id">
                        
                        <div class="form-group">
                            <label>Пациент *</label>
                            <select id="patient-id" required>
                                <option value="">Выберите пациента</option>
                            </select>
                        </div>
                        
                        <div class="form-group">
                            <label>Номер *</label>
                            <select id="room-id" required>
                                <option value="">Выберите номер</option>
                            </select>
                        </div>
                        
                        <div class="form-group">
                            <label>Дата заезда *</label>
                            <input type="date" id="check-in" required onchange="Bookings.updateTotalPrice()">
                        </div>
                        
                        <div class="form-group">
                            <label>Дата выезда *</label>
                            <input type="date" id="check-out" required onchange="Bookings.updateTotalPrice()">
                        </div>
                        
                        <div class="form-group">
                            <label>Общая сумма</label>
                            <input type="number" id="total-price" readonly class="form-control">
                        </div>
                        
                        <div class="form-group">
                            <label>Примечания</label>
                            <textarea id="booking-notes" rows="3"></textarea>
                        </div>
                        
                        <button type="submit" class="btn-primary">Сохранить</button>
                    </form>
                </div>
            </div>
        `;
        
        this.modal = document.getElementById('booking-modal');
        this.loadBookings();
        this.loadPatientsForSelect();
        this.loadRoomsForSelect();
    },
    
    async loadBookings() {
        try {
            const bookings = await API.getBookings();
            this.displayBookings(bookings);
        } catch (error) {
            console.error('Error loading bookings:', error);
        }
    },
    
    displayBookings(bookings) {
        const tbody = document.querySelector('#bookings-table tbody');
        
        if (bookings.length === 0) {
            tbody.innerHTML = '<tr><td colspan="7" style="text-align: center;">Нет данных</td></tr>';
            return;
        }
        
        tbody.innerHTML = bookings.map(booking => `
            <tr>
                <td>${booking.last_name} ${booking.first_name}</td>
                <td>${booking.room_number}</td>
                <td>${new Date(booking.check_in_date).toLocaleDateString()}</td>
                <td>${new Date(booking.check_out_date).toLocaleDateString()}</td>
                <td>${booking.total_price} ₽</td>
                <td>
                    <span class="status-badge status-${booking.status}">
                        ${this.getStatusName(booking.status)}
                    </span>
                </td>
                <td class="action-buttons">
                    <button class="btn-edit" onclick="Bookings.editBooking(${booking.id})">Редактировать</button>
                    <button class="btn-delete" onclick="Bookings.deleteBooking(${booking.id})">Отменить</button>
                    <button class="btn-view" onclick="Bookings.viewDetails(${booking.id})">Детали</button>
                </td>
            </tr>
        `).join('');
    },
    
    getStatusName(status) {
        const statuses = {
            'active': 'Активно',
            'completed': 'Завершено',
            'cancelled': 'Отменено'
        };
        return statuses[status] || status;
    },
    
    async loadPatientsForSelect() {
        try {
            const patients = await API.getPatients();
            const select = document.getElementById('patient-id');
            patients.forEach(patient => {
                const option = document.createElement('option');
                option.value = patient.id;
                option.textContent = `${patient.last_name} ${patient.first_name}`;
                select.appendChild(option);
            });
        } catch (error) {
            console.error('Error loading patients:', error);
        }
    },
    
    async loadRoomsForSelect() {
        try {
            const rooms = await API.getRooms();
            const select = document.getElementById('room-id');
            rooms.forEach(room => {
                if (room.is_available) {
                    const option = document.createElement('option');
                    option.value = room.id;
                    option.textContent = `${room.room_number} - ${room.room_type} (${room.price_per_day} ₽/день)`;
                    option.dataset.price = room.price_per_day;
                    select.appendChild(option);
                }
            });
        } catch (error) {
            console.error('Error loading rooms:', error);
        }
    },
    
    updateTotalPrice() {
        const checkIn = new Date(document.getElementById('check-in').value);
        const checkOut = new Date(document.getElementById('check-out').value);
        const roomSelect = document.getElementById('room-id');
        const selectedOption = roomSelect.options[roomSelect.selectedIndex];
        
        if (checkIn && checkOut && checkOut > checkIn && selectedOption && selectedOption.dataset.price) {
            const days = Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24));
            const pricePerDay = parseFloat(selectedOption.dataset.price);
            const total = days * pricePerDay;
            document.getElementById('total-price').value = total.toFixed(2);
        }
    },
    
    showModal(booking = null) {
        if (booking) {
            document.getElementById('booking-modal-title').textContent = 'Редактировать бронирование';
            document.getElementById('booking-id').value = booking.id;
            document.getElementById('patient-id').value = booking.patient_id;
            document.getElementById('room-id').value = booking.room_id;
            document.getElementById('check-in').value = booking.check_in_date.split('T')[0];
            document.getElementById('check-out').value = booking.check_out_date.split('T')[0];
            document.getElementById('total-price').value = booking.total_price;
            document.getElementById('booking-notes').value = booking.notes || '';
        } else {
            document.getElementById('booking-modal-title').textContent = 'Новое бронирование';
            document.getElementById('booking-form').reset();
            document.getElementById('booking-id').value = '';
        }
        
        this.modal.classList.add('show');
    },
    
    closeModal() {
        this.modal.classList.remove('show');
    },
    
    async handleSubmit(event) {
        event.preventDefault();
        
        const bookingData = {
            patient_id: parseInt(document.getElementById('patient-id').value),
            room_id: parseInt(document.getElementById('room-id').value),
            check_in_date: document.getElementById('check-in').value,
            check_out_date: document.getElementById('check-out').value,
            total_price: parseFloat(document.getElementById('total-price').value),
            notes: document.getElementById('booking-notes').value
        };
        
        const id = document.getElementById('booking-id').value;
        
        try {
            if (id) {
                await API.updateBooking(id, bookingData);
            } else {
                await API.createBooking(bookingData);
            }
            
            this.closeModal();
            this.loadBookings();
        } catch (error) {
            alert(error.error || 'Ошибка сохранения');
        }
    },
    
    async editBooking(id) {
        try {
            const booking = await API.getBooking(id);
            this.showModal(booking);
        } catch (error) {
            alert('Ошибка загрузки данных бронирования');
        }
    },
    
    async deleteBooking(id) {
        if (confirm('Вы уверены, что хотите отменить это бронирование?')) {
            try {
                await API.deleteBooking(id);
                this.loadBookings();
            } catch (error) {
                alert(error.error || 'Ошибка отмены');
            }
        }
    },
    
    async viewDetails(id) {
        try {
            const booking = await API.getBooking(id);
            const services = await API.request('get', `/bookings/${id}/services`);
            
            let message = `Детали бронирования:\n\n`;
            message += `Пациент: ${booking.last_name} ${booking.first_name}\n`;
            message += `Номер: ${booking.room_number}\n`;
            message += `Заезд: ${new Date(booking.check_in_date).toLocaleDateString()}\n`;
            message += `Выезд: ${new Date(booking.check_out_date).toLocaleDateString()}\n`;
            message += `Сумма: ${booking.total_price} ₽\n`;
            message += `Статус: ${this.getStatusName(booking.status)}\n`;
            
            if (services.length > 0) {
                message += `\nДополнительные услуги:\n`;
                services.forEach(service => {
                    message += `- ${service.service_name}: ${service.quantity} x ${service.price} ₽\n`;
                });
            }
            
            alert(message);
        } catch (error) {
            console.error('Error viewing booking details:', error);
        }
    }
};