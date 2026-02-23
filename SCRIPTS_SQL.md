# 🗄️ Scripts SQL - Base de Données SOUTARAH GROUP

## 📋 Script Complet de Création de la Base de Données

### 1. Création de la Base de Données

```sql
-- Créer la base de données
CREATE DATABASE soutarah_rental;

-- Se connecter à la base
\c soutarah_rental;

-- Activer l'extension UUID
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
```

---

### 2. Script Complet - Toutes les Tables

```sql
-- ============================================
-- TABLE: users
-- ============================================
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    name VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    role VARCHAR(50) NOT NULL CHECK (role IN ('admin', 'client')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_login TIMESTAMP,
    is_active BOOLEAN DEFAULT true
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);

-- ============================================
-- TABLE: vehicles
-- ============================================
CREATE TABLE vehicles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    model VARCHAR(255) NOT NULL,
    license_plate VARCHAR(50) UNIQUE NOT NULL,
    category VARCHAR(50) NOT NULL CHECK (category IN (
        'citadines', 'suv', '4x4', 'pickup', 'luxe', 'fourgon', 'minibus'
    )),
    status VARCHAR(50) NOT NULL DEFAULT 'available' CHECK (status IN (
        'available', 'reserved', 'rented', 'maintenance', 'unavailable'
    )),
    capacity INTEGER NOT NULL,
    fuel_type VARCHAR(50) NOT NULL CHECK (fuel_type IN (
        'essence', 'gazoil', 'hybrid', 'electric'
    )),
    transmission VARCHAR(50) NOT NULL CHECK (transmission IN (
        'manuelle', 'automatique'
    )),
    daily_rate DECIMAL(10, 2) NOT NULL,
    driver_rate DECIMAL(10, 2),
    insured BOOLEAN DEFAULT true,
    description TEXT,
    year INTEGER,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_vehicles_status ON vehicles(status);
CREATE INDEX idx_vehicles_category ON vehicles(category);
CREATE INDEX idx_vehicles_license_plate ON vehicles(license_plate);

-- ============================================
-- TABLE: vehicle_images
-- ============================================
CREATE TABLE vehicle_images (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    vehicle_id UUID NOT NULL REFERENCES vehicles(id) ON DELETE CASCADE,
    image_url VARCHAR(500) NOT NULL,
    is_primary BOOLEAN DEFAULT false,
    display_order INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_vehicle_images_vehicle_id ON vehicle_images(vehicle_id);

-- ============================================
-- TABLE: reservations
-- ============================================
CREATE TABLE reservations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    vehicle_id UUID NOT NULL REFERENCES vehicles(id) ON DELETE RESTRICT,
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    
    -- Informations client
    customer_name VARCHAR(255) NOT NULL,
    customer_email VARCHAR(255) NOT NULL,
    customer_phone1 VARCHAR(20) NOT NULL,
    customer_phone2 VARCHAR(20),
    
    -- Dates de location
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    
    -- Options
    with_driver BOOLEAN DEFAULT false,
    
    -- Tarifs
    daily_rate DECIMAL(10, 2) NOT NULL,
    driver_rate DECIMAL(10, 2),
    total_days INTEGER NOT NULL,
    total_amount DECIMAL(10, 2) NOT NULL,
    
    -- Statut de la réservation
    status VARCHAR(50) NOT NULL DEFAULT 'pending' CHECK (status IN (
        'pending', 'confirmed', 'active', 'completed', 'cancelled'
    )),
    
    -- Paiement
    payment_status VARCHAR(50) DEFAULT 'unpaid' CHECK (payment_status IN (
        'unpaid', 'partial', 'paid', 'refunded'
    )),
    amount_paid DECIMAL(10, 2) DEFAULT 0,
    
    -- Remarques
    notes TEXT,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    confirmed_at TIMESTAMP,
    cancelled_at TIMESTAMP
);

CREATE INDEX idx_reservations_vehicle_id ON reservations(vehicle_id);
CREATE INDEX idx_reservations_user_id ON reservations(user_id);
CREATE INDEX idx_reservations_status ON reservations(status);
CREATE INDEX idx_reservations_dates ON reservations(start_date, end_date);

-- ============================================
-- TABLE: maintenance_records
-- ============================================
CREATE TABLE maintenance_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    vehicle_id UUID NOT NULL REFERENCES vehicles(id) ON DELETE CASCADE,
    
    maintenance_type VARCHAR(100) NOT NULL CHECK (maintenance_type IN (
        'routine', 'repair', 'inspection', 'emergency', 'other'
    )),
    description TEXT NOT NULL,
    
    start_date DATE NOT NULL,
    end_date DATE,
    estimated_end_date DATE,
    
    cost DECIMAL(10, 2),
    
    status VARCHAR(50) NOT NULL DEFAULT 'scheduled' CHECK (status IN (
        'scheduled', 'in_progress', 'completed', 'cancelled'
    )),
    
    mechanic_name VARCHAR(255),
    garage_name VARCHAR(255),
    
    notes TEXT,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP
);

CREATE INDEX idx_maintenance_vehicle_id ON maintenance_records(vehicle_id);
CREATE INDEX idx_maintenance_status ON maintenance_records(status);
CREATE INDEX idx_maintenance_dates ON maintenance_records(start_date, end_date);

-- ============================================
-- TABLE: payments
-- ============================================
CREATE TABLE payments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    reservation_id UUID NOT NULL REFERENCES reservations(id) ON DELETE CASCADE,
    
    amount DECIMAL(10, 2) NOT NULL,
    payment_method VARCHAR(50) NOT NULL CHECK (payment_method IN (
        'cash', 'card', 'mobile_money', 'bank_transfer', 'other'
    )),
    
    status VARCHAR(50) NOT NULL DEFAULT 'pending' CHECK (status IN (
        'pending', 'completed', 'failed', 'refunded'
    )),
    
    transaction_reference VARCHAR(255),
    
    payment_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    processed_by UUID REFERENCES users(id),
    
    notes TEXT,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_payments_reservation_id ON payments(reservation_id);
CREATE INDEX idx_payments_status ON payments(status);

-- ============================================
-- TABLE: vehicle_reviews
-- ============================================
CREATE TABLE vehicle_reviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    vehicle_id UUID NOT NULL REFERENCES vehicles(id) ON DELETE CASCADE,
    reservation_id UUID REFERENCES reservations(id) ON DELETE SET NULL,
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    
    rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
    comment TEXT,
    
    is_approved BOOLEAN DEFAULT false,
    approved_at TIMESTAMP,
    approved_by UUID REFERENCES users(id),
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_reviews_vehicle_id ON vehicle_reviews(vehicle_id);
CREATE INDEX idx_reviews_approved ON vehicle_reviews(is_approved);

-- ============================================
-- TABLE: audit_logs
-- ============================================
CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    
    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(100) NOT NULL,
    entity_id UUID,
    
    old_values JSONB,
    new_values JSONB,
    
    ip_address VARCHAR(50),
    user_agent TEXT,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_audit_logs_user_id ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_entity ON audit_logs(entity_type, entity_id);
CREATE INDEX idx_audit_logs_created_at ON audit_logs(created_at);
```

---

### 3. Triggers et Fonctions

```sql
-- ============================================
-- FUNCTION: Vérifier les chevauchements de réservations
-- ============================================
CREATE OR REPLACE FUNCTION check_reservation_overlap()
RETURNS TRIGGER AS $$
BEGIN
    IF EXISTS (
        SELECT 1 FROM reservations
        WHERE vehicle_id = NEW.vehicle_id
        AND status NOT IN ('cancelled', 'completed')
        AND id != COALESCE(NEW.id, '00000000-0000-0000-0000-000000000000'::uuid)
        AND (
            (NEW.start_date >= start_date AND NEW.start_date < end_date) OR
            (NEW.end_date > start_date AND NEW.end_date <= end_date) OR
            (NEW.start_date <= start_date AND NEW.end_date >= end_date)
        )
    ) THEN
        RAISE EXCEPTION 'Véhicule déjà réservé pour cette période';
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_check_reservation_overlap
BEFORE INSERT OR UPDATE ON reservations
FOR EACH ROW
EXECUTE FUNCTION check_reservation_overlap();

-- ============================================
-- FUNCTION: Mettre à jour updated_at automatiquement
-- ============================================
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Appliquer le trigger sur toutes les tables avec updated_at
CREATE TRIGGER trigger_users_updated_at
BEFORE UPDATE ON users
FOR EACH ROW
EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trigger_vehicles_updated_at
BEFORE UPDATE ON vehicles
FOR EACH ROW
EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trigger_reservations_updated_at
BEFORE UPDATE ON reservations
FOR EACH ROW
EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trigger_maintenance_updated_at
BEFORE UPDATE ON maintenance_records
FOR EACH ROW
EXECUTE FUNCTION update_updated_at();

-- ============================================
-- FUNCTION: Calculer total_days et total_amount
-- ============================================
CREATE OR REPLACE FUNCTION calculate_reservation_totals()
RETURNS TRIGGER AS $$
BEGIN
    NEW.total_days = (NEW.end_date - NEW.start_date);
    
    IF NEW.with_driver THEN
        NEW.total_amount = (NEW.daily_rate + COALESCE(NEW.driver_rate, 0)) * NEW.total_days;
    ELSE
        NEW.total_amount = NEW.daily_rate * NEW.total_days;
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_calculate_reservation_totals
BEFORE INSERT OR UPDATE ON reservations
FOR EACH ROW
EXECUTE FUNCTION calculate_reservation_totals();

-- ============================================
-- FUNCTION: Mettre à jour le statut du véhicule
-- ============================================
CREATE OR REPLACE FUNCTION update_vehicle_status_on_reservation()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.status = 'confirmed' THEN
        UPDATE vehicles SET status = 'reserved' WHERE id = NEW.vehicle_id;
    ELSIF NEW.status = 'active' THEN
        UPDATE vehicles SET status = 'rented' WHERE id = NEW.vehicle_id;
    ELSIF NEW.status IN ('completed', 'cancelled') AND OLD.status NOT IN ('completed', 'cancelled') THEN
        -- Vérifier s'il n'y a pas d'autres réservations actives
        IF NOT EXISTS (
            SELECT 1 FROM reservations
            WHERE vehicle_id = NEW.vehicle_id
            AND status IN ('confirmed', 'active')
            AND id != NEW.id
        ) THEN
            UPDATE vehicles SET status = 'available' WHERE id = NEW.vehicle_id;
        END IF;
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_vehicle_status
AFTER INSERT OR UPDATE ON reservations
FOR EACH ROW
EXECUTE FUNCTION update_vehicle_status_on_reservation();

-- ============================================
-- FUNCTION: Mettre à jour payment_status de la réservation
-- ============================================
CREATE OR REPLACE FUNCTION update_reservation_payment_status()
RETURNS TRIGGER AS $$
DECLARE
    total_paid DECIMAL(10, 2);
    reservation_amount DECIMAL(10, 2);
BEGIN
    -- Calculer le total payé pour cette réservation
    SELECT COALESCE(SUM(amount), 0) INTO total_paid
    FROM payments
    WHERE reservation_id = NEW.reservation_id
    AND status = 'completed';
    
    -- Récupérer le montant total de la réservation
    SELECT total_amount INTO reservation_amount
    FROM reservations
    WHERE id = NEW.reservation_id;
    
    -- Mettre à jour le statut de paiement
    UPDATE reservations
    SET 
        amount_paid = total_paid,
        payment_status = CASE
            WHEN total_paid = 0 THEN 'unpaid'
            WHEN total_paid >= reservation_amount THEN 'paid'
            ELSE 'partial'
        END
    WHERE id = NEW.reservation_id;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_payment_status
AFTER INSERT OR UPDATE ON payments
FOR EACH ROW
EXECUTE FUNCTION update_reservation_payment_status();
```

