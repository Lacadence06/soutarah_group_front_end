# 🗄️ API et Base de Données - SOUTARAH GROUP

## 📋 Vue d'ensemble

Ce document définit l'architecture complète de la base de données et des API nécessaires pour transformer l'application du mode localStorage/mock vers une architecture backend complète.

---

## 🗃️ TABLES DE BASE DE DONNÉES

### 1. Table `users` (Utilisateurs)

**Description :** Gestion des utilisateurs (admins et clients)

```sql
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
```

**Données exemple :**
```sql
INSERT INTO users (email, password_hash, name, role) VALUES 
('admin@soutarah.bf', '$2b$10$...', 'Administrateur', 'admin'),
('client@example.bf', '$2b$10$...', 'Jean Dupont', 'client');
```

---

### 2. Table `vehicles` (Véhicules)

**Description :** Catalogue des véhicules disponibles

```sql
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
```

**Données exemple :**
```sql
INSERT INTO vehicles (model, license_plate, category, status, capacity, fuel_type, transmission, daily_rate, driver_rate, year) VALUES
('Suzuki Dzire', 'BF-1234-AB', 'citadines', 'available', 5, 'essence', 'automatique', 25000.00, 10000.00, 2023),
('Renault Kadjar', 'BF-5678-CD', 'suv', 'available', 5, 'essence', 'automatique', 35000.00, 12000.00, 2024),
('Toyota Land Cruiser 300', 'BF-9012-EF', 'luxe', 'available', 7, 'essence', 'automatique', 80000.00, 20000.00, 2024);
```

---

### 3. Table `vehicle_images` (Images de véhicules)

**Description :** Images des véhicules (relation 1-N)

```sql
CREATE TABLE vehicle_images (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    vehicle_id UUID NOT NULL REFERENCES vehicles(id) ON DELETE CASCADE,
    image_url VARCHAR(500) NOT NULL,
    is_primary BOOLEAN DEFAULT false,
    display_order INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_vehicle_images_vehicle_id ON vehicle_images(vehicle_id);
```

---

### 4. Table `reservations` (Réservations)

**Description :** Toutes les réservations de véhicules

```sql
CREATE TABLE reservations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    vehicle_id UUID NOT NULL REFERENCES vehicles(id) ON DELETE RESTRICT,
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    
    -- Informations client (même si pas d'utilisateur enregistré)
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
```

**Contrainte de non-chevauchement :**
```sql
-- Empêcher les réservations qui se chevauchent pour le même véhicule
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
```

---

### 5. Table `maintenance_records` (Enregistrements de maintenance)

**Description :** Historique de maintenance des véhicules

```sql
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
```

---

### 6. Table `payments` (Paiements)

**Description :** Historique des paiements

```sql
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
```

---

### 7. Table `vehicle_reviews` (Avis sur les véhicules)

**Description :** Avis et évaluations des clients

```sql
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
```

---

### 8. Table `audit_logs` (Logs d'audit)

**Description :** Traçabilité de toutes les actions importantes

```sql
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

## 🔄 VUES UTILES

### Vue : Statistiques des véhicules

```sql
CREATE VIEW vehicle_stats AS
SELECT 
    v.id,
    v.model,
    v.license_plate,
    v.status,
    COUNT(DISTINCT r.id) as total_reservations,
    COALESCE(SUM(r.total_amount), 0) as total_revenue,
    COALESCE(AVG(rv.rating), 0) as average_rating,
    COUNT(DISTINCT rv.id) as total_reviews,
    COUNT(DISTINCT m.id) as maintenance_count
FROM vehicles v
LEFT JOIN reservations r ON v.id = r.vehicle_id AND r.status = 'completed'
LEFT JOIN vehicle_reviews rv ON v.id = rv.vehicle_id AND rv.is_approved = true
LEFT JOIN maintenance_records m ON v.id = m.vehicle_id
GROUP BY v.id, v.model, v.license_plate, v.status;
```

### Vue : Disponibilité des véhicules

```sql
CREATE VIEW vehicle_availability AS
SELECT 
    v.id,
    v.model,
    v.license_plate,
    v.status,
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
     AND r.end_date > CURRENT_DATE) as available_from
