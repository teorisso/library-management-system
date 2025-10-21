import { useState } from 'react';
import LoginBar from './components/LoginBar';
import Members from './components/Members';
import Books from './components/Books';
import Borrow from './components/Borrow';
import Return from './components/Return';
import ActiveLoans from './components/ActiveLoans';
import Fines from './components/Fines';
import { createAuthHeader } from './utils/api';

function App() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [activeTab, setActiveTab] = useState('members');
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const handleLogin = (user, pass) => {
    setUsername(user);
    setPassword(pass);
  };

  const handleReturn = () => {
    // Trigger refresh of active loans and fines
    setRefreshTrigger((prev) => prev + 1);
  };

  const auth = username && password ? createAuthHeader(username, password) : null;

  return (
    <div style={styles.app}>
      <LoginBar onLogin={handleLogin} />

      {!auth ? (
        <div style={styles.notice}>
          <p>Por favor, ingrese sus credenciales para acceder al sistema.</p>
          <p style={styles.hint}>
            Credenciales por defecto: <code>admin</code> / <code>secret</code>
          </p>
        </div>
      ) : (
        <>
          <nav style={styles.nav}>
            <button
              onClick={() => setActiveTab('members')}
              style={activeTab === 'members' ? styles.activeTab : styles.tab}
            >
              Socios
            </button>
            <button
              onClick={() => setActiveTab('books')}
              style={activeTab === 'books' ? styles.activeTab : styles.tab}
            >
              Libros
            </button>
            <button
              onClick={() => setActiveTab('borrow')}
              style={activeTab === 'borrow' ? styles.activeTab : styles.tab}
            >
              Préstamo
            </button>
            <button
              onClick={() => setActiveTab('return')}
              style={activeTab === 'return' ? styles.activeTab : styles.tab}
            >
              Devolución
            </button>
            <button
              onClick={() => setActiveTab('active')}
              style={activeTab === 'active' ? styles.activeTab : styles.tab}
            >
              Préstamos Activos
            </button>
            <button
              onClick={() => setActiveTab('fines')}
              style={activeTab === 'fines' ? styles.activeTab : styles.tab}
            >
              Multas
            </button>
          </nav>

          <div style={styles.content}>
            {activeTab === 'members' && <Members auth={auth} />}
            {activeTab === 'books' && <Books auth={auth} />}
            {activeTab === 'borrow' && <Borrow auth={auth} />}
            {activeTab === 'return' && <Return auth={auth} onReturn={handleReturn} />}
            {activeTab === 'active' && <ActiveLoans auth={auth} refreshTrigger={refreshTrigger} />}
            {activeTab === 'fines' && <Fines auth={auth} refreshTrigger={refreshTrigger} />}
          </div>
        </>
      )}
    </div>
  );
}

const styles = {
  app: {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '2rem',
  },
  notice: {
    background: 'white',
    padding: '2rem',
    borderRadius: '8px',
    textAlign: 'center',
    color: '#6b7280',
  },
  hint: {
    marginTop: '1rem',
    fontSize: '0.875rem',
  },
  nav: {
    display: 'flex',
    gap: '0.5rem',
    marginBottom: '2rem',
    flexWrap: 'wrap',
  },
  tab: {
    padding: '0.75rem 1.5rem',
    background: 'white',
    border: '2px solid #e5e7eb',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '0.9rem',
    fontWeight: '500',
    color: '#6b7280',
    transition: 'all 0.2s',
  },
  activeTab: {
    padding: '0.75rem 1.5rem',
    background: '#2563eb',
    border: '2px solid #2563eb',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '0.9rem',
    fontWeight: '600',
    color: 'white',
    transition: 'all 0.2s',
  },
  content: {
    background: 'white',
    padding: '2rem',
    borderRadius: '8px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
  },
};

export default App;
