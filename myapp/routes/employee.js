const express = require('express');
const bodyParser = require('body-parser');
const pool = require('./db');  // Import the PostgreSQL connection from db.js

const app = express();
app.use(bodyParser.json());  // Parse JSON bodies

// 1. Create a new employee (POST)
app.post('/employees', async (req, res) => {
  const { name, email, phoneno, team, status } = req.body;
  try {
    const newEmployee = await pool.query(
      `INSERT INTO Employee (Name, Email, PhoneNo, Team, Status, created_at, updated_at) 
       VALUES ($1, $2, $3, $4, $5, NOW(), NOW()) RETURNING *`,
      [name, email, phoneno, team, status]
    );
    res.json(newEmployee.rows[0]);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// 2. Get all employees (GET)
app.get('/employees', async (req, res) => {
  try {
    const allEmployees = await pool.query('SELECT * FROM Employee WHERE deleted_at IS NULL');
    res.json(allEmployees.rows);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// 3. Get a single employee by ID (GET)
app.get('/employees/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const employee = await pool.query('SELECT * FROM Employee WHERE ID = $1 AND deleted_at IS NULL', [id]);
    if (employee.rows.length === 0) {
      return res.status(404).json({ msg: 'Employee not found' });
    }
    res.json(employee.rows[0]);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// 4. Update an employee (PUT)
app.put('/employees/:id', async (req, res) => {
  const { id } = req.params;
  const { name, email, phoneno, team, status } = req.body;
  try {
    const updateEmployee = await pool.query(
      `UPDATE Employee 
       SET Name = $1, Email = $2, PhoneNo = $3, Team = $4, Status = $5, updated_at = NOW() 
       WHERE ID = $6 AND deleted_at IS NULL RETURNING *`,
      [name, email, phoneno, team, status, id]
    );
    if (updateEmployee.rows.length === 0) {
      return res.status(404).json({ msg: 'Employee not found or already deleted' });
    }
    res.json(updateEmployee.rows[0]);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// 5. Soft delete an employee (DELETE)
app.delete('/employees/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const softDeleteEmployee = await pool.query(
      `UPDATE Employee 
       SET deleted_at = NOW() 
       WHERE ID = $1 AND deleted_at IS NULL RETURNING *`,
      [id]
    );
    if (softDeleteEmployee.rows.length === 0) {
      return res.status(404).json({ msg: 'Employee not found or already deleted' });
    }
    res.json({ msg: 'Employee was soft deleted' });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// Start the Express server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
