
-- Таблица пользователей
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    full_name VARCHAR(200) NOT NULL,
    role VARCHAR(50) DEFAULT 'admin',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Таблица пациентов
CREATE TABLE patients (
    id SERIAL PRIMARY KEY,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    middle_name VARCHAR(100),
    birth_date DATE NOT NULL,
    passport_number VARCHAR(50) UNIQUE NOT NULL,
    phone VARCHAR(20) NOT NULL,
    email VARCHAR(100),
    address TEXT,
    medical_history TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Таблица номеров
CREATE TABLE rooms (
    id SERIAL PRIMARY KEY,
    room_number VARCHAR(10) UNIQUE NOT NULL,
    room_type VARCHAR(50) NOT NULL,
    capacity INTEGER NOT NULL,
    price_per_day DECIMAL(10,2) NOT NULL,
    description TEXT,
    is_available BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Таблица услуг
CREATE TABLE services (
    id SERIAL PRIMARY KEY,
    service_name VARCHAR(200) NOT NULL,
    description TEXT,
    price DECIMAL(10,2) NOT NULL,
    duration_minutes INTEGER,
    category VARCHAR(100),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Таблица бронирований
CREATE TABLE bookings (
    id SERIAL PRIMARY KEY,
    patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
    room_id INTEGER REFERENCES rooms(id) ON DELETE CASCADE,
    check_in_date DATE NOT NULL,
    check_out_date DATE NOT NULL,
    total_price DECIMAL(10,2) NOT NULL,
    status VARCHAR(50) DEFAULT 'active',
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Таблица услуг в бронированиях
CREATE TABLE booking_services (
    id SERIAL PRIMARY KEY,
    booking_id INTEGER REFERENCES bookings(id) ON DELETE CASCADE,
    service_id INTEGER REFERENCES services(id) ON DELETE CASCADE,
    service_date DATE NOT NULL,
    quantity INTEGER DEFAULT 1,
    price DECIMAL(10,2) NOT NULL
);

-- Таблица платежей
CREATE TABLE payments (
    id SERIAL PRIMARY KEY,
    booking_id INTEGER REFERENCES bookings(id) ON DELETE CASCADE,
    amount DECIMAL(10,2) NOT NULL,
    payment_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    payment_method VARCHAR(50),
    status VARCHAR(50) DEFAULT 'completed'
);

-- Индексы для производительности
CREATE INDEX idx_bookings_dates ON bookings(check_in_date, check_out_date);
CREATE INDEX idx_bookings_status ON bookings(status);

-- =============================================
-- МИНИМАЛЬНЫЕ ТЕСТОВЫЕ ДАННЫЕ
-- =============================================

-- 1. Пользователи (пароль для всех: 123456)
INSERT INTO users (username, password, email, full_name, role) VALUES
('admin', '$2b$10$XjX8Qx9Y7Z5K3M1N2P4R6S8T0U2V4W6Y8A0C2E4G6I8K0M2O4', 'admin@sanatorium.ru', 'Администратор Системы', 'admin');

-- 2. Пациенты (всего 5)
INSERT INTO patients (first_name, last_name, middle_name, birth_date, passport_number, phone, email, address, medical_history) VALUES
('Иван', 'Петров', 'Сергеевич', '1985-03-15', '4512 345678', '+7 (912) 345-67-89', 'ivan@mail.ru', 'г. Москва, ул. Ленина, 10', 'Гипертония'),
('Елена', 'Смирнова', 'Александровна', '1990-07-22', '4513 987654', '+7 (915) 234-56-78', 'elena@mail.ru', 'г. Санкт-Петербург, Невский пр., 45', 'Остеохондроз'),
('Михаил', 'Иванов', 'Петрович', '1978-11-03', '4514 456789', '+7 (916) 345-12-34', 'mikhail@mail.ru', 'г. Казань, ул. Баумана, 15', 'Гастрит'),
('Ольга', 'Козлова', 'Дмитриевна', '1982-09-18', '4515 567890', '+7 (917) 456-78-90', 'olga@mail.ru', 'г. Екатеринбург, ул. Малышева, 30', 'Астма'),
('Алексей', 'Новиков', 'Игоревич', '1995-12-05', '4516 678901', '+7 (918) 567-89-01', 'alexey@mail.ru', 'г. Новосибирск, Красный пр., 50', 'Сколиоз');

-- 3. Номера (всего 8)
INSERT INTO rooms (room_number, room_type, capacity, price_per_day, description, is_available) VALUES
('101', 'standard', 2, 3500, 'Стандартный двухместный номер', true),
('102', 'standard', 1, 2800, 'Стандартный одноместный номер', true),
('201', 'superior', 2, 4800, 'Улучшенный номер', true),
('202', 'superior', 3, 5800, 'Улучшенный трехместный номер', true),
('301', 'suite', 2, 7500, 'Люкс', false),
('302', 'suite', 4, 9500, 'Семейный люкс', true),
('401', 'family', 4, 6800, 'Семейный номер', true),
('402', 'standard', 2, 3500, 'Стандартный номер', true);

-- 4. Услуги (всего 8 основных)
INSERT INTO services (service_name, description, price, duration_minutes, category, is_active) VALUES
('Лечебный массаж', 'Общий массаж тела', 2000, 60, 'Лечение', true),
('Минеральные ванны', 'Ванны с минеральной водой', 1200, 30, 'Процедуры', true),
('Ингаляции', 'Лечебные ингаляции', 500, 20, 'Процедуры', true),
('ЛФК', 'Лечебная физкультура', 1000, 45, 'Лечение', true),
('Бассейн', 'Посещение бассейна', 600, 60, 'СПА', true),
('Сауна', 'Посещение сауны', 800, 60, 'СПА', true),
('Физиотерапия', 'Физиотерапевтические процедуры', 1100, 30, 'Лечение', true),
('Соляная пещера', 'Посещение соляной пещеры', 400, 45, 'Процедуры', true);

-- 5. Бронирования (всего 8)
INSERT INTO bookings (patient_id, room_id, check_in_date, check_out_date, total_price, status, notes) VALUES
(1, 1, '2024-12-01', '2024-12-10', 31500, 'active', 'Лечение'),
(2, 3, '2024-12-05', '2024-12-12', 33600, 'active', 'Профилактика'),
(3, 6, '2024-12-10', '2024-12-17', 66500, 'active', 'Семейный отдых'),
(4, 2, '2024-11-20', '2024-11-27', 19600, 'completed', 'Лечение астмы'),
(5, 4, '2024-11-25', '2024-12-02', 40600, 'completed', 'Курс лечения'),
(1, 5, '2024-12-15', '2024-12-20', 37500, 'pending', 'Повторный визит'),
(2, 7, '2024-12-18', '2024-12-25', 47600, 'pending', 'Новогодний отдых'),
(3, 8, '2024-12-20', '2024-12-27', 24500, 'pending', 'Обследование');

-- 6. Услуги к бронированиям (по 2-3 на бронь)
INSERT INTO booking_services (booking_id, service_id, service_date, quantity, price) VALUES
(1, 1, '2024-12-02', 3, 2000),
(1, 2, '2024-12-03', 2, 1200),
(1, 5, '2024-12-04', 2, 600),
(2, 4, '2024-12-06', 3, 1000),
(2, 6, '2024-12-07', 2, 800),
(3, 5, '2024-12-11', 3, 600),
(3, 6, '2024-12-12', 2, 800),
(4, 3, '2024-11-21', 4, 500),
(4, 7, '2024-11-22', 2, 1100),
(5, 1, '2024-11-26', 2, 2000),
(5, 8, '2024-11-27', 3, 400),
(6, 2, '2024-12-16', 2, 1200),
(6, 4, '2024-12-17', 2, 1000),
(7, 5, '2024-12-19', 2, 600),
(7, 6, '2024-12-20', 2, 800),
(8, 7, '2024-12-21', 1, 1100),
(8, 8, '2024-12-22', 2, 400);

-- 7. Платежи
INSERT INTO payments (booking_id, amount, payment_date, payment_method, status) VALUES
(1, 15750, '2024-11-25 10:30:00', 'card', 'completed'),
(1, 15750, '2024-12-01 09:15:00', 'card', 'completed'),
(2, 16800, '2024-11-28 14:15:00', 'card', 'completed'),
(2, 16800, '2024-12-05 09:45:00', 'card', 'completed'),
(3, 33250, '2024-12-01 11:20:00', 'cash', 'completed'),
(3, 33250, '2024-12-10 16:30:00', 'cash', 'completed'),
(4, 19600, '2024-11-15 13:40:00', 'card', 'completed'),
(5, 20300, '2024-11-20 12:10:00', 'card', 'completed'),
(5, 20300, '2024-11-27 15:20:00', 'card', 'completed'),
(6, 18750, '2024-12-10 10:00:00', 'card', 'pending');

-- =============================================
-- ПРОВЕРОЧНЫЕ ЗАПРОСЫ
-- =============================================

-- Количество записей в таблицах
SELECT 'users' as table_name, COUNT(*) as count FROM users
UNION ALL
SELECT 'patients', COUNT(*) FROM patients
UNION ALL
SELECT 'rooms', COUNT(*) FROM rooms
UNION ALL
SELECT 'services', COUNT(*) FROM services
UNION ALL
SELECT 'bookings', COUNT(*) FROM bookings
UNION ALL
SELECT 'booking_services', COUNT(*) FROM booking_services
UNION ALL
SELECT 'payments', COUNT(*) FROM payments;

-- Активные бронирования
SELECT 
    b.id,
    CONCAT(p.last_name, ' ', p.first_name) as patient,
    r.room_number,
    b.check_in_date,
    b.check_out_date,
    b.total_price
FROM bookings b
JOIN patients p ON b.patient_id = p.id
JOIN rooms r ON b.room_id = r.id
WHERE b.status = 'active'
ORDER BY b.check_in_date;

-- Доступные номера
SELECT room_number, room_type, price_per_day 
FROM rooms 
WHERE is_available = true 
ORDER BY room_number;

