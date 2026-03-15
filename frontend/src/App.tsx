import React from 'react';
import { BrowserRouter, Routes, Route, useNavigate } from 'react-router-dom';
import { Button, Container } from 'react-bootstrap';
import AddCandidateForm from './components/AddCandidateForm/AddCandidateForm';
import 'bootstrap/dist/css/bootstrap.min.css';

function Dashboard() {
  const navigate = useNavigate();
  return (
    <Container style={{ padding: '2rem' }}>
      <h1>Recruiter Dashboard</h1>
      <Button variant="primary" onClick={() => navigate('/candidates/new')}>
        + Add candidate
      </Button>
    </Container>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/candidates/new" element={<AddCandidateForm />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
