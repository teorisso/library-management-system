import { useState, useEffect } from 'react';
import { createMember, getMembers } from '../utils/api';
import ResultPanel from './ResultPanel';

export default function Members({ auth }) {
  const [nombre, setNombre] = useState('');
  const [dni, setDni] = useState('');
  const [numeroSocio, setNumeroSocio] = useState('');
  const [members, setMembers] = useState([]);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (auth) {
      loadMembers();
    }
  }, [auth]);

  const loadMembers = async () => {
    try {
      const data = await getMembers(auth);
      setMembers(data);
    } catch (err) {
      console.error('Error loading members:', err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setResult(null);
    setError(null);

    try {
      const data = { nombre, dni };
      if (numeroSocio) data.numero_socio = numeroSocio;

      const created = await createMember(data, auth);
      setResult(created);
      setNombre('');
      setDni('');
      setNumeroSocio('');
      loadMembers();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div style={styles.container}>
      <h3 style={styles.title}>Alta de Socios</h3>

      <form onSubmit={handleSubmit} style={styles.form}>
        <input
          type="text"
          placeholder="Nombre completo"
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
          required
          style={styles.input}
        />
        <input
          type="text"
          placeholder="DNI (único)"
          value={dni}
          onChange={(e) => setDni(e.target.value)}
          required
          style={styles.input}
        />
        <input
          type="text"
          placeholder="N° Socio (opcional, se auto-genera)"
          value={numeroSocio}
          onChange={(e) => setNumeroSocio(e.target.value)}
          style={styles.input}
        />
        <button type="submit" style={styles.button}>Crear Socio</button>
      </form>

      <ResultPanel result={result} error={error} />

      <h4 style={styles.subtitle}>Lista de Socios ({members.length})</h4>
      <div style={styles.tableWrapper}>
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={styles.th}>ID</th>
              <th style={styles.th}>N° Socio</th>
              <th style={styles.th}>Nombre</th>
              <th style={styles.th}>DNI</th>
            </tr>
          </thead>
          <tbody>
            {members.map((m) => (
              <tr key={m.socio_id}>
                <td style={styles.td}>{m.socio_id}</td>
                <td style={styles.td}>{m.numero_socio}</td>
                <td style={styles.td}>{m.nombre}</td>
                <td style={styles.td}>{m.dni}</td>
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
};
