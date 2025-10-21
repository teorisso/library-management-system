import { useState, useEffect } from 'react';
import { createLoan, getMembers, getBooks } from '../utils/api';
import ResultPanel from './ResultPanel';

export default function Borrow({ auth }) {
  const [socioId, setSocioId] = useState('');
  const [isbn, setIsbn] = useState('');
  const [fechaInicio, setFechaInicio] = useState('');
  const [fechaDevolucion, setFechaDevolucion] = useState('');
  const [members, setMembers] = useState([]);
  const [books, setBooks] = useState([]);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (auth) {
      loadData();
    }
  }, [auth]);

  const loadData = async () => {
    try {
      const [membersData, booksData] = await Promise.all([
        getMembers(auth),
        getBooks(auth),
      ]);
      setMembers(membersData);
      setBooks(booksData);
    } catch (err) {
      console.error('Error loading data:', err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setResult(null);
    setError(null);

    try {
      const created = await createLoan(
        {
          socio_id: parseInt(socioId),
          isbn,
          fecha_inicio: fechaInicio,
          fecha_devolucion: fechaDevolucion,
        },
        auth
      );
      setResult(created);
      setSocioId('');
      setIsbn('');
      setFechaInicio('');
      setFechaDevolucion('');
      loadData(); // Reload to update book status
    } catch (err) {
      setError(err.message);
    }
  };

  const availableBooks = books.filter((b) => b.estado === 'disponible');

  return (
    <div style={styles.container}>
      <h3 style={styles.title}>Préstamo de Libro</h3>

      <form onSubmit={handleSubmit} style={styles.form}>
        <select
          value={socioId}
          onChange={(e) => setSocioId(e.target.value)}
          required
          style={styles.select}
        >
          <option value="">Seleccionar Socio</option>
          {members.map((m) => (
            <option key={m.socio_id} value={m.socio_id}>
              {m.numero_socio} - {m.nombre}
            </option>
          ))}
        </select>

        <select
          value={isbn}
          onChange={(e) => setIsbn(e.target.value)}
          required
          style={styles.select}
        >
          <option value="">Seleccionar Libro (disponibles: {availableBooks.length})</option>
          {availableBooks.map((b) => (
            <option key={b.isbn} value={b.isbn}>
              {b.titulo} - {b.autor} ({b.isbn})
            </option>
          ))}
        </select>

        <input
          type="date"
          value={fechaInicio}
          onChange={(e) => setFechaInicio(e.target.value)}
          required
          style={styles.input}
          placeholder="Fecha de inicio"
        />

        <input
          type="date"
          value={fechaDevolucion}
          onChange={(e) => setFechaDevolucion(e.target.value)}
          required
          style={styles.input}
          placeholder="Fecha de devolución"
        />

        <button type="submit" style={styles.button}>Registrar Préstamo</button>
      </form>

      <ResultPanel result={result} error={error} />
    </div>
  );
}

const styles = {
  container: { marginBottom: '2rem' },
  title: { fontSize: '1.25rem', marginBottom: '1rem', color: '#1f2937' },
  form: { display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1rem' },
  input: {
    padding: '0.5rem',
    border: '1px solid #d1d5db',
    borderRadius: '4px',
    fontSize: '0.9rem',
    flex: '1 1 200px',
  },
  select: {
    padding: '0.5rem',
    border: '1px solid #d1d5db',
    borderRadius: '4px',
    fontSize: '0.9rem',
    flex: '1 1 200px',
  },
  button: {
    padding: '0.5rem 1rem',
    background: '#16a34a',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '0.9rem',
  },
};