FROM vehicles v;
```

---

## 🌐 ENDPOINTS API

### Base URL
```
Production: https://api.soutarah.bf/v1
Development: http://localhost:3000/api/v1
```

---

## 📌 1. AUTHENTIFICATION

### POST `/auth/register`
**Description :** Inscription d'un nouveau client

**Request Body :**
```json
{
  "email": "client@example.bf",
  "password": "SecurePass123!",
  "name": "Jean Dupont",
  "phone": "+226 70 12 34 56"
}
```

**Response (201) :**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "uuid",
      "email": "client@example.bf",
      "name": "Jean Dupont",
      "role": "client"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

---

### POST `/auth/login`
**Description :** Connexion utilisateur

**Request Body :**
```json
{
  "email": "admin@soutarah.bf",
  "password": "AdminPass123!"
}
```

**Response (200) :**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "uuid",
      "email": "admin@soutarah.bf",
      "name": "Administrateur",
      "role": "admin"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

---

### POST `/auth/logout`
**Description :** Déconnexion

**Headers :** `Authorization: Bearer {token}`

**Response (200) :**
```json
{
  "success": true,
  "message": "Déconnexion réussie"
}
```

---

### POST `/auth/refresh-token`
**Description :** Rafraîchir le token JWT

**Headers :** `Authorization: Bearer {refresh_token}`

**Response (200) :**
```json
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

---

## 📌 2. VÉHICULES

### GET `/vehicles`
**Description :** Liste paginée des véhicules avec filtres

**Query Parameters :**
- `page` (number, default: 1)
- `limit` (number, default: 10, max: 100)
- `status` (string: available, reserved, rented, maintenance, unavailable)
- `category` (string: citadines, suv, 4x4, pickup, luxe, fourgon, minibus)
- `minPrice` (number)
- `maxPrice` (number)
- `search` (string: recherche dans model et license_plate)
- `sortBy` (string: model, daily_rate, created_at)
- `sortOrder` (string: asc, desc)

**Response (200) :**
```json
{
  "success": true,
  "data": {
    "vehicles": [
      {
        "id": "uuid",
        "model": "Suzuki Dzire",
        "licensePlate": "BF-1234-AB",
        "category": "citadines",
        "status": "available",
        "capacity": 5,
        "fuelType": "essence",
        "transmission": "automatique",
        "dailyRate": 25000,
        "driverRate": 10000,
        "images": ["url1", "url2"],
        "insured": true,
        "description": "...",
        "createdAt": "2024-01-15T10:00:00Z",
        "updatedAt": "2024-01-15T10:00:00Z"
      }
    ],
    "pagination": {
      "total": 25,
      "page": 1,
      "limit": 10,
      "totalPages": 3
    }
  }
}
```

---

### GET `/vehicles/:id`
**Description :** Détails d'un véhicule

**Response (200) :**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "model": "Suzuki Dzire",
    "licensePlate": "BF-1234-AB",
    "category": "citadines",
    "status": "available",
    "capacity": 5,
    "fuelType": "essence",
    "transmission": "automatique",
    "dailyRate": 25000,
    "driverRate": 10000,
    "images": ["url1", "url2"],
    "insured": true,
    "description": "Véhicule en excellent état",
    "year": 2023,
    "stats": {
      "totalReservations": 45,
      "totalRevenue": 1125000,
      "averageRating": 4.5,
      "totalReviews": 12
    },
    "createdAt": "2024-01-15T10:00:00Z",
    "updatedAt": "2024-01-15T10:00:00Z"
  }
}
```

---

### POST `/vehicles`
**Description :** Créer un nouveau véhicule (ADMIN uniquement)

**Headers :** `Authorization: Bearer {admin_token}`

**Request Body :**
```json
{
  "model": "Renault Duster",
  "licensePlate": "BF-3456-GH",
  "category": "suv",
  "capacity": 5,
  "fuelType": "essence",
  "transmission": "automatique",
  "dailyRate": 30000,
  "driverRate": 12000,
  "insured": true,
  "description": "SUV spacieux et confortable",
  "year": 2024,
  "images": ["url1", "url2", "url3"]
}
```

**Response (201) :**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "model": "Renault Duster",
    "licensePlate": "BF-3456-GH",
    ...
  }
}
```

---

### PUT `/vehicles/:id`
**Description :** Mettre à jour un véhicule (ADMIN uniquement)

**Headers :** `Authorization: Bearer {admin_token}`

**Request Body :**
```json
{
  "status": "maintenance",
  "dailyRate": 32000,
  "description": "Description mise à jour"
}
```

