"""
FastAPI application for Library Management System.
Minimal, local-only REST API with HTTP Basic auth.
"""
from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from typing import List
from datetime import date

import db
import models
from security import verify_credentials


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Initialize database on startup."""
    db.init_db()
    yield


# Create FastAPI app
app = FastAPI(
    title="Library Management System",
    description="Minimal local library API with FastAPI + SQLite",
    version="1.0.0",
    lifespan=lifespan
)

# CORS configuration for frontend (http://localhost:5173)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ============= Health Check =============

@app.get("/")
def root():
    """Health check endpoint."""
    return {
        "message": "Library Management System API",
        "docs": "/docs",
        "status": "running"
    }


# ============= SOCIO (Member) Endpoints =============

@app.post(
    "/api/socios",
    response_model=models.SocioResponse,
    status_code=status.HTTP_201_CREATED,
    tags=["Socios"]
)
def create_socio(
    socio: models.SocioCreate,
    username: str = Depends(verify_credentials)
):
    """
    Create a new member.
    - Rejects duplicate DNI
    - Auto-generates numero_socio if not provided
    """
    try:
        created = db.create_socio(
            nombre=socio.nombre,
            dni=socio.dni,
            numero_socio=socio.numero_socio
        )
        return created
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )


@app.get(
    "/api/socios",
    response_model=List[models.SocioResponse],
    tags=["Socios"]
)
def list_socios(username: str = Depends(verify_credentials)):
    """List all members."""
    return db.get_socios()


# ============= LIBRO (Book) Endpoints =============

@app.post(
    "/api/libros",
    response_model=models.LibroResponse,
    status_code=status.HTTP_201_CREATED,
    tags=["Libros"]
)
def create_libro(
    libro: models.LibroCreate,
    username: str = Depends(verify_credentials)
):
    """
    Create a new book.
    - ISBN must be unique (primary key)
    - Default estado='disponible'
    """
    try:
        created = db.create_libro(
            isbn=libro.isbn,
            titulo=libro.titulo,
            autor=libro.autor
        )
        return created
    except Exception as e:
        # SQLite unique constraint violation
        if "UNIQUE constraint failed" in str(e):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Book with ISBN {libro.isbn} already exists"
            )
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
        )


@app.get(
    "/api/libros",
    response_model=List[models.LibroResponse],
    tags=["Libros"]
)
def list_libros(username: str = Depends(verify_credentials)):
    """List all books."""
    return db.get_libros()


# ============= PRESTAMO (Loan) Endpoints =============

@app.post(
    "/api/prestamos",
    response_model=models.PrestamoResponse,
    status_code=status.HTTP_201_CREATED,
    tags=["Préstamos"]
)
def create_prestamo(
    prestamo: models.PrestamoCreate,
    username: str = Depends(verify_credentials)
):
    """
    Borrow a book (create active loan).
    Business rules:
    - Book must exist and be available (estado='disponible')
    - No more than one active loan per book
    - Updates book.estado to 'prestado'
    """
    try:
        created = db.create_prestamo(
            isbn=prestamo.isbn,
            socio_id=prestamo.socio_id,
            fecha_inicio=prestamo.fecha_inicio.isoformat(),
            fecha_devolucion=prestamo.fecha_devolucion.isoformat()
        )
        return created
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )


@app.get(
    "/api/prestamos/activos",
    response_model=List[models.PrestamoActivoDetailed],
    tags=["Préstamos"]
)
def list_prestamos_activos(username: str = Depends(verify_credentials)):
    """
    List all active loans with member and book details.
    Useful for seeing current borrowings.
    """
    return db.get_prestamos_activos()


# ============= DEVOLUCION (Return) Endpoint =============

@app.post(
    "/api/devoluciones",
    response_model=models.DevolucionResponse,
    tags=["Devoluciones"]
)
def return_book(
    devolucion: models.DevolucionRequest,
    username: str = Depends(verify_credentials)
):
    """
    Return a book (close loan).
    Business rules:
    - Closes the loan (estado='cerrado', sets fecha_devuelta)
    - Updates book.estado to 'disponible'
    - If damaged=True, creates a fine linked to the loan
    """
    try:
        # Close the loan
        closed_prestamo = db.close_prestamo(
            prestamo_id=devolucion.prestamo_id,
            fecha_devuelta=devolucion.fecha_devuelta.isoformat()
        )

        # Create fine if book was damaged
        multa = None
        if devolucion.damaged:
            # Get loan details for socio_id
            prestamo_data = db.get_prestamo_by_id(devolucion.prestamo_id)
            if prestamo_data:
                motivo = f"Libro dañado. {devolucion.damage_notes or 'Sin notas adicionales'}"
                multa = db.create_multa(
                    socio_id=prestamo_data['socio_id'],
                    prestamo_id=devolucion.prestamo_id,
                    monto=50.0,  # Fixed fine amount for damage
                    motivo=motivo,
                    fecha=devolucion.fecha_devuelta.isoformat()
                )

        return models.DevolucionResponse(
            prestamo=closed_prestamo,
            multa=multa
        )
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )


# ============= MULTA (Fine) Endpoints =============

@app.get(
    "/api/multas",
    response_model=List[models.MultaDetailed],
    tags=["Multas"]
)
def list_multas(username: str = Depends(verify_credentials)):
    """
    List all fines with member and book details.
    Includes fines from damaged books.
    """
    return db.get_multas()


# ============= Main Entry Point =============

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8000,
        reload=True,
        log_level="info"
    )
