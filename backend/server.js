const express = require('express');
const { Sequelize, DataTypes } = require('sequelize');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// SQLite Database
const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: './database.sqlite',
  logging: false
});

// Define Models
const Transaction = sequelize.define('Transaction', {
  type: { type: DataTypes.ENUM('income', 'expense'), allowNull: false },
  amount: { type: DataTypes.FLOAT, allowNull: false },
  category: { type: DataTypes.STRING, allowNull: false },
  description: { type: DataTypes.STRING },
  date: { type: DataTypes.DATE, defaultValue: DataTypes.NOW }
});

const Goal = sequelize.define('Goal', {
  title: { type: DataTypes.STRING, allowNull: false },
  targetAmount: { type: DataTypes.FLOAT, allowNull: false },
  currentAmount: { type: DataTypes.FLOAT, defaultValue: 0 },
  deadline: { type: DataTypes.DATE }
});

// Routes
app.get('/', (req, res) => {
  res.json({ 
    message: 'FinTrack API with SQLite is running!',
    database: 'SQLite',
    status: 'Connected'
  });
});

// GET all transactions
app.get('/api/transactions', async (req, res) => {
  try {
    const transactions = await Transaction.findAll({
      order: [['createdAt', 'DESC']]
    });
    res.json(transactions);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST new transaction
app.post('/api/transactions', async (req, res) => {
  try {
    const { type, amount, category, description } = req.body;
    const transaction = await Transaction.create({
      type,
      amount: parseFloat(amount),
      category,
      description: description || ''
    });
    res.json(transaction);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// DELETE transaction
app.delete('/api/transactions/:id', async (req, res) => {
  try {
    await Transaction.destroy({ where: { id: req.params.id } });
    res.json({ message: 'Transaction deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET dashboard summary
app.get('/api/dashboard', async (req, res) => {
  try {
    const transactions = await Transaction.findAll();
    const totalIncome = transactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);
    const totalExpenses = transactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);
    const balance = totalIncome - totalExpenses;

    res.json({
      balance,
      totalIncome,
      totalExpenses,
      transactionCount: transactions.length
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Initialize database and start server
sequelize.sync()
  .then(() => {
    console.log('✅ SQLite Database Connected & Synced!');
    
    const PORT = 5000;
    app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
      console.log(`📊 API endpoints:`);
      console.log(`   GET  /api/transactions`);
      console.log(`   POST /api/transactions`);
      console.log(`   DEL  /api/transactions/:id`);
      console.log(`   GET  /api/dashboard`);
    });
  })
  .catch(err => {
    console.log('❌ Database Error:', err);
  });