-- ============================================================
-- Rent Mtaani — Normalized PostgreSQL Database Schema
-- Database: rent_mtaani
-- Charset: UTF8
-- ============================================================

CREATE DATABASE rent_mtaani
  ENCODING 'UTF8'
  LC_COLLATE = 'en_US.utf8'
  LC_CTYPE = 'en_US.utf8'
  TEMPLATE template0;

\c rent_mtaani;

-- ──────────────────────────────────────────────
-- Custom ENUM types (PostgreSQL approach)
-- ──────────────────────────────────────────────
CREATE TYPE user_role AS ENUM ('student', 'landlord', 'admin');
CREATE TYPE inquiry_status AS ENUM ('pending', 'viewing_scheduled', 'confirmed', 'declined');
CREATE TYPE code_type AS ENUM ('phone', 'email');

-- ──────────────────────────────────────────────
-- 1. USERS
-- Stores all platform users (students, landlords, admin)
-- ──────────────────────────────────────────────
CREATE TABLE users (
    id              BIGSERIAL           PRIMARY KEY,
    name            VARCHAR(100)        NOT NULL,
    email           VARCHAR(150)        NOT NULL UNIQUE,
    phone           VARCHAR(15)         NOT NULL UNIQUE,
    password_hash   VARCHAR(255)        NOT NULL,
    role            user_role           NOT NULL DEFAULT 'student',
    phone_verified  BOOLEAN             NOT NULL DEFAULT FALSE,
    email_verified  BOOLEAN             NOT NULL DEFAULT TRUE,
    is_active       BOOLEAN             NOT NULL DEFAULT TRUE,
    created_at      TIMESTAMP           NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP           NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_phone ON users(phone);
CREATE INDEX idx_users_role  ON users(role);

-- Auto-update updated_at trigger (replaces MySQL ON UPDATE CURRENT_TIMESTAMP)
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_users_updated_at
    BEFORE UPDATE ON users
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- ──────────────────────────────────────────────
-- 2. PROPERTY_TYPES  (lookup table — 3NF)
-- ──────────────────────────────────────────────
CREATE TABLE property_types (
    id          SERIAL       PRIMARY KEY,
    name        VARCHAR(30)  NOT NULL UNIQUE,
    created_at  TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO property_types (name) VALUES
    ('Bedsitter'),
    ('Single Room'),
    ('One Bedroom'),
    ('Hostel'),
    ('Studio');

-- ──────────────────────────────────────────────
-- 3. AMENITIES  (lookup table — 3NF)
-- ──────────────────────────────────────────────
CREATE TABLE amenities (
    id          SERIAL         PRIMARY KEY,
    name        VARCHAR(50)    NOT NULL UNIQUE,
    icon_key    VARCHAR(50)    DEFAULT NULL,
    created_at  TIMESTAMP      NOT NULL DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO amenities (name, icon_key) VALUES
    ('Wi-Fi',               'wifi'),
    ('Hot Shower',          'droplets'),
    ('Hot Water',           'droplets'),
    ('Balcony',             'building'),
    ('Parking',             'car'),
    ('Study Desk',          'book'),
    ('Security',            'shield'),
    ('CCTV',                'shield'),
    ('Shared Kitchen',      'cooking'),
    ('In-unit Kitchen',     'cooking'),
    ('Wardrobe',            'shirt'),
    ('Laundry Area',        'laundry'),
    ('City View',           'building'),
    ('Netflix',             'tv'),
    ('Electricity Included','zap');

-- ──────────────────────────────────────────────
-- 4. LOCATIONS  (lookup — normalises area names)
-- ──────────────────────────────────────────────
CREATE TABLE locations (
    id          SERIAL        PRIMARY KEY,
    name        VARCHAR(80)   NOT NULL UNIQUE,
    created_at  TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO locations (name) VALUES
    ('Madaraka Estate'),
    ('Olympic Estate'),
    ('Kilimani'),
    ('South B'),
    ('South C'),
    ('Hurlingham');

-- ──────────────────────────────────────────────
-- 5. PROPERTIES
-- Core listing table. FK → users, property_types, locations
-- ──────────────────────────────────────────────
CREATE TABLE properties (
    id              BIGSERIAL           PRIMARY KEY,
    landlord_id     BIGINT              NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    type_id         INTEGER             NOT NULL REFERENCES property_types(id) ON DELETE RESTRICT,
    location_id     INTEGER             NOT NULL REFERENCES locations(id) ON DELETE RESTRICT,
    title           VARCHAR(200)        NOT NULL,
    description     TEXT                NOT NULL,
    rent            NUMERIC(10,2)       NOT NULL CHECK (rent > 0),
    distance        VARCHAR(30)         NOT NULL,
    is_available    BOOLEAN             NOT NULL DEFAULT TRUE,
    created_at      TIMESTAMP           NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP           NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_properties_landlord  ON properties(landlord_id);
CREATE INDEX idx_properties_type      ON properties(type_id);
CREATE INDEX idx_properties_location  ON properties(location_id);
CREATE INDEX idx_properties_rent      ON properties(rent);
CREATE INDEX idx_properties_available ON properties(is_available);

CREATE TRIGGER trg_properties_updated_at
    BEFORE UPDATE ON properties
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- ──────────────────────────────────────────────
-- 6. PROPERTY_AMENITIES  (junction — M:N resolved)
-- ──────────────────────────────────────────────
CREATE TABLE property_amenities (
    property_id   BIGINT   NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
    amenity_id    INTEGER  NOT NULL REFERENCES amenities(id)  ON DELETE CASCADE,

    PRIMARY KEY (property_id, amenity_id)
);

-- ──────────────────────────────────────────────
-- 7. INQUIRIES
-- ──────────────────────────────────────────────
CREATE TABLE inquiries (
    id              BIGSERIAL           PRIMARY KEY,
    property_id     BIGINT              NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
    student_id      BIGINT              NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    landlord_id     BIGINT              NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    message         TEXT                NOT NULL,
    status          inquiry_status      NOT NULL DEFAULT 'pending',
    created_at      TIMESTAMP           NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP           NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_inquiries_property  ON inquiries(property_id);
CREATE INDEX idx_inquiries_student   ON inquiries(student_id);
CREATE INDEX idx_inquiries_landlord  ON inquiries(landlord_id);
CREATE INDEX idx_inquiries_status    ON inquiries(status);

CREATE TRIGGER trg_inquiries_updated_at
    BEFORE UPDATE ON inquiries
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- ──────────────────────────────────────────────
-- 8. SAVED_PROPERTIES  (student bookmarks)
-- ──────────────────────────────────────────────
CREATE TABLE saved_properties (
    user_id       BIGINT     NOT NULL REFERENCES users(id)      ON DELETE CASCADE,
    property_id   BIGINT     NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
    created_at    TIMESTAMP  NOT NULL DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY (user_id, property_id)
);

-- ──────────────────────────────────────────────
-- 9. VERIFICATION_CODES
-- ──────────────────────────────────────────────
CREATE TABLE verification_codes (
    id          BIGSERIAL       PRIMARY KEY,
    user_id     BIGINT          NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    code_type   code_type       NOT NULL,
    code        CHAR(6)         NOT NULL,
    expires_at  TIMESTAMP       NOT NULL,
    used_at     TIMESTAMP       DEFAULT NULL
);

CREATE INDEX idx_verif_user  ON verification_codes(user_id, code_type);
CREATE INDEX idx_verif_code  ON verification_codes(code);

-- ──────────────────────────────────────────────
-- 10. ADMIN_ACTIONS  (audit log)
-- ──────────────────────────────────────────────
CREATE TABLE admin_actions (
    id            BIGSERIAL       PRIMARY KEY,
    admin_id      BIGINT          NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    action_type   VARCHAR(50)     NOT NULL,
    target_table  VARCHAR(50)     DEFAULT NULL,
    target_id     BIGINT          DEFAULT NULL,
    description   TEXT            DEFAULT NULL,
    created_at    TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_admin_admin ON admin_actions(admin_id);
CREATE INDEX idx_admin_type  ON admin_actions(action_type);

-- ──────────────────────────────────────────────
-- 11. SESSIONS  (server-side sessions)
-- ──────────────────────────────────────────────
CREATE TABLE sessions (
    id          UUID            PRIMARY KEY,
    user_id     BIGINT          NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    ip_address  VARCHAR(45)     DEFAULT NULL,
    user_agent  VARCHAR(255)    DEFAULT NULL,
    created_at  TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    expires_at  TIMESTAMP       NOT NULL
);

CREATE INDEX idx_sessions_user ON sessions(user_id);

-- ============================================================
-- HARDCODED ADMIN SEED
-- Password: Admin@2024  (hash with bcrypt in production)
-- ============================================================
INSERT INTO users (name, email, phone, password_hash, role, phone_verified, email_verified)
VALUES (
    'Admin',
    'admin@rentmtaani.co.ke',
    '0718411528',
    '$2b$10$placeholder_bcrypt_hash_replace_in_production',
    'admin',
    TRUE,
    TRUE
);

-- ============================================================
-- SAMPLE DATA (for development)
-- ============================================================

-- Sample landlords
INSERT INTO users (name, email, phone, password_hash, role, phone_verified, email_verified)
VALUES
    ('Grace Wanjiku',   'grace@example.com', '0722001100', '$2b$10$hash', 'landlord', TRUE, TRUE),
    ('James Ochieng',   'james@example.com', '0722001101', '$2b$10$hash', 'landlord', TRUE, TRUE),
    ('Ahmed Hassan',    'ahmed@example.com', '0722001102', '$2b$10$hash', 'landlord', TRUE, TRUE);

-- Sample student
INSERT INTO users (name, email, phone, password_hash, role, phone_verified, email_verified)
VALUES
    ('Student Demo', 'student@example.com', '0733001100', '$2b$10$hash', 'student', TRUE, TRUE);

-- Sample properties
INSERT INTO properties (landlord_id, type_id, location_id, title, description, rent, distance) VALUES
    (2, 1, 1, 'Sunlit Bedsitter Near Gate A',
     'Well-maintained bedsitter with natural lighting, tiled floors, and a private balcony.',
     8500.00, '5 min walk'),
    (3, 2, 2, 'Modern Single Room — Study-Friendly',
     'Compact room with built-in study desk by the window, shared kitchen.',
     6500.00, '8 min walk'),
    (4, 3, 3, 'Spacious One Bedroom in Kilimani',
     'Full kitchen, spacious living area, secure parking.',
     18000.00, '15 min matatu'),
    (2, 4, 4, 'Affordable Hostel Room',
     'Budget-friendly hostel in a well-managed building with CCTV.',
     5000.00, '12 min walk'),
    (3, 5, 5, 'Studio Apartment with City View',
     'Self-contained studio with city views, modern kitchen.',
     14000.00, '10 min matatu'),
    (4, 1, 3, 'Cozy Bedsitter — All Bills Included',
     'Water, electricity, and Wi-Fi included in rent.',
     10000.00, '6 min walk');

-- Sample property ↔ amenity links
INSERT INTO property_amenities (property_id, amenity_id) VALUES
    (1,1),(1,2),(1,6),(1,7),
    (2,1),(2,5),(2,11),(2,9),
    (3,1),(3,3),(3,4),(3,5),(3,10),
    (4,9),(4,12),(4,8),
    (5,1),(5,2),(5,4),(5,13),(5,10),
    (6,1),(6,3),(6,14),(6,15);
