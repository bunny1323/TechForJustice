import React, { useState } from 'react';
import NavBar from './components/NavBar';
import NewCase from './components/NewCase';
import Decision from './components/Decision';
import CaseLog from './components/CaseLog';
import Landing from './components/Landing';
import Login from './components/Login';
import SeniorDashboard from './components/SeniorDashboard';
import { useAuth } from './context/AuthContext';

function App() {
  const { user, profile, loading } = useAuth();

  const [currentPage, setCurrentPage] = useState('landing');
  const [formData, setFormData] = useState({});
  const [currentResult, setCurrentResult] = useState(null);
  const [sessionCases, setSessionCases] = useState([]);

  // Always show Landing first — auth check happens only when user tries to enter
  if (currentPage === 'landing') {
    return <Landing setCurrentPage={setCurrentPage} />
  }

  // Show loading screen while auth initialises
  if (loading) {
    return (
      <div style={{
        minHeight: '100vh',
        background: '#0D2818',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        <div style={{
          fontFamily: 'Instrument Sans, sans-serif',
          fontSize: '13px',
          color: '#A8C4A0',
          letterSpacing: '0.06em'
        }}>
          LOADING...
        </div>
      </div>
    );
  }

  // Not logged in — show login page
  if (!user) {
    return <Login />;
  }

  // Senior officer — show dedicated dashboard
  if (profile?.role === 'senior_officer') {
    return <SeniorDashboard />;
  }

  return (
    <div className="font-body text-body-md antialiased min-h-screen flex flex-col bg-[#EFEAE2] text-[#1e1b16]">
      <NavBar
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
        currentResult={currentResult}
        profile={profile}
      />
      <div key={currentPage} className="page-enter flex-grow flex flex-col w-full">
        {currentPage === 'newcase' && (
          <NewCase
            formData={formData}
            setFormData={setFormData}
            setCurrentResult={setCurrentResult}
            setSessionCases={setSessionCases}
            setCurrentPage={setCurrentPage}
            profile={profile}
          />
        )}
        {currentPage === 'decision' && (
          <Decision
            key={currentResult?.caseRef}
            currentResult={currentResult}
            setCurrentPage={setCurrentPage}
            setFormData={setFormData}
          />
        )}
        {currentPage === 'caselog' && (
          <CaseLog
            sessionCases={sessionCases}
            setCurrentPage={setCurrentPage}
          />
        )}
      </div>
    </div>
  );
}

export default App;
