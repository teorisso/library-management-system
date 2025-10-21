"""
Database layer for Library Management System.
Uses sqlite3 stdlib - no ORM.
"""
import sqlite3
from pathlib import Path
from typing import Optional, List, Dict, Any
from datetime import date

DB_PATH = Path(__file__).parent / "biblio.db"
SCHEMA_PATH = Path(__file__).parent / "schema.sql"


def get_connection() -> sqlite3.Connection:
    """Get a database connection with row factory for dict-like access."""
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db() -> None:
    """Initialize database tables from schema.sql if they don't exist."""
    if not SCHEMA_PATH.exists():
        raise FileNotFoundError(f"Schema file not found: {SCHEMA_PATH}")

    with open(SCHEMA_PATH, 'r') as f:
        schema_sql = f.read()

    conn = get_connection()
    try:
        conn.executescript(schema_sql)
        conn.commit()
        print(f"✓ Database initialized at {DB_PATH}")
    finally:
        conn.close()


# ============= SOCIO (Member) Operations =============

def create_socio(nombre: str, dni: str, numero_socio: Optional[str] = None) -> Dict[str, Any]:
    """
    Create a new member.
    Business rule: DNI must be unique; auto-generate numero_socio if not provided.
    """
    conn = get_connection()
    try:
        # Check for duplicate DNI
        existing = conn.execute("SELECT socio_id FROM socio WHERE dni = ?", (dni,)).fetchone()
        if existing:
            raise ValueError(f"DNI {dni} already exists")

        # Auto-generate numero_socio if not provided
        if not numero_socio:
            count = conn.execute("SELECT COUNT(*) as cnt FROM socio").fetchone()['cnt']
            numero_socio = f"SOC{count + 1:04d}"

        cursor = conn.execute(
            "INSERT INTO socio (nombre, numero_socio, dni) VALUES (?, ?, ?)",
            (nombre, numero_socio, dni)
        )
        conn.commit()

        # Return created member
        return dict(conn.execute(
            "SELECT * FROM socio WHERE socio_id = ?", (cursor.lastrowid,)
        ).fetchone())
    finally:
        conn.close()


def get_socios() -> List[Dict[str, Any]]:
    """Get all members."""
    conn = get_connection()
    try:
        rows = conn.execute("SELECT * FROM socio ORDER BY socio_id").fetchall()
        return [dict(row) for row in rows]
    finally:
        conn.close()


def get_socio_by_id(socio_id: int) -> Optional[Dict[str, Any]]:
    """Get a member by ID."""
    conn = get_connection()
    try:
        row = conn.execute("SELECT * FROM socio WHERE socio_id = ?", (socio_id,)).fetchone()
        return dict(row) if row else None
    finally:
        conn.close()


# ============= LIBRO (Book) Operations =============

def create_libro(isbn: str, titulo: str, autor: str) -> Dict[str, Any]:
    """Create a new book with default estado='disponible'."""
    conn = get_connection()
    try:
        conn.execute(
            "INSERT INTO libro (isbn, titulo, autor, estado) VALUES (?, ?, ?, 'disponible')",
            (isbn, titulo, autor)
        )
        conn.commit()

        # Return created book
        return dict(conn.execute(
            "SELECT * FROM libro WHERE isbn = ?", (isbn,)
        ).fetchone())
    finally:
        conn.close()


def get_libros() -> List[Dict[str, Any]]:
    """Get all books."""
    conn = get_connection()
    try:
        rows = conn.execute("SELECT * FROM libro ORDER BY titulo").fetchall()
        return [dict(row) for row in rows]
    finally:
        conn.close()


def get_libro_by_isbn(isbn: str) -> Optional[Dict[str, Any]]:
    """Get a book by ISBN."""
    conn = get_connection()
    try:
        row = conn.execute("SELECT * FROM libro WHERE isbn = ?", (isbn,)).fetchone()
        return dict(row) if row else None
    finally:
        conn.close()


def update_libro_estado(isbn: str, estado: str) -> None:
    """Update book status (disponible/prestado)."""
    conn = get_connection()
    try:
        conn.execute("UPDATE libro SET estado = ? WHERE isbn = ?", (estado, isbn))
        conn.commit()
    finally:
        conn.close()


# ============= PRESTAMO (Loan) Operations =============