**Response (200) :**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "model": "Renault Duster",
    ...
  }
}
```

---

### DELETE `/vehicles/:id`
**Description :** Supprimer un véhicule (ADMIN uniquement)

**Headers :** `Authorization: Bearer {admin_token}`

**Response (200) :**
```json
{
  "success": true,
  "message": "Véhicule supprimé avec succès"
}
```

---

### GET `/vehicles/:id/availability`
**Description :** Vérifier la disponibilité d'un véhicule sur une période

**Query Parameters :**
- `startDate` (string, format: YYYY-MM-DD, required)
- `endDate` (string, format: YYYY-MM-DD, required)

**Response (200) :**
```json
{
  "success": true,
  "data": {
    "available": true,
    "vehicle": {
      "id": "uuid",
      "model": "Suzuki Dzire",
      "status": "available"
    },
    "conflictingReservations": []
  }
}
```

**Response (200) - Non disponible :**
```json
{
  "success": true,
  "data": {
    "available": false,
    "reason": "Véhicule déjà réservé",
    "vehicle": {
      "id": "uuid",
      "model": "Suzuki Dzire",
      "status": "reserved"
    },
    "conflictingReservations": [
      {
        "id": "uuid",
        "startDate": "2026-02-15",
        "endDate": "2026-02-20"
      }
    ],
    "nextAvailableDate": "2026-02-21"
  }
}
```

---

### GET `/vehicles/stats/summary`
**Description :** Statistiques globales des véhicules (ADMIN)

**Headers :** `Authorization: Bearer {admin_token}`

**Response (200) :**
```json
{
  "success": true,
  "data": {
    "totalVehicles": 25,
    "availableVehicles": 18,
    "reservedVehicles": 5,
    "maintenanceVehicles": 2,
    "byCategory": {
      "citadines": 3,
      "suv": 7,
      "4x4": 3,
      "pickup": 4,
      "luxe": 3,
      "fourgon": 3,
      "minibus": 2
    },
    "totalRevenue": 12500000,
    "averageOccupancy": 68.5
  }
}
```

---

## 📌 3. RÉSERVATIONS

### GET `/reservations`
**Description :** Liste des réservations

**Headers :** `Authorization: Bearer {token}`

**Query Parameters :**
- `page` (number)
- `limit` (number)
- `status` (string: pending, confirmed, active, completed, cancelled)
- `vehicleId` (uuid)
- `userId` (uuid)
- `startDate` (date)
- `endDate` (date)

**Response (200) :**
```json
{
  "success": true,
  "data": {
    "reservations": [
      {
        "id": "uuid",
        "vehicleId": "uuid",
        "vehicle": {
          "model": "Renault Kadjar",
          "licensePlate": "BF-5678-CD",
          "images": ["url1"]
        },
        "customerName": "Jean Dupont",
        "customerEmail": "jean@example.bf",
        "customerPhone1": "+226 70 12 34 56",
        "customerPhone2": "+226 71 98 76 54",
        "startDate": "2026-02-15",
        "endDate": "2026-02-20",
        "withDriver": true,
        "totalDays": 5,
        "dailyRate": 35000,
        "driverRate": 12000,
        "totalAmount": 235000,
        "status": "confirmed",
        "paymentStatus": "partial",
        "amountPaid": 100000,
        "createdAt": "2026-02-10T10:00:00Z"
      }
    ],
    "pagination": {
      "total": 150,
      "page": 1,
      "limit": 10,
      "totalPages": 15
    }
  }
}
```

---

### GET `/reservations/:id`
**Description :** Détails d'une réservation

**Headers :** `Authorization: Bearer {token}`

**Response (200) :**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "vehicleId": "uuid",
    "vehicle": {
      "model": "Renault Kadjar",
      "licensePlate": "BF-5678-CD",
      "images": ["url1", "url2"]
    },
    "customerName": "Jean Dupont",
    "customerEmail": "jean@example.bf",
    "customerPhone1": "+226 70 12 34 56",
    "startDate": "2026-02-15",
    "endDate": "2026-02-20",
    "withDriver": true,
    "totalAmount": 235000,
    "status": "confirmed",
    "paymentStatus": "partial",
    "amountPaid": 100000,
    "payments": [
      {
        "id": "uuid",
        "amount": 100000,
        "paymentMethod": "mobile_money",
        "status": "completed",
        "paymentDate": "2026-02-10T14:30:00Z"
      }
    ],
    "createdAt": "2026-02-10T10:00:00Z"
  }
}
```

