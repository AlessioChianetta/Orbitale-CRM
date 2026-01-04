
const { Pool } = require('@neondatabase/serverless');
require('dotenv').config();

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  console.error('DATABASE_URL non trovata nelle variabili d\'ambiente');
  process.exit(1);
}

const pool = new Pool({ connectionString: databaseUrl });

async function checkTables() {
  try {
    console.log('Controllo tabelle esistenti...');
    
    const client = await pool.connect();
    
    // Lista tutte le tabelle nel database
    const result = await client.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      ORDER BY table_name;
    `);
    
    console.log('Tabelle trovate:');
    result.rows.forEach(row => {
      console.log(`- ${row.table_name}`);
    });
    
    if (result.rows.length === 0) {
      console.log('Nessuna tabella trovata nel database.');
    }
    
    client.release();
  } catch (error) {
    console.error('Errore:', error.message);
  } finally {
    await pool.end();
  }
}

checkTables();
