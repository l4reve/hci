import { FacePage } from './pages/FacePage';

function App() {
  return (
    <div style={{
      minHeight: '100vh',
      backgroundColor: '#111', // Neuro-inclusive dark theme base
      color: '#EEEEEE',
      fontFamily: 'system-ui, -apple-system, sans-serif',
      display: 'flex',
      flexDirection: 'column',
    }}>
      {/* Optional: You can add a top navigation bar or header here later */}
      <FacePage />
    </div>
  );
}

export default App;