---

### POST `/reservations`
**Description :** Créer une nouvelle réservation

**Request Body :**
```json
{
  "vehicleId": "uuid",
  "customerName": "Jean Dupont",
  "customerEmail": "jean@example.bf",
  "customerPhone1": "+226 70 12 34 56",
  "customerPhone2": "+226 71 98 76 54",
  "startDate": "2026-02-15",
  "endDate": "2026-02-20",
  "withDriver": true,
  "notes": "Arrivée prévue à 14h"
}
```

**Response (201) :**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "vehicleId": "uuid",
    "customerName": "Jean Dupont",
    "startDate": "2026-02-15",
    "endDate": "2026-02-20",
    "totalDays": 5,
    "totalAmount": 235000,
    "status": "pending",
    "createdAt": "2026-02-10T10:00:00Z"
  },
  "message": "Réservation créée avec succès. En attente de confirmation."
}
```

---

### PUT `/reservations/:id/status`
**Description :** Changer le statut d'une réservation (ADMIN)

**Headers :** `Authorization: Bearer {admin_token}`

**Request Body :**
```json
{
  "status": "confirmed",
  "notes": "Réservation confirmée par téléphone"
}
```

**Response (200) :**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "status": "confirmed",
    "confirmedAt": "2026-02-10T15:00:00Z"
  }
}
```

---

### POST `/reservations/:id/cancel`
**Description :** Annuler une réservation

**Headers :** `Authorization: Bearer {token}`

**Request Body :**
```json
{
  "reason": "Changement de plans",
  "refundRequested": true
}
```

**Response (200) :**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "status": "cancelled",
    "cancelledAt": "2026-02-10T16:00:00Z"
  },
  "message": "Réservation annulée avec succès"
}
```

---

## 📌 4. PAIEMENTS

### POST `/payments`
**Description :** Enregistrer un paiement

**Headers :** `Authorization: Bearer {token}`

**Request Body :**
```json
{
  "reservationId": "uuid",
  "amount": 100000,
  "paymentMethod": "mobile_money",
  "transactionReference": "MM-2026-02-10-12345",
  "notes": "Paiement via Orange Money"
}
```

**Response (201) :**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "reservationId": "uuid",
    "amount": 100000,
    "paymentMethod": "mobile_money",
    "status": "completed",
    "paymentDate": "2026-02-10T14:30:00Z"
  }
}
```

---

### GET `/payments/reservation/:reservationId`
**Description :** Liste des paiements d'une réservation

**Headers :** `Authorization: Bearer {token}`

**Response (200) :**
```json
{
  "success": true,
  "data": {
    "payments": [
      {
        "id": "uuid",
        "amount": 100000,
        "paymentMethod": "mobile_money",
        "status": "completed",
        "transactionReference": "MM-2026-02-10-12345",
        "paymentDate": "2026-02-10T14:30:00Z"
      }
    ],
    "totalPaid": 100000,
    "totalDue": 235000,
    "remainingBalance": 135000
  }
}
```

---

## 📌 5. MAINTENANCE

### GET `/maintenance`
**Description :** Liste des maintenances

**Headers :** `Authorization: Bearer {admin_token}`

**Query Parameters :**
- `vehicleId` (uuid)
- `status` (string)
- `type` (string)

**Response (200) :**
```json
{
  "success": true,
  "data": {
    "maintenances": [
      {
        "id": "uuid",
        "vehicleId": "uuid",
        "vehicle": {
          "model": "Toyota Land Cruiser 300",
          "licensePlate": "BF-9012-EF"
        },
        "maintenanceType": "routine",
        "description": "Vidange et révision complète",
        "startDate": "2026-02-15",
        "estimatedEndDate": "2026-02-17",
        "status": "in_progress",
        "cost": 150000,
        "garageName": "Garage Central",
        "createdAt": "2026-02-10T09:00:00Z"
      }
    ]
  }
}
```

---

### POST `/maintenance`
**Description :** Créer un enregistrement de maintenance

**Headers :** `Authorization: Bearer {admin_token}`

**Request Body :**
```json
{
  "vehicleId": "uuid",
  "maintenanceType": "routine",
  "description": "Vidange et révision complète",
  "startDate": "2026-02-15",
  "estimatedEndDate": "2026-02-17",
  "garageName": "Garage Central",
  "mechanicName": "Amadou Traoré"
}
```

