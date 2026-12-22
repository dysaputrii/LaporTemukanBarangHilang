const { Pool } = require('pg');

const pool = new Pool({
    user: 'postgres',
    host: 'localhost',
    database: 'db_lapor_barang',
    password: 'rotigembul',
    port: 5432
});

module.exports = pool;