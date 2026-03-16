const Services = {
    modal: null,
    
    render() {
        const content = document.getElementById('content');
        content.innerHTML = `
            <div class="services-page">
                <div class="page-header">
                    <h2>Управление услугами</h2>
                    <button class="btn-primary" onclick="Services.showModal()">Добавить услугу</button>
                </div>
                
                <div class="table-container">
                    <table id="services-table">
                        <thead>
                            <tr>
                                <th>Название</th>
                                <th>Категория</th>
                                <th>Цена</th>
                                <th>Длительность</th>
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
            
            <div id="service-modal" class="modal">
                <div class="modal-content">
                    <div class="modal-header">
                        <h3 id="service-modal-title">Добавить услугу</h3>
                        <span class="close" onclick="Services.closeModal()">&times;</span>
                    </div>
                    <form id="service-form" onsubmit="Services.handleSubmit(event)">
                        <input type="hidden" id="service-id">
                        
                        <div class="form-group">
                            <label>Название услуги *</label>
                            <input type="text" id="service-name" required>
                        </div>
                        
                        <div class="form-group">
                            <label>Категория</label>
                            <input type="text" id="service-category" placeholder="Например: Лечение, Процедуры, Питание">
                        </div>
                        
                        <div class="form-group">
                            <label>Цена (₽) *</label>
                            <input type="number" id="service-price" min="0" step="0.01" required>
                        </div>
                        
                        <div class="form-group">
                            <label>Длительность (минут)</label>
                            <input type="number" id="service-duration" min="0">
                        </div>
                        
                        <div class="form-group">
                            <label>Описание</label>
                            <textarea id="service-description" rows="3"></textarea>
                        </div>
                        
                        <div class="form-group">
                            <label>
                                <input type="checkbox" id="service-active" checked>
                                Активна
                            </label>
                        </div>
                        
                        <button type="submit" class="btn-primary">Сохранить</button>
                    </form>
                </div>
            </div>
        `;
        
        this.modal = document.getElementById('service-modal');
        this.loadServices();
    },
    
    async loadServices() {
        try {
            const services = await API.getServices();
            this.displayServices(services);
        } catch (error) {
            console.error('Error loading services:', error);
        }
    },
    
    displayServices(services) {
        const tbody = document.querySelector('#services-table tbody');
        
        if (services.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" style="text-align: center;">Нет данных</td></tr>';
            return;
        }
        
        tbody.innerHTML = services.map(service => `
            <tr>
                <td>${service.service_name}</td>
                <td>${service.category || '-'}</td>
                <td>${service.price} ₽</td>
                <td>${service.duration_minutes ? service.duration_minutes + ' мин' : '-'}</td>
                <td>
                    <span class="status-badge ${service.is_active ? 'status-active' : 'status-cancelled'}">
                        ${service.is_active ? 'Активна' : 'Неактивна'}
                    </span>
                </td>
                <td class="action-buttons">
                    <button class="btn-edit" onclick="Services.editService(${service.id})">Редактировать</button>
                    <button class="btn-delete" onclick="Services.deleteService(${service.id})">Удалить</button>
                </td>
            </tr>
        `).join('');
    },
    
    showModal(service = null) {
        if (service) {
            document.getElementById('service-modal-title').textContent = 'Редактировать услугу';
            document.getElementById('service-id').value = service.id;
            document.getElementById('service-name').value = service.service_name;
            document.getElementById('service-category').value = service.category || '';
            document.getElementById('service-price').value = service.price;
            document.getElementById('service-duration').value = service.duration_minutes || '';
            document.getElementById('service-description').value = service.description || '';
            document.getElementById('service-active').checked = service.is_active;
        } else {
            document.getElementById('service-modal-title').textContent = 'Добавить услугу';
            document.getElementById('service-form').reset();
            document.getElementById('service-id').value = '';
            document.getElementById('service-active').checked = true;
        }
        
        this.modal.classList.add('show');
    },
    
    closeModal() {
        this.modal.classList.remove('show');
    },
    
    async handleSubmit(event) {
        event.preventDefault();
        
        const serviceData = {
            service_name: document.getElementById('service-name').value,
            category: document.getElementById('service-category').value,
            price: parseFloat(document.getElementById('service-price').value),
            duration_minutes: parseInt(document.getElementById('service-duration').value) || null,
            description: document.getElementById('service-description').value,
            is_active: document.getElementById('service-active').checked
        };
        
        const id = document.getElementById('service-id').value;
        
        try {
            if (id) {
                await API.updateService(id, serviceData);
            } else {
                await API.createService(serviceData);
            }
            
            this.closeModal();
            this.loadServices();
        } catch (error) {
            alert(error.error || 'Ошибка сохранения');
        }
    },
    
    async editService(id) {
        try {
            const service = await API.getService(id);
            this.showModal(service);
        } catch (error) {
            alert('Ошибка загрузки данных услуги');
        }
    },
    
    async deleteService(id) {
        if (confirm('Вы уверены, что хотите удалить эту услугу?')) {
            try {
                await API.deleteService(id);
                this.loadServices();
            } catch (error) {
                alert(error.error || 'Ошибка удаления');
            }
        }
    }
};