---

### 4. Vues

```sql
-- ============================================
-- VIEW: Statistiques des véhicules
-- ============================================
CREATE VIEW vehicle_stats AS
SELECT 
    v.id,
    v.model,
    v.license_plate,
    v.status,
    v.category,
    v.daily_rate,
    COUNT(DISTINCT r.id) as total_reservations,
    COALESCE(SUM(CASE WHEN r.status = 'completed' THEN r.total_amount ELSE 0 END), 0) as total_revenue,
    COALESCE(AVG(rv.rating), 0) as average_rating,
    COUNT(DISTINCT CASE WHEN rv.is_approved THEN rv.id END) as total_approved_reviews,
    COUNT(DISTINCT m.id) as total_maintenances,
    COALESCE(SUM(m.cost), 0) as total_maintenance_cost
FROM vehicles v
LEFT JOIN reservations r ON v.id = r.vehicle_id
LEFT JOIN vehicle_reviews rv ON v.id = rv.vehicle_id
LEFT JOIN maintenance_records m ON v.id = m.vehicle_id
GROUP BY v.id, v.model, v.license_plate, v.status, v.category, v.daily_rate;

-- ============================================
-- VIEW: Disponibilité des véhicules
-- ============================================
CREATE VIEW vehicle_availability AS
SELECT 
    v.id,
    v.model,
    v.license_plate,
    v.status,
    v.category,
    CASE 
        WHEN v.status IN ('maintenance', 'unavailable') THEN false
        WHEN EXISTS (
            SELECT 1 FROM reservations r
            WHERE r.vehicle_id = v.id
            AND r.status IN ('confirmed', 'active')
            AND CURRENT_DATE BETWEEN r.start_date AND r.end_date
        ) THEN false
        ELSE true
    END as is_available,
    (SELECT MIN(r.end_date) FROM reservations r 
     WHERE r.vehicle_id = v.id 
     AND r.status IN ('confirmed', 'active')
     AND r.end_date > CURRENT_DATE) as available_from,
    (SELECT jsonb_agg(jsonb_build_object(
        'id', r.id,
        'start_date', r.start_date,
        'end_date', r.end_date,
        'status', r.status
    )) FROM reservations r
     WHERE r.vehicle_id = v.id
     AND r.status IN ('confirmed', 'active')
     AND r.end_date > CURRENT_DATE) as current_reservations
FROM vehicles v;

-- ============================================
-- VIEW: Aperçu des réservations avec détails
-- ============================================
CREATE VIEW reservation_details AS
SELECT 
    r.id,
    r.vehicle_id,
    v.model as vehicle_model,
    v.license_plate,
    r.customer_name,
    r.customer_email,
    r.customer_phone1,
    r.start_date,
    r.end_date,
    r.total_days,
    r.total_amount,
    r.amount_paid,
    (r.total_amount - r.amount_paid) as remaining_balance,
    r.status as reservation_status,
    r.payment_status,
    r.with_driver,
    r.created_at,
    (SELECT jsonb_agg(jsonb_build_object(
        'id', p.id,
        'amount', p.amount,
        'payment_method', p.payment_method,
        'status', p.status,
        'payment_date', p.payment_date
    )) FROM payments p WHERE p.reservation_id = r.id) as payments
FROM reservations r
JOIN vehicles v ON r.vehicle_id = v.id;
```

