import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import NavigationPage from './pages/NavigationPage';
import ToplineScorecard from './pages/ToplineScorecard';
import SalesPerformance from './pages/SalesPerformance';
import SalesExecution from './pages/SalesExecution';
import VetEducation from './pages/VetEducation';
import MarketPerformance from './pages/MarketPerformance';

function App() {
  return (
    <Router>
      <Routes>
        {/* Navigation page doesn't have the header/layout */}
        <Route path="/" element={<NavigationPage />} />
        
        {/* All dashboard pages share the same Layout (Header) */}
        <Route element={<Layout />}>
          <Route path="/topline" element={<ToplineScorecard />} />
          <Route path="/sales-performance" element={<SalesPerformance />} />
          <Route path="/sales-execution" element={<SalesExecution />} />
          <Route path="/vet-education" element={<VetEducation />} />
          <Route path="/market-performance" element={<MarketPerformance />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
