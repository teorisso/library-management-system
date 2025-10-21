import { useState, useEffect } from 'react';
import { getFines } from '../utils/api';

export default function Fines({ auth, refreshTrigger }) {
  const [fines, setFines] = useState([]);

  useEffect(() => {
    if (auth) {
      loadFines();
    }
  }, [auth, refreshTrigger]);

  const loadFines = async () => {
    try {
      const data = await getFines(auth);
      setFines(data);
    } catch (err) {
      console.error('Error loading fines:', err);
    }
  };

  return (
    <div style={styles.container}>
      <h3 style={styles.title}>Multas ({fines.length})</h3>

      <div style={styles.tableWrapper}>
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={styles.th}>ID</th>
              <th style={styles.th}>Socio</th>
              <th style={styles.th}>N° Socio</th>
              <th style={styles.th}>Libro</th>
              <th style={styles.th}>Monto</th>
              <th style={styles.th}>Motivo</th>
              <th style={styles.th}>Fecha</th>
            </tr>
          </thead>
          <tbody>
            {fines.length === 0 ? (
              <tr>
                <td colSpan="7" style={styles.empty}>
                  No hay multas registradas
                </td>
              </tr>
            ) : (
              fines.map((fine) => (
                <tr key={fine.multa_id}>
                  <td style={styles.td}>{fine.multa_id}</td>
                  <td style={styles.td}>{fine.socio_nombre}</td>
                  <td style={styles.td}>{fine.numero_socio}</td>
                  <td style={styles.td}>{fine.libro_titulo}</td>
                  <td style={styles.td}>
                    <span style={styles.monto}>${fine.monto.toFixed(2)}</span>
                  </td>
                  <td style={styles.td}>{fine.motivo}</td>
                  <td style={styles.td}>{fine.fecha}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const styles = {
  container: { marginBottom: '2rem' },
  title: { fontSize: '1.25rem', marginBottom: '1rem', color: '#1f2937' },
  tableWrapper: { overflowX: 'auto' },
  table: { width: '100%', borderCollapse: 'collapse', background: 'white' },
  th: {
    padding: '0.75rem',
    textAlign: 'left',
    background: '#f3f4f6',
    borderBottom: '2px solid #e5e7eb',
    fontWeight: '600',
    fontSize: '0.875rem',
  },
  td: { padding: '0.75rem', borderBottom: '1px solid #e5e7eb', fontSize: '0.875rem' },
  empty: {
    padding: '2rem',
    textAlign: 'center',
    color: '#6b7280',
    fontStyle: 'italic',
  },
  monto: {
    padding: '0.25rem 0.5rem',
    background: '#fee2e2',
    color: '#991b1b',
    borderRadius: '4px',
    fontWeight: '600',
  },
};