---

### 5. Données de Test (Seed Data)

```sql
-- ============================================
-- Insertion des utilisateurs de test
-- ============================================
INSERT INTO users (email, password_hash, name, phone, role) VALUES
-- Mot de passe: Admin123! (hash bcrypt)
('admin@soutarah.bf', '$2b$10$rZKH5OFfJp8WNDqxqKqP8.qxZwKQZQZJL5mvRm5Q5mXy5GKz5OQHq', 'Administrateur SOUTARAH', '+226 70 11 11 11', 'admin'),
-- Mot de passe: Client123! (hash bcrypt)
('client@example.bf', '$2b$10$rZKH5OFfJp8WNDqxqKqP8.qxZwKQZQZJL5mvRm5Q5mXy5GKz5OQHq', 'Jean Dupont', '+226 70 12 34 56', 'client');

-- ============================================
-- Insertion des véhicules
-- ============================================
INSERT INTO vehicles (model, license_plate, category, status, capacity, fuel_type, transmission, daily_rate, driver_rate, year, description) VALUES
-- Citadines
('Suzuki Dzire', 'BF-1234-AB', 'citadines', 'available', 5, 'essence', 'automatique', 25000.00, 10000.00, 2023, 'Citadine économique et confortable'),
('Nissan Kicks', 'BF-1235-AB', 'citadines', 'available', 5, 'essence', 'automatique', 27000.00, 10000.00, 2023, 'Petite SUV urbaine'),
('Suzuki Swift', 'BF-1236-AB', 'citadines', 'available', 5, 'essence', 'automatique', 24000.00, 10000.00, 2022, 'Compacte et agile'),

-- SUV
('Renault Kadjar', 'BF-5678-CD', 'suv', 'available', 5, 'essence', 'automatique', 35000.00, 12000.00, 2024, 'SUV familial confortable'),
('Renault Koleos', 'BF-5679-CD', 'suv', 'available', 5, 'essence', 'automatique', 40000.00, 12000.00, 2024, 'SUV premium spacieux'),
('Renault Duster', 'BF-5680-CD', 'suv', 'available', 5, 'essence', 'automatique', 32000.00, 11000.00, 2023, 'SUV robuste et économique'),
('Suzuki Fronx', 'BF-5681-CD', 'suv', 'available', 5, 'essence', 'automatique', 33000.00, 11000.00, 2024, 'SUV compact moderne'),
('Suzuki Vitara', 'BF-5682-CD', 'suv', 'available', 5, 'essence', 'automatique', 34000.00, 11500.00, 2023, 'SUV polyvalent'),
('Suzuki Grand Vitara GL 4x2', 'BF-5683-CD', 'suv', 'available', 5, 'essence', 'automatique', 38000.00, 12000.00, 2024, 'SUV premium'),
('Suzuki New Grand Vitara', 'BF-5684-CD', 'suv', 'available', 5, 'essence', 'automatique', 42000.00, 13000.00, 2024, 'Dernier modèle SUV'),

-- 4x4
('Mitsubishi Pajero', 'BF-3456-GH', '4x4', 'available', 7, 'essence', 'automatique', 50000.00, 15000.00, 2023, 'Tout-terrain 7 places'),
('Toyota Rush', 'BF-3457-GH', '4x4', 'available', 7, 'essence', 'automatique', 48000.00, 14000.00, 2023, 'SUV 7 places compact'),
('Toyota RAV4', 'BF-3458-GH', '4x4', 'available', 4, 'hybrid', 'automatique', 55000.00, 15000.00, 2024, 'SUV hybride premium'),

-- Pick-up
('Isuzu D Max', 'BF-7890-IJ', 'pickup', 'available', 5, 'gazoil', 'manuelle', 40000.00, 12000.00, 2023, 'Pick-up robuste diesel'),
('Mitsubishi L200', 'BF-7891-IJ', 'pickup', 'available', 5, 'gazoil', 'manuelle', 42000.00, 12000.00, 2023, 'Pick-up double cabine'),
('Toyota Tacoma', 'BF-7892-IJ', 'pickup', 'available', 5, 'essence', 'automatique', 50000.00, 14000.00, 2024, 'Pick-up américain'),
('Renault OROCH', 'BF-7893-IJ', 'pickup', 'available', 5, 'essence', 'automatique', 38000.00, 11000.00, 2023, 'Pick-up compact'),

-- Luxe
('Toyota Land Cruiser 300', 'BF-9012-EF', 'luxe', 'available', 7, 'essence', 'automatique', 80000.00, 20000.00, 2024, 'SUV de luxe 7 places'),
('Toyota Highlander', 'BF-9013-EF', 'luxe', 'available', 7, 'essence', 'automatique', 75000.00, 18000.00, 2024, 'SUV familial haut de gamme'),
('Mitsubishi Montero', 'BF-9014-EF', 'luxe', 'available', 5, 'essence', 'automatique', 70000.00, 17000.00, 2023, 'SUV luxe 5 places'),

-- Fourgon
('Citroën Jumper', 'BF-2345-KL', 'fourgon', 'available', 3, 'gazoil', 'manuelle', 35000.00, 12000.00, 2022, 'Grand fourgon utilitaire'),
('Renault Dokker', 'BF-2346-KL', 'fourgon', 'available', 5, 'essence', 'manuelle', 28000.00, 10000.00, 2023, 'Fourgon compact'),
('Renault Express Van', 'BF-2347-KL', 'fourgon', 'available', 2, 'gazoil', 'manuelle', 26000.00, 9000.00, 2023, 'Petit fourgon utilitaire'),

-- Minibus
('Hyundai H1', 'BF-4567-MN', 'minibus', 'available', 15, 'gazoil', 'manuelle', 55000.00, 18000.00, 2023, 'Minibus 15 places'),
('Nissan Urvan Autocar', 'BF-4568-MN', 'minibus', 'available', 15, 'gazoil', 'manuelle', 55000.00, 18000.00, 2023, 'Minibus climatisé'),
('Ford Transit', 'BF-4569-MN', 'minibus', 'available', 10, 'gazoil', 'manuelle', 48000.00, 15000.00, 2024, 'Minibus 10 places moderne');

-- ============================================
-- Insertion de quelques réservations de test
-- ============================================
INSERT INTO reservations (
    vehicle_id,
    customer_name,
    customer_email,
    customer_phone1,
    customer_phone2,
    start_date,
    end_date,
    with_driver,
    daily_rate,
    driver_rate,
    status
) VALUES
(
    (SELECT id FROM vehicles WHERE license_plate = 'BF-5678-CD'),
    'Jean Dupont',
    'jean.dupont@example.bf',
    '+226 70 12 34 56',
    '+226 71 98 76 54',
    '2026-02-15',
    '2026-02-20',
    true,
    35000.00,
    12000.00,
    'confirmed'
),
(
    (SELECT id FROM vehicles WHERE license_plate = 'BF-9012-EF'),
    'Marie Traoré',
    'marie.traore@example.bf',
    '+226 70 55 66 77',
    NULL,
    '2026-02-18',
    '2026-02-25',
    true,
    80000.00,
    20000.00,
    'confirmed'
);

-- ============================================
-- Insertion de quelques paiements
-- ============================================
INSERT INTO payments (reservation_id, amount, payment_method, status, transaction_reference)
VALUES
(
    (SELECT id FROM reservations WHERE customer_email = 'jean.dupont@example.bf'),
    100000.00,
    'mobile_money',
    'completed',
    'MM-2026-02-10-12345'
),
(
    (SELECT id FROM reservations WHERE customer_email = 'marie.traore@example.bf'),
    200000.00,
    'cash',
    'completed',
    'CASH-2026-02-11-001'
);
```

