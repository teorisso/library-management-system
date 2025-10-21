import { useState, useEffect } from 'react';

export default function LoginBar({ onLogin }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  // Load from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem('biblioteca_credentials');
    if (saved) {
      const { username: u, password: p } = JSON.parse(saved);
      setUsername(u);
      setPassword(p);
      onLogin(u, p);
    }
  }, []);

  const handleLogin = () => {
    if (username && password) {
      localStorage.setItem('biblioteca_credentials', JSON.stringify({ username, password }));
      onLogin(username, password);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('biblioteca_credentials');
    setUsername('');
    setPassword('');
    onLogin('', '');
  };

  return (
    <div style={styles.container}>
      <h2 style={styles.title}>Sistema de Biblioteca</h2>
      <div style={styles.form}>
        <input
          type="text"
          placeholder="Usuario"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          style={styles.input}
        />
        <input
          type="password"
          placeholder="Contraseña"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          style={styles.input}
        />
        <button onClick={handleLogin} style={styles.button}>
          Ingresar
        </button>
        {username && (
          <button onClick={handleLogout} style={styles.logoutButton}>
            Cerrar Sesión
          </button>
        )}
      </div>
    </div>
  );
}

const styles = {
  container: {
    background: '#2563eb',
    color: 'white',
    padding: '1rem',
    borderRadius: '8px',
    marginBottom: '1.5rem',
  },
  title: {
    fontSize: '1.5rem',
    marginBottom: '1rem',
  },
  form: {
    display: 'flex',
    gap: '0.5rem',
    flexWrap: 'wrap',
  },
  input: {
    padding: '0.5rem',
    border: 'none',
    borderRadius: '4px',
    fontSize: '0.9rem',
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
  logoutButton: {
    padding: '0.5rem 1rem',
    background: '#dc2626',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '0.9rem',
  },
};
