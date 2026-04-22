const bcrypt = require('bcryptjs');
const { Pool } = require('pg');

const pool = new Pool({
  host: 'localhost',
  port: 5432,
  database: 'taskflow_db',
  user: 'postgres',
  password: 'kaushal123'
});

bcrypt.hash('Admin@123', 12).then(hash => {
  return pool.query('UPDATE users SET password = $1 WHERE email = $2', [hash, 'admin@taskflow.com']);
}).then(() => {
  console.log('✅ Admin password updated! You can now login with Admin@123');
  pool.end();
}).catch(console.error);