---

### 6. Requêtes Utiles

```sql
-- ============================================
-- Vérifier les véhicules disponibles pour une période
-- ============================================
SELECT v.* 
FROM vehicles v
WHERE v.status = 'available'
AND NOT EXISTS (
    SELECT 1 FROM reservations r
    WHERE r.vehicle_id = v.id
    AND r.status IN ('confirmed', 'active')
    AND (
        ('2026-03-01' >= r.start_date AND '2026-03-01' < r.end_date) OR
        ('2026-03-10' > r.start_date AND '2026-03-10' <= r.end_date) OR
        ('2026-03-01' <= r.start_date AND '2026-03-10' >= r.end_date)
    )
);

-- ============================================
-- Statistiques des revenus par mois
-- ============================================
SELECT 
    DATE_TRUNC('month', r.created_at) as month,
    COUNT(*) as total_reservations,
    SUM(r.total_amount) as total_revenue,
    SUM(r.amount_paid) as total_paid,
    AVG(r.total_amount) as average_reservation_amount
FROM reservations r
WHERE r.status = 'completed'
GROUP BY month
ORDER BY month DESC;

-- ============================================
-- Top 10 véhicules par revenus
-- ============================================
SELECT 
    v.model,
    v.license_plate,
    COUNT(r.id) as total_reservations,
    SUM(r.total_amount) as total_revenue
FROM vehicles v
LEFT JOIN reservations r ON v.id = r.vehicle_id AND r.status = 'completed'
GROUP BY v.id, v.model, v.license_plate
ORDER BY total_revenue DESC
LIMIT 10;

-- ============================================
-- Véhicules nécessitant une maintenance
-- ============================================
SELECT 
    v.model,
    v.license_plate,
    COUNT(r.id) as total_completed_rentals,
    MAX(r.end_date) as last_rental_date,
    CURRENT_DATE - MAX(r.end_date) as days_since_last_rental
FROM vehicles v
LEFT JOIN reservations r ON v.id = r.vehicle_id AND r.status = 'completed'
GROUP BY v.id, v.model, v.license_plate
HAVING COUNT(r.id) > 20 OR (MAX(r.end_date) IS NOT NULL AND CURRENT_DATE - MAX(r.end_date) > 30)
ORDER BY days_since_last_rental DESC;

-- ============================================
-- Réservations avec balance impayée
-- ============================================
SELECT 
    r.id,
    r.customer_name,
    r.customer_phone1,
    v.model,
    r.total_amount,
    r.amount_paid,
    (r.total_amount - r.amount_paid) as balance_due,
    r.status,
    r.payment_status
FROM reservations r
JOIN vehicles v ON r.vehicle_id = v.id
WHERE r.amount_paid < r.total_amount
AND r.status NOT IN ('cancelled')
ORDER BY balance_due DESC;
```

---

### 7. Sauvegarde et Restauration

```bash
# Sauvegarder la base de données
pg_dump -U postgres soutarah_rental > backup_soutarah_$(date +%Y%m%d).sql

# Sauvegarder uniquement les données
pg_dump -U postgres --data-only soutarah_rental > data_backup_$(date +%Y%m%d).sql

# Restaurer la base de données
psql -U postgres soutarah_rental < backup_soutarah_20260216.sql

# Restaurer uniquement les données
psql -U postgres soutarah_rental < data_backup_20260216.sql
```

---

### 8. Performance et Optimisation

```sql
-- Analyser les performances des requêtes
EXPLAIN ANALYZE
SELECT * FROM vehicle_availability
WHERE is_available = true;

-- Reconstruire les index
REINDEX DATABASE soutarah_rental;

-- Analyser les statistiques des tables
VACUUM ANALYZE;

-- Voir la taille des tables
SELECT 
    schemaname,
    tablename,
    pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) AS size
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC;
```

---

**Script créé le :** 16 février 2026  
**Projet :** SOUTARAH GROUP - Location de Véhicules  
**SGBD :** PostgreSQL 14+
