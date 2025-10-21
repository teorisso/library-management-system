import { useState, useEffect } from 'react';
import { returnBook, getActiveLoans } from '../utils/api';
import ResultPanel from './ResultPanel';

export default function Return({ auth, onReturn }) {
  const [prestamoId, setPrestamoId] = useState('');
  const [fechaDevuelta, setFechaDevuelta] = useState('');
  const [damaged, setDamaged] = useState(false);
  const [damageNotes, setDamageNotes] = useState('');
  const [activeLoans, setActiveLoans] = useState([]);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (auth) {
      loadActiveLoans();
    }
  }, [auth]);

  const loadActiveLoans = async () => {
    try {
      const data = await getActiveLoans(auth);
      setActiveLoans(data);
    } catch (err) {
      console.error('Error loading active loans:', err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setResult(null);
    setError(null);

    try {
      const response = await returnBook(
        {
          prestamo_id: parseInt(prestamoId),
          fecha_devuelta: fechaDevuelta,
          damaged,
          damage_notes: damageNotes || undefined,
        },
        auth
      );
      setResult(response);
      setPrestamoId('');
      setFechaDevuelta('');
      setDamaged(false);
      setDamageNotes('');
      loadActiveLoans();
      if (onReturn) onReturn(); // Notify parent to refresh data
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div style={styles.container}>
      <h3 style={styles.title}>Devolución de Libro</h3>

      <form onSubmit={handleSubmit} style={styles.form}>
        <select
          value={prestamoId}
          onChange={(e) => setPrestamoId(e.target.value)}
          required
          style={styles.select}
        >
          <option value="">Seleccionar Préstamo Activo ({activeLoans.length})</option>
          {activeLoans.map((p) => (
            <option key={p.prestamo_id} value={p.prestamo_id}>
              #{p.prestamo_id} - {p.libro_titulo} ({p.socio_nombre})
            </option>
          ))}
        </select>

        <input
          type="date"
          value={fechaDevuelta}
          onChange={(e) => setFechaDevuelta(e.target.value)}
          required
          style={styles.input}
          placeholder="Fecha de devolución"
        />

        <label style={styles.checkboxLabel}>
          <input
            type="checkbox"
            checked={damaged}
            onChange={(e) => setDamaged(e.target.checked)}
          />
          <span style={styles.checkboxText}>Libro dañado</span>
        </label>

        {damaged && (
          <input
            type="text"
            value={damageNotes}
            onChange={(e) => setDamageNotes(e.target.value)}
            style={styles.input}
            placeholder="Notas sobre el daño"
          />
        )}

        <button type="submit" style={styles.button}>Registrar Devolución</button>
      </form>

      <ResultPanel result={result} error={error} />
    </div>
  );
}

const styles = {
  container: { marginBottom: '2rem' },
  title: { fontSize: '1.25rem', marginBottom: '1rem', color: '#1f2937' },
  form: { display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1rem', alignItems: 'center' },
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
    flex: '1 1 250px',
  },
  button: {
    padding: '0.5rem 1rem',
    background: '#ea580c',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '0.9rem',
  },
  checkboxLabel: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    padding: '0.5rem',
  },
  checkboxText: {
    fontSize: '0.9rem',
    fontWeight: '500',
  },
};