def create_prestamo(isbn: str, socio_id: int, fecha_inicio: str, fecha_devolucion: str) -> Dict[str, Any]:
    """
    Create a new loan.
    Business rules:
    - Book must exist and be available (estado='disponible')
    - No more than one active loan per book
    """
    conn = get_connection()
    try:
        # Check book exists and is available
        libro = conn.execute("SELECT * FROM libro WHERE isbn = ?", (isbn,)).fetchone()
        if not libro:
            raise ValueError(f"Book with ISBN {isbn} not found")
        if libro['estado'] != 'disponible':
            raise ValueError(f"Book {isbn} is not available (current status: {libro['estado']})")

        # Check for active loans on this book
        active = conn.execute(
            "SELECT prestamo_id FROM prestamo WHERE isbn = ? AND estado = 'activo'",
            (isbn,)
        ).fetchone()
        if active:
            raise ValueError(f"Book {isbn} already has an active loan")

        # Check socio exists
        socio = conn.execute("SELECT socio_id FROM socio WHERE socio_id = ?", (socio_id,)).fetchone()
        if not socio:
            raise ValueError(f"Member with ID {socio_id} not found")

        # Create loan
        cursor = conn.execute(
            """INSERT INTO prestamo (isbn, socio_id, fecha_inicio, fecha_devolucion, estado)
               VALUES (?, ?, ?, ?, 'activo')""",
            (isbn, socio_id, fecha_inicio, fecha_devolucion)
        )

        # Update book status to 'prestado'
        conn.execute("UPDATE libro SET estado = 'prestado' WHERE isbn = ?", (isbn,))

        conn.commit()

        # Return created loan
        return dict(conn.execute(
            "SELECT * FROM prestamo WHERE prestamo_id = ?", (cursor.lastrowid,)
        ).fetchone())
    finally:
        conn.close()


def get_prestamos_activos() -> List[Dict[str, Any]]:
    """Get all active loans with member and book details."""
    conn = get_connection()
    try:
        query = """
            SELECT
                p.*,
                s.nombre as socio_nombre,
                s.numero_socio,
                l.titulo as libro_titulo,
                l.autor as libro_autor
            FROM prestamo p
            JOIN socio s ON p.socio_id = s.socio_id
            JOIN libro l ON p.isbn = l.isbn
            WHERE p.estado = 'activo'
            ORDER BY p.fecha_inicio DESC
        """
        rows = conn.execute(query).fetchall()
        return [dict(row) for row in rows]
    finally:
        conn.close()


def get_prestamo_by_id(prestamo_id: int) -> Optional[Dict[str, Any]]:
    """Get a loan by ID."""
    conn = get_connection()
    try:
        row = conn.execute("SELECT * FROM prestamo WHERE prestamo_id = ?", (prestamo_id,)).fetchone()
        return dict(row) if row else None
    finally:
        conn.close()


def close_prestamo(prestamo_id: int, fecha_devuelta: str) -> Dict[str, Any]:
    """
    Close a loan (mark as returned).
    Business rules:
    - Set estado='cerrado', fecha_devuelta
    - Update book estado to 'disponible'
    """
    conn = get_connection()
    try:
        # Get the loan
        prestamo = conn.execute(
            "SELECT * FROM prestamo WHERE prestamo_id = ?", (prestamo_id,)
        ).fetchone()
        if not prestamo:
            raise ValueError(f"Loan {prestamo_id} not found")
        if prestamo['estado'] != 'activo':
            raise ValueError(f"Loan {prestamo_id} is not active")

        # Close the loan
        conn.execute(
            """UPDATE prestamo
               SET estado = 'cerrado', fecha_devuelta = ?
               WHERE prestamo_id = ?""",
            (fecha_devuelta, prestamo_id)
        )

        # Update book status to 'disponible'
        conn.execute(
            "UPDATE libro SET estado = 'disponible' WHERE isbn = ?",
            (prestamo['isbn'],)
        )

        conn.commit()

        # Return updated loan
        return dict(conn.execute(
            "SELECT * FROM prestamo WHERE prestamo_id = ?", (prestamo_id,)
        ).fetchone())
    finally:
        conn.close()


# ============= MULTA (Fine) Operations =============

def create_multa(socio_id: int, prestamo_id: int, monto: float, motivo: str, fecha: str) -> Dict[str, Any]:
    """Create a fine for a member."""
    conn = get_connection()
    try:
        cursor = conn.execute(
            """INSERT INTO multa (socio_id, prestamo_id, monto, motivo, fecha)
               VALUES (?, ?, ?, ?, ?)""",
            (socio_id, prestamo_id, monto, motivo, fecha)
        )
        conn.commit()

        # Return created fine
        return dict(conn.execute(
            "SELECT * FROM multa WHERE multa_id = ?", (cursor.lastrowid,)
        ).fetchone())
    finally:
        conn.close()


def get_multas() -> List[Dict[str, Any]]:
    """Get all fines with member and loan details."""
    conn = get_connection()
    try:
        query = """
            SELECT
                m.*,
                s.nombre as socio_nombre,
                s.numero_socio,
                p.isbn,
                l.titulo as libro_titulo
            FROM multa m
            JOIN socio s ON m.socio_id = s.socio_id
            JOIN prestamo p ON m.prestamo_id = p.prestamo_id
            JOIN libro l ON p.isbn = l.isbn
            ORDER BY m.fecha DESC
        """
        rows = conn.execute(query).fetchall()
        return [dict(row) for row in rows]
    finally:
        conn.close()