**Response (201) :**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "vehicleId": "uuid",
    "maintenanceType": "routine",
    "status": "scheduled",
    "startDate": "2026-02-15",
    "createdAt": "2026-02-10T09:00:00Z"
  },
  "message": "Le véhicule a été marqué comme 'en maintenance'"
}
```

---

## 📌 6. EXPORT

### GET `/vehicles/export/csv`
**Description :** Exporter les véhicules en CSV (ADMIN)

**Headers :** `Authorization: Bearer {admin_token}`

**Query Parameters :** (mêmes filtres que GET `/vehicles`)

**Response (200) :**
```
Content-Type: text/csv
Content-Disposition: attachment; filename="vehicles-2026-02-16.csv"

Modèle,Immatriculation,Catégorie,Statut,Tarif journalier
Suzuki Dzire,BF-1234-AB,Citadines,Disponible,25000
...
```

---

### GET `/vehicles/export/excel`
**Description :** Exporter les véhicules en Excel (ADMIN)

**Headers :** `Authorization: Bearer {admin_token}`

**Response (200) :**
```
Content-Type: application/vnd.openxmlformats-officedocument.spreadsheetml.sheet
Content-Disposition: attachment; filename="vehicles-2026-02-16.xlsx"

[Binary Excel file]
```

---

### GET `/reservations/export/csv`
**Description :** Exporter les réservations en CSV (ADMIN)

### GET `/reservations/export/excel`
**Description :** Exporter les réservations en Excel (ADMIN)

---

## 📌 7. STATISTIQUES & ANALYTICS

### GET `/analytics/dashboard`
**Description :** Données pour le tableau de bord admin

**Headers :** `Authorization: Bearer {admin_token}`

**Query Parameters :**
- `startDate` (date)
- `endDate` (date)

**Response (200) :**
```json
{
  "success": true,
  "data": {
    "revenue": {
      "total": 12500000,
      "thisMonth": 2100000,
      "lastMonth": 1800000,
      "trend": "up",
      "trendPercentage": 16.67
    },
    "reservations": {
      "total": 150,
      "thisMonth": 25,
      "pending": 3,
      "confirmed": 8,
      "active": 10,
      "completed": 4
    },
    "vehicles": {
      "total": 25,
      "available": 18,
      "reserved": 5,
      "maintenance": 2,
      "occupancyRate": 68.5
    },
    "topVehicles": [
      {
        "vehicleId": "uuid",
        "model": "Toyota Land Cruiser 300",
        "reservations": 45,
        "revenue": 3600000
      }
    ]
  }
}
```

---

### GET `/analytics/revenue`
**Description :** Statistiques détaillées des revenus

**Headers :** `Authorization: Bearer {admin_token}`

**Query Parameters :**
- `period` (string: day, week, month, year)
- `startDate` (date)
- `endDate` (date)

**Response (200) :**
```json
{
  "success": true,
  "data": {
    "totalRevenue": 12500000,
    "byPeriod": [
      {
        "period": "2026-01",
        "revenue": 1800000,
        "reservations": 22
      },
      {
        "period": "2026-02",
        "revenue": 2100000,
        "reservations": 25
      }
    ],
    "byVehicleCategory": {
      "luxe": 4500000,
      "suv": 3200000,
      "4x4": 2100000,
      "pickup": 1500000,
      "citadines": 900000,
      "minibus": 200000,
      "fourgon": 100000
    }
  }
}
```

---

## 🔐 AUTHENTIFICATION ET SÉCURITÉ

### Headers Requis

```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json
```

### Format des Erreurs

**Erreur 400 - Bad Request :**
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Données invalides",
    "details": [
      {
        "field": "email",
        "message": "Format d'email invalide"
      }
    ]
  }
}
```

**Erreur 401 - Unauthorized :**
```json
{
  "success": false,
  "error": {
    "code": "UNAUTHORIZED",
    "message": "Token invalide ou expiré"
  }
}
```

**Erreur 403 - Forbidden :**
```json
{
  "success": false,
  "error": {
    "code": "FORBIDDEN",
    "message": "Accès refusé. Droits administrateur requis."
  }
}
```

**Erreur 404 - Not Found :**
```json
{
  "success": false,
  "error": {
    "code": "NOT_FOUND",
    "message": "Véhicule non trouvé"
  }
}
```

