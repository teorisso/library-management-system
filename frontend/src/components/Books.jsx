import { useState, useEffect } from 'react';
import { createBook, getBooks } from '../utils/api';
import ResultPanel from './ResultPanel';

export default function Books({ auth }) {
  const [isbn, setIsbn] = useState('');
  const [titulo, setTitulo] = useState('');
  const [autor, setAutor] = useState('');
  const [books, setBooks] = useState([]);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (auth) {
      loadBooks();
    }
  }, [auth]);

  const loadBooks = async () => {
    try {
      const data = await getBooks(auth);
      setBooks(data);
    } catch (err) {
      console.error('Error loading books:', err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setResult(null);
    setError(null);

    try {
      const created = await createBook({ isbn, titulo, autor }, auth);
      setResult(created);
      setIsbn('');
      setTitulo('');
      setAutor('');
      loadBooks();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div style={styles.container}>
      <h3 style={styles.title}>Alta de Libros</h3>

      <form onSubmit={handleSubmit} style={styles.form}>
        <input
          type="text"
          placeholder="ISBN (único)"
          value={isbn}
          onChange={(e) => setIsbn(e.target.value)}
          required
          style={styles.input}
        />
        <input
          type="text"
          placeholder="Título"
          value={titulo}
          onChange={(e) => setTitulo(e.target.value)}
          required
          style={styles.input}
        />
        <input
          type="text"
          placeholder="Autor"
          value={autor}
          onChange={(e) => setAutor(e.target.value)}
          required
          style={styles.input}
        />
        <button type="submit" style={styles.button}>Crear Libro</button>
      </form>

      <ResultPanel result={result} error={error} />

      <h4 style={styles.subtitle}>Lista de Libros ({books.length})</h4>
      <div style={styles.tableWrapper}>
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={styles.th}>ISBN</th>
              <th style={styles.th}>Título</th>
              <th style={styles.th}>Autor</th>
              <th style={styles.th}>Estado</th>
            </tr>
          </thead>
          <tbody>
            {books.map((b) => (
              <tr key={b.isbn}>
                <td style={styles.td}>{b.isbn}</td>
                <td style={styles.td}>{b.titulo}</td>
                <td style={styles.td}>{b.autor}</td>
                <td style={styles.td}>
                  <span style={b.estado === 'disponible' ? styles.available : styles.borrowed}>
                    {b.estado}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const styles = {
  container: { marginBottom: '2rem' },
  title: { fontSize: '1.25rem', marginBottom: '1rem', color: '#1f2937' },
  subtitle: { fontSize: '1rem', marginTop: '1.5rem', marginBottom: '0.5rem', color: '#374151' },
  form: { display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1rem' },
  input: {
    padding: '0.5rem',
    border: '1px solid #d1d5db',
    borderRadius: '4px',
    fontSize: '0.9rem',
    flex: '1 1 200px',
  },
  button: {
    padding: '0.5rem 1rem',
    background: '#2563eb',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '0.9rem',
  },
  tableWrapper: { overflowX: 'auto' },
  table: { width: '100%', borderCollapse: 'collapse', background: 'white' },
  th: {
    padding: '0.75rem',
    textAlign: 'left',
    background: '#f3f4f6',
    borderBottom: '2px solid #e5e7eb',
    fontWeight: '600',
  },
  td: { padding: '0.75rem', borderBottom: '1px solid #e5e7eb' },
  available: {
    padding: '0.25rem 0.5rem',
    background: '#d1fae5',
    color: '#065f46',
    borderRadius: '4px',
    fontSize: '0.85rem',
    fontWeight: '500',
  },
  borrowed: {
    padding: '0.25rem 0.5rem',
    background: '#fef3c7',
    color: '#92400e',
    borderRadius: '4px',
    fontSize: '0.85rem',
    fontWeight: '500',
  },
};
