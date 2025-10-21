import { useState, useEffect } from 'react';
import { getActiveLoans } from '../utils/api';

export default function ActiveLoans({ auth, refreshTrigger }) {
  const [loans, setLoans] = useState([]);

  useEffect(() => {
    if (auth) {
      loadLoans();
    }
  }, [auth, refreshTrigger]);

  const loadLoans = async () => {
    try {
      const data = await getActiveLoans(auth);
      setLoans(data);
    } catch (err) {
      console.error('Error loading active loans:', err);
    }
  };

  return (
    <div style={styles.container}>
      <h3 style={styles.title}>Préstamos Activos ({loans.length})</h3>

      <div style={styles.tableWrapper}>
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={styles.th}>ID</th>
              <th style={styles.th}>Libro</th>
              <th style={styles.th}>Autor</th>
              <th style={styles.th}>Socio</th>
              <th style={styles.th}>N° Socio</th>
              <th style={styles.th}>Fecha Inicio</th>
              <th style={styles.th}>Fecha Devolución</th>
            </tr>
          </thead>
          <tbody>
            {loans.length === 0 ? (
              <tr>
                <td colSpan="7" style={styles.empty}>
                  No hay préstamos activos
                </td>
              </tr>
            ) : (
              loans.map((loan) => (
                <tr key={loan.prestamo_id}>
                  <td style={styles.td}>{loan.prestamo_id}</td>
                  <td style={styles.td}>{loan.libro_titulo}</td>
                  <td style={styles.td}>{loan.libro_autor}</td>
                  <td style={styles.td}>{loan.socio_nombre}</td>
                  <td style={styles.td}>{loan.numero_socio}</td>
                  <td style={styles.td}>{loan.fecha_inicio}</td>
                  <td style={styles.td}>{loan.fecha_devolucion}</td>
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
};