**Erreur 409 - Conflict :**
```json
{
  "success": false,
  "error": {
    "code": "RESERVATION_CONFLICT",
    "message": "Véhicule déjà réservé pour cette période",
    "details": {
      "conflictingReservation": {
        "id": "uuid",
        "startDate": "2026-02-15",
        "endDate": "2026-02-20"
      }
    }
  }
}
```

**Erreur 500 - Server Error :**
```json
{
  "success": false,
  "error": {
    "code": "INTERNAL_ERROR",
    "message": "Une erreur est survenue"
  }
}
```

---

## 📋 RÉSUMÉ DES ENDPOINTS

| Méthode | Endpoint | Auth | Description |
|---------|----------|------|-------------|
| **AUTHENTIFICATION** |
| POST | `/auth/register` | Non | Inscription |
| POST | `/auth/login` | Non | Connexion |
| POST | `/auth/logout` | Oui | Déconnexion |
| POST | `/auth/refresh-token` | Oui | Rafraîchir le token |
| **VÉHICULES** |
| GET | `/vehicles` | Non | Liste des véhicules |
| GET | `/vehicles/:id` | Non | Détails d'un véhicule |
| POST | `/vehicles` | Admin | Créer un véhicule |
| PUT | `/vehicles/:id` | Admin | Modifier un véhicule |
| DELETE | `/vehicles/:id` | Admin | Supprimer un véhicule |
| GET | `/vehicles/:id/availability` | Non | Vérifier disponibilité |
| GET | `/vehicles/stats/summary` | Admin | Statistiques globales |
| GET | `/vehicles/export/csv` | Admin | Export CSV |
| GET | `/vehicles/export/excel` | Admin | Export Excel |
| **RÉSERVATIONS** |
| GET | `/reservations` | Oui | Liste des réservations |
| GET | `/reservations/:id` | Oui | Détails d'une réservation |
| POST | `/reservations` | Non | Créer une réservation |
| PUT | `/reservations/:id/status` | Admin | Modifier le statut |
| POST | `/reservations/:id/cancel` | Oui | Annuler une réservation |
| **PAIEMENTS** |
| POST | `/payments` | Oui | Enregistrer un paiement |
| GET | `/payments/reservation/:id` | Oui | Paiements d'une réservation |
| **MAINTENANCE** |
| GET | `/maintenance` | Admin | Liste des maintenances |
| POST | `/maintenance` | Admin | Créer maintenance |
| PUT | `/maintenance/:id` | Admin | Modifier maintenance |
| **ANALYTICS** |
| GET | `/analytics/dashboard` | Admin | Dashboard général |
| GET | `/analytics/revenue` | Admin | Statistiques revenus |

---

## 💾 TECHNOLOGIES RECOMMANDÉES

### Backend
- **Framework** : Node.js avec Express ou NestJS
- **Base de données** : PostgreSQL 14+
- **ORM** : Prisma ou TypeORM
- **Authentification** : JWT (jsonwebtoken)
- **Validation** : Joi ou class-validator
- **Upload fichiers** : Multer + AWS S3 ou Cloudinary

### Sécurité
- **Hashing mot de passe** : bcrypt
- **Rate limiting** : express-rate-limit
- **CORS** : cors middleware
- **Helmet** : Protection headers HTTP
- **HTTPS** : Obligatoire en production

---

## 🚀 PROCHAINES ÉTAPES

1. **Phase 1 : Setup Initial**
   - Créer la base de données PostgreSQL
   - Exécuter les scripts SQL de création des tables
   - Configurer le backend (Node.js)
   - Mettre en place l'authentification JWT

2. **Phase 2 : API Core**
   - Implémenter les endpoints de véhicules
   - Implémenter les endpoints de réservations
   - Tester avec Postman/Insomnia

3. **Phase 3 : Intégration Frontend**
   - Remplacer `LocalReservationService` par des appels API
   - Remplacer `VehicleService` mock par des appels API
   - Gérer les tokens JWT dans Angular

4. **Phase 4 : Features Avancées**
   - Système de paiements
   - Gestion de maintenance
   - Analytics et reporting
   - Upload d'images

5. **Phase 5 : Déploiement**
   - Backend sur AWS/Heroku/DigitalOcean
   - Base de données sur AWS RDS/Heroku Postgres
   - Frontend sur Netlify/Vercel
   - Configuration CI/CD

---

**Document créé le :** 16 février 2026  
**Projet :** SOUTARAH GROUP - Location de Véhicules  
**Version :** 1.0
