-- Schema for Library Management System
-- Based on consigna.md DER

-- SOCIO (Member) table
CREATE TABLE IF NOT EXISTS socio (
    socio_id INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre TEXT NOT NULL,
    numero_socio TEXT UNIQUE NOT NULL,
    dni TEXT UNIQUE NOT NULL
);

-- LIBRO (Book) table
CREATE TABLE IF NOT EXISTS libro (
    isbn TEXT PRIMARY KEY,
    titulo TEXT NOT NULL,
    autor TEXT NOT NULL,
    estado TEXT NOT NULL CHECK(estado IN ('disponible', 'prestado')) DEFAULT 'disponible'
);

-- PRESTAMO (Loan) table
CREATE TABLE IF NOT EXISTS prestamo (
    prestamo_id INTEGER PRIMARY KEY AUTOINCREMENT,
    fecha_inicio DATE NOT NULL,
    fecha_devolucion DATE NOT NULL,  -- Expected return date
    fecha_devuelta DATE,              -- Actual return date (NULL if active)
    estado TEXT NOT NULL CHECK(estado IN ('activo', 'cerrado')) DEFAULT 'activo',
    isbn TEXT NOT NULL,
    socio_id INTEGER NOT NULL,
    FOREIGN KEY (isbn) REFERENCES libro(isbn) ON DELETE RESTRICT,
    FOREIGN KEY (socio_id) REFERENCES socio(socio_id) ON DELETE RESTRICT
);

-- MULTA (Fine) table
CREATE TABLE IF NOT EXISTS multa (
    multa_id INTEGER PRIMARY KEY AUTOINCREMENT,
    monto REAL NOT NULL,
    motivo TEXT NOT NULL,
    fecha DATE NOT NULL,
    socio_id INTEGER NOT NULL,
    prestamo_id INTEGER NOT NULL,
    FOREIGN KEY (socio_id) REFERENCES socio(socio_id) ON DELETE RESTRICT,
    FOREIGN KEY (prestamo_id) REFERENCES prestamo(prestamo_id) ON DELETE RESTRICT
);

-- Indexes for common queries
CREATE INDEX IF NOT EXISTS idx_prestamo_estado ON prestamo(estado);
CREATE INDEX IF NOT EXISTS idx_prestamo_isbn ON prestamo(isbn);
CREATE INDEX IF NOT EXISTS idx_libro_estado ON libro(estado);
