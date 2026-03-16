const Patients = {
    modal: null,
    
    render() {
        const content = document.getElementById('content');
        content.innerHTML = `
            <div class="patients-page">
                <div class="page-header">
                    <h2>Управление пациентами</h2>
                    <button class="btn-primary" onclick="Patients.showModal()">Добавить пациента</button>
                </div>
                
                <div class="search-box">
                    <input type="text" id="patient-search" placeholder="Поиск по имени, паспорту или телефону...">
                    <button onclick="Patients.search()">Поиск</button>
                </div>
                
                <div class="table-container">
                    <table id="patients-table">
                        <thead>
                            <tr>
                                <th>ФИО</th>
                                <th>Дата рождения</th>
                                <th>Паспорт</th>
                                <th>Телефон</th>
                                <th>Email</th>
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
            
            <div id="patient-modal" class="modal">
                <div class="modal-content">
                    <div class="modal-header">
                        <h3 id="modal-title">Добавить пациента</h3>
                        <span class="close" onclick="Patients.closeModal()">&times;</span>
                    </div>
                    <form id="patient-form" onsubmit="Patients.handleSubmit(event)">
                        <input type="hidden" id="patient-id">
                        
                        <div class="form-group">
                            <label>Фамилия *</label>
                            <input type="text" id="last-name" required>
                        </div>
                        
                        <div class="form-group">
                            <label>Имя *</label>
                            <input type="text" id="first-name" required>
                        </div>
                        
                        <div class="form-group">
                            <label>Отчество</label>
                            <input type="text" id="middle-name">
                        </div>
                        
                        <div class="form-group">
                            <label>Дата рождения *</label>
                            <input type="date" id="birth-date" required>
                        </div>
                        
                        <div class="form-group">
                            <label>Номер паспорта *</label>
                            <input type="text" id="passport-number" required>
                        </div>
                        
                        <div class="form-group">
                            <label>Телефон *</label>
                            <input type="tel" id="phone" required>
                        </div>
                        
                        <div class="form-group">
                            <label>Email</label>
                            <input type="email" id="email">
                        </div>
                        
                        <div class="form-group">
                            <label>Адрес</label>
                            <textarea id="address" rows="3"></textarea>
                        </div>
                        
                        <div class="form-group">
                            <label>История болезни</label>
                            <textarea id="medical-history" rows="3"></textarea>
                        </div>
                        
                        <button type="submit" class="btn-primary">Сохранить</button>
                    </form>
                </div>
            </div>
        `;
        
        this.modal = document.getElementById('patient-modal');
        this.loadPatients();
    },
    
    async loadPatients() {
        try {
            const patients = await API.getPatients();
            this.displayPatients(patients);
        } catch (error) {
            console.error('Error loading patients:', error);
        }
    },
    
    displayPatients(patients) {
        const tbody = document.querySelector('#patients-table tbody');
        
        if (patients.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" style="text-align: center;">Нет данных</td></tr>';
            return;
        }
        
        tbody.innerHTML = patients.map(patient => `
            <tr>
                <td>${patient.last_name} ${patient.first_name} ${patient.middle_name || ''}</td>
                <td>${new Date(patient.birth_date).toLocaleDateString()}</td>
                <td>${patient.passport_number}</td>
                <td>${patient.phone}</td>
                <td>${patient.email || '-'}</td>
                <td class="action-buttons">
                    <button class="btn-edit" onclick="Patients.editPatient(${patient.id})">Редактировать</button>
                    <button class="btn-delete" onclick="Patients.deletePatient(${patient.id})">Удалить</button>
                    <button class="btn-view" onclick="Patients.viewHistory(${patient.id})">История</button>
                </td>
            </tr>
        `).join('');
    },
    
    showModal(patient = null) {
        if (patient) {
            document.getElementById('modal-title').textContent = 'Редактировать пациента';
            document.getElementById('patient-id').value = patient.id;
            document.getElementById('last-name').value = patient.last_name;
            document.getElementById('first-name').value = patient.first_name;
            document.getElementById('middle-name').value = patient.middle_name || '';
            document.getElementById('birth-date').value = patient.birth_date.split('T')[0];
            document.getElementById('passport-number').value = patient.passport_number;
            document.getElementById('phone').value = patient.phone;
            document.getElementById('email').value = patient.email || '';
            document.getElementById('address').value = patient.address || '';
            document.getElementById('medical-history').value = patient.medical_history || '';
        } else {
            document.getElementById('modal-title').textContent = 'Добавить пациента';
            document.getElementById('patient-form').reset();
            document.getElementById('patient-id').value = '';
        }
        
        this.modal.classList.add('show');
    },
    
    closeModal() {
        this.modal.classList.remove('show');
    },
    
    async handleSubmit(event) {
        event.preventDefault();
        
        const patientData = {
            first_name: document.getElementById('first-name').value,
            last_name: document.getElementById('last-name').value,
            middle_name: document.getElementById('middle-name').value,
            birth_date: document.getElementById('birth-date').value,
            passport_number: document.getElementById('passport-number').value,
            phone: document.getElementById('phone').value,
            email: document.getElementById('email').value,
            address: document.getElementById('address').value,
            medical_history: document.getElementById('medical-history').value
        };
        
        const id = document.getElementById('patient-id').value;
        
        try {
            if (id) {
                await API.updatePatient(id, patientData);
            } else {
                await API.createPatient(patientData);
            }
            
            this.closeModal();
            this.loadPatients();
        } catch (error) {
            alert(error.error || 'Ошибка сохранения');
        }
    },
    
    async editPatient(id) {
        try {
            const patient = await API.getPatient(id);
            this.showModal(patient);
        } catch (error) {
            alert('Ошибка загрузки данных пациента');
        }
    },
    
    async deletePatient(id) {
        if (confirm('Вы уверены, что хотите удалить этого пациента?')) {
            try {
                await API.deletePatient(id);
                this.loadPatients();
            } catch (error) {
                alert(error.error || 'Ошибка удаления');
            }
        }
    },
    
    async search() {
        const query = document.getElementById('patient-search').value;
        if (!query) {
            this.loadPatients();
            return;
        }
        
        try {
            const patients = await API.searchPatients(query);
            this.displayPatients(patients);
        } catch (error) {
            console.error('Error searching patients:', error);
        }
    },
    
    async viewHistory(id) {
        try {
            const patient = await API.getPatient(id);
            const bookings = await API.getBookings();
            const patientBookings = bookings.filter(b => b.patient_id === id);
            
            // Show patient history in a modal or new section
            alert(`История пациента ${patient.last_name} ${patient.first_name}:\n` +
                  `Всего бронирований: ${patientBookings.length}\n` +
                  `Активных: ${patientBookings.filter(b => b.status === 'active').length}`);
        } catch (error) {
            console.error('Error viewing history:', error);
        }
    }
};