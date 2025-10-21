"""
Pydantic models for request/response validation.
"""
from pydantic import BaseModel, Field, field_validator
from typing import Optional
from datetime import date


# ============= SOCIO (Member) Models =============

class SocioCreate(BaseModel):
    """Request model for creating a member."""
    nombre: str = Field(..., min_length=1, description="Full name of the member")
    dni: str = Field(..., min_length=1, description="DNI/ID document number (must be unique)")
    numero_socio: Optional[str] = Field(None, description="Member number (auto-generated if not provided)")


class SocioResponse(BaseModel):
    """Response model for member data."""
    socio_id: int
    nombre: str
    numero_socio: str
    dni: str


# ============= LIBRO (Book) Models =============

class LibroCreate(BaseModel):
    """Request model for creating a book."""
    isbn: str = Field(..., min_length=1, description="ISBN (must be unique)")
    titulo: str = Field(..., min_length=1, description="Book title")
    autor: str = Field(..., min_length=1, description="Book author")


class LibroResponse(BaseModel):
    """Response model for book data."""
    isbn: str
    titulo: str
    autor: str
    estado: str  # 'disponible' or 'prestado'


# ============= PRESTAMO (Loan) Models =============

class PrestamoCreate(BaseModel):
    """Request model for creating a loan (borrow)."""
    isbn: str = Field(..., description="ISBN of the book to borrow")
    socio_id: int = Field(..., gt=0, description="ID of the member borrowing the book")
    fecha_inicio: date = Field(..., description="Loan start date")
    fecha_devolucion: date = Field(..., description="Expected return date")

    @field_validator('fecha_devolucion')
    @classmethod
    def validate_return_date(cls, v, info):
        """Ensure return date is after start date."""
        if 'fecha_inicio' in info.data and v < info.data['fecha_inicio']:
            raise ValueError('fecha_devolucion must be after fecha_inicio')
        return v


class PrestamoResponse(BaseModel):
    """Response model for loan data."""
    prestamo_id: int
    isbn: str
    socio_id: int
    fecha_inicio: str
    fecha_devolucion: str
    fecha_devuelta: Optional[str]
    estado: str  # 'activo' or 'cerrado'


class PrestamoActivoDetailed(BaseModel):
    """Response model for active loans with member and book details."""
    prestamo_id: int
    isbn: str
    socio_id: int
    fecha_inicio: str
    fecha_devolucion: str
    fecha_devuelta: Optional[str]
    estado: str
    socio_nombre: str
    numero_socio: str
    libro_titulo: str
    libro_autor: str


# ============= DEVOLUCION (Return) Models =============

class DevolucionRequest(BaseModel):
    """Request model for returning a book."""
    prestamo_id: int = Field(..., gt=0, description="ID of the loan to close")
    fecha_devuelta: date = Field(..., description="Actual return date")
    damaged: bool = Field(False, description="Whether the book was damaged")
    damage_notes: Optional[str] = Field(None, description="Notes about the damage (if any)")


class DevolucionResponse(BaseModel):
    """Response model for return operation."""
    prestamo: PrestamoResponse
    multa: Optional["MultaResponse"] = None


# ============= MULTA (Fine) Models =============

class MultaCreate(BaseModel):
    """Request model for creating a fine."""
    socio_id: int = Field(..., gt=0)
    prestamo_id: int = Field(..., gt=0)
    monto: float = Field(..., gt=0)
    motivo: str = Field(..., min_length=1)
    fecha: date


class MultaResponse(BaseModel):
    """Response model for fine data."""
    multa_id: int
    socio_id: int
    prestamo_id: int
    monto: float
    motivo: str
    fecha: str


class MultaDetailed(BaseModel):
    """Response model for fines with member and book details."""
    multa_id: int
    socio_id: int
    prestamo_id: int
    monto: float
    motivo: str
    fecha: str
    socio_nombre: str
    numero_socio: str
    isbn: str
    libro_titulo: str


# ============= Generic Response Models =============

class ErrorResponse(BaseModel):
    """Error response model."""
    detail: str


class SuccessResponse(BaseModel):
    """Generic success response."""
    message: str
    data: Optional[dict] = None
