export default function ResultPanel({ result, error }) {
  if (!result && !error) return null;

  return (
    <div style={error ? styles.error : styles.success}>
      <strong>{error ? 'Error:' : 'Éxito:'}</strong>
      <pre style={styles.pre}>
        {error || JSON.stringify(result, null, 2)}
      </pre>
    </div>
  );
}

const styles = {
  success: {
    background: '#d1fae5',
    border: '2px solid #10b981',
    borderRadius: '4px',
    padding: '1rem',
    marginTop: '1rem',
  },
  error: {
    background: '#fee2e2',
    border: '2px solid #ef4444',
    borderRadius: '4px',
    padding: '1rem',
    marginTop: '1rem',
  },
  pre: {
    marginTop: '0.5rem',
    whiteSpace: 'pre-wrap',
    fontSize: '0.85rem',
  },
};
