import React, { useState, useEffect } from 'react';
import axios from 'axios';

function App() {
  const [backendStatus, setBackendStatus] = useState('Checking...');
  const [transactions, setTransactions] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    type: 'income',
    amount: '',
    category: '',
    description: ''
  });

  // Load transactions and test backend
  useEffect(() => {
    testBackendConnection();
  }, []);

  const testBackendConnection = async () => {
    try {
      const response = await axios.get('http://localhost:5000/');
      setBackendStatus('Connected ✅ - ' + response.data.message);
      loadTransactions();
    } catch (error) {
      setBackendStatus('Failed ❌ - ' + error.message);
    }
  };

  const loadTransactions = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/transactions');
      setTransactions(response.data || []); // ✅ Ensure it's always an array
    } catch (error) {
      console.log('Error loading transactions:', error);
      setTransactions([]); // ✅ Set empty array on error
    }
  };

  const addTransaction = async () => {
    if (!formData.amount || !formData.category) {
      alert('Please fill in amount and category');
      return;
    }

    try {
      const response = await axios.post('http://localhost:5000/api/transactions', formData);
      setTransactions([response.data, ...transactions]);
      setFormData({ type: 'income', amount: '', category: '', description: '' });
      setShowForm(false);
    } catch (error) {
      console.error('Error adding transaction:', error);
      alert('Error adding transaction');
    }
  };

  const deleteTransaction = async (id) => {
    try {
      await axios.delete(`http://localhost:5000/api/transactions/${id}`);
      setTransactions(transactions.filter(t => t.id !== id));
    } catch (error) {
      console.error('Error deleting transaction:', error);
    }
  };

  // Calculate totals - with null safety ✅
  const totalIncome = (transactions || [])
    .filter(t => t && t.type === 'income')
    .reduce((sum, t) => sum + (t.amount || 0), 0);
  
  const totalExpenses = (transactions || [])
    .filter(t => t && t.type === 'expense')
    .reduce((sum, t) => sum + (t.amount || 0), 0);
  
  const balance = totalIncome - totalExpenses;

  return (
    <div style={{ padding: '20px', fontFamily: 'Arial', maxWidth: '1000px', margin: '0 auto' }}>
      <h1>🎯 FinTrack - Personal Finance Tracker</h1>
      
      {/* Backend Status */}
      <div style={{ 
        padding: '15px', 
        background: backendStatus.includes('✅') ? '#d4edda' : '#f8d7da',
        borderRadius: '8px',
        margin: '20px 0',
        border: '1px solid #c3e6cb'
      }}>
        <h3>Backend Status: {backendStatus}</h3>
        <p>Transactions: {transactions?.length || 0} | Balance: ${balance.toFixed(2)}</p>
      </div>

      {/* Financial Summary */}
      <div style={{ display: 'flex', gap: '15px', flexWrap: 'wrap', marginBottom: '30px' }}>
        <div style={{ padding: '20px', background: '#e9ecef', borderRadius: '8px', minWidth: '150px', flex: 1 }}>
          <h3>💰 Balance</h3>
          <p style={{ fontSize: '24px', fontWeight: 'bold', color: balance >= 0 ? '#28a745' : '#dc3545' }}>
            ${balance.toFixed(2)}
          </p>
        </div>
        
        <div style={{ padding: '20px', background: '#d4edda', borderRadius: '8px', minWidth: '150px', flex: 1 }}>
          <h3>📈 Income</h3>
          <p style={{ fontSize: '24px', fontWeight: 'bold' }}>${totalIncome.toFixed(2)}</p>
        </div>
        
        <div style={{ padding: '20px', background: '#f8d7da', borderRadius: '8px', minWidth: '150px', flex: 1 }}>
          <h3>📉 Expenses</h3>
          <p style={{ fontSize: '24px', fontWeight: 'bold' }}>${totalExpenses.toFixed(2)}</p>
        </div>
      </div>

      {/* Quick Actions */}
      <div style={{ marginBottom: '30px' }}>
        <h3>Quick Actions:</h3>
        <button 
          style={{ padding: '10px 15px', margin: '5px', background: '#28a745', color: 'white', border: 'none', borderRadius: '5px', fontSize: '16px' }}
          onClick={() => setShowForm(true)}
        >
          ➕ Add Transaction
        </button>
        <button 
          style={{ padding: '10px 15px', margin: '5px', background: '#17a2b8', color: 'white', border: 'none', borderRadius: '5px', fontSize: '16px' }}
          onClick={loadTransactions}
        >
          🔄 Refresh
        </button>
      </div>

      {/* Add Transaction Form */}
      {showForm && (
        <div style={{ padding: '20px', background: '#f8f9fa', borderRadius: '8px', marginBottom: '20px', border: '2px solid #007bff' }}>
          <h3>Add New Transaction</h3>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
            <select 
              value={formData.type} 
              onChange={(e) => setFormData({...formData, type: e.target.value})}
              style={{ padding: '10px', borderRadius: '4px', border: '1px solid #ddd', minWidth: '120px' }}
            >
              <option value="income">💰 Income</option>
              <option value="expense">💸 Expense</option>
            </select>
            
            <input 
              type="number" 
              placeholder="Amount" 
              value={formData.amount}
              onChange={(e) => setFormData({...formData, amount: e.target.value})}
              style={{ padding: '10px', borderRadius: '4px', border: '1px solid #ddd', minWidth: '120px' }}
            />
            
            <input 
              type="text" 
              placeholder="Category" 
              value={formData.category}
              onChange={(e) => setFormData({...formData, category: e.target.value})}
              style={{ padding: '10px', borderRadius: '4px', border: '1px solid #ddd', minWidth: '120px' }}
            />
            
            <input 
              type="text" 
              placeholder="Description (optional)" 
              value={formData.description}
              onChange={(e) => setFormData({...formData, description: e.target.value})}
              style={{ padding: '10px', borderRadius: '4px', border: '1px solid #ddd', minWidth: '150px' }}
            />
            
            <button 
              onClick={addTransaction}
              style={{ padding: '10px 15px', background: '#28a745', color: 'white', border: 'none', borderRadius: '4px', fontWeight: 'bold' }}
            >
              💾 Save
            </button>
            
            <button 
              onClick={() => setShowForm(false)}
              style={{ padding: '10px 15px', background: '#6c757d', color: 'white', border: 'none', borderRadius: '4px' }}
            >
              ❌ Cancel
            </button>
          </div>
        </div>
      )}

      {/* Transactions List - WITH NULL SAFETY ✅ */}
      <div>
        <h3>Recent Transactions ({transactions?.length || 0})</h3>
        {!transactions || transactions.length === 0 ? (
          <div style={{ padding: '40px', textAlign: 'center', background: '#f8f9fa', borderRadius: '8px' }}>
            <p style={{ fontSize: '18px', color: '#6c757d' }}>No transactions yet.</p>
            <p>Click "Add Transaction" to get started!</p>
          </div>
        ) : (
          <div style={{ border: '1px solid #ddd', borderRadius: '8px', overflow: 'hidden' }}>
            {transactions
              .filter(transaction => transaction && transaction.amount != null) // ✅ Filter out null transactions
              .map((transaction) => (
                <div key={transaction.id} style={{ 
                  padding: '15px', 
                  borderBottom: '1px solid #eee',
                  background: transaction.type === 'income' ? '#f8fff9' : '#fff9f9',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span style={{ 
                        fontSize: '20px',
                        color: transaction.type === 'income' ? '#28a745' : '#dc3545'
                      }}>
                        {transaction.type === 'income' ? '📈' : '📉'}
                      </span>
                      <div>
                        <strong style={{ 
                          fontSize: '18px',
                          color: transaction.type === 'income' ? '#28a745' : '#dc3545'
                        }}>
                          ${(transaction.amount || 0).toFixed(2)} {/* ✅ Safe access */}
                        </strong>
                        <div style={{ fontWeight: 'bold' }}>{transaction.category || 'Uncategorized'}</div>
                        {transaction.description && (
                          <small style={{ color: '#6c757d' }}>{transaction.description}</small>
                        )}
                      </div>
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <small style={{ color: '#6c757d', display: 'block' }}>
                      {transaction.createdAt ? new Date(transaction.createdAt).toLocaleDateString() : 'Unknown date'}
                    </small>
                    <button 
                      onClick={() => deleteTransaction(transaction.id)}
                      style={{ 
                        padding: '5px 10px', 
                        background: '#dc3545', 
                        color: 'white', 
                        border: 'none', 
                        borderRadius: '3px',
                        fontSize: '12px',
                        marginTop: '5px'
                      }}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))
            }
          </div>
        )}
      </div>

      {/* Demo Instructions */}
      <div style={{ marginTop: '40px', padding: '20px', background: '#e7f3ff', borderRadius: '8px' }}>
        <h4>🎯 Demo Instructions for Nuclei Interview:</h4>
        <ol>
          <li><strong>Add Income:</strong> Salary - $2000, Category: "Salary"</li>
          <li><strong>Add Expense:</strong> Rent - $800, Category: "Housing"</li>
          <li><strong>Add Expense:</strong> Groceries - $150, Category: "Food"</li>
          <li><strong>Watch:</strong> Balance automatically updates to $1050</li>
          <li><strong>Show:</strong> Data persists after refresh</li>
        </ol>
        <p><strong>Tech Stack Demonstrated:</strong> React, Node.js, Express, SQLite, REST APIs, CRUD operations</p>
      </div>
    </div>
  );
}

export default App;