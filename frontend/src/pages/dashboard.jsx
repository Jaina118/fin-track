import React, { useState, useEffect } from 'react';
import axios from 'axios';

const Dashboard = () => {
  const [backendStatus, setBackendStatus] = useState('Checking...');

  useEffect(() => {
    // Test backend connection
    axios.get('http://localhost:5000/')
      .then(response => {
        console.log('✅ Backend connected:', response.data);
        setBackendStatus('Connected ✅');
      })
      .catch(error => {
        console.log('❌ Backend connection failed:', error);
        setBackendStatus('Failed ❌');
      });
  }, []);

  // Calculate totals
const totalIncome = transactions.filter(t => t.type === 'income')
  .reduce((sum, t) => sum + t.amount, 0);
const totalExpenses = transactions.filter(t => t.type === 'expense')
  .reduce((sum, t) => sum + t.amount, 0);
const balance = totalIncome - totalExpenses;
  return (
    <div style={{ padding: '20px' }}>
      <h1>FinTrack Dashboard</h1>
      <div style={{ 
        padding: '10px', 
        background: backendStatus.includes('✅') ? '#d4edda' : '#f8d7da',
        borderRadius: '5px',
        marginBottom: '20px'
      }}>
        <strong>Backend Status:</strong> {backendStatus}
      </div>
      
      <div style={{ display: 'flex', gap: '20px', marginTop: '20px' }}>
        <div style={{ padding: '20px', background: '#f0f0f0', borderRadius: '8px' }}>
          <h3>Balance</h3>
          <p>$0.00</p>
        </div>
        <div style={{ padding: '20px', background: '#f0f0f0', borderRadius: '8px' }}>
          <h3>Income</h3>
          <p>$0.00</p>
        </div>
        <div style={{ padding: '20px', background: '#f0f0f0', borderRadius: '8px' }}>
          <h3>Expenses</h3>
          <p>$0.00</p>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;