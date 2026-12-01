require('dotenv').config();
const mysql = require('mysql2/promise');

const dbConfig = {
  host: process.env.DBHOST,
  user: process.env.DBUSER,
  password: process.env.DBPASSWD,
  database: process.env.DATABASE,
  port: process.env.DBPORT || 3306,
  connectionLimit: 5,
  waitForConnections: true,
};

const connPool = mysql.createPool(dbConfig);

module.exports = connPool;