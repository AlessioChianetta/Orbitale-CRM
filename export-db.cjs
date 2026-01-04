
const { Pool } = require('@neondatabase/serverless');
const fs = require('fs');
require('dotenv').config();

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  console.error('DATABASE_URL non trovata nelle variabili d\'ambiente');
  process.exit(1);
}

const pool = new Pool({ connectionString: databaseUrl });

async function exportDatabase() {
  try {
    console.log('Avvio esportazione database...');
    
    let sql = '-- Esportazione completa del database SalesTracker Pro\n';
    sql += '-- Generato il: ' + new Date().toISOString() + '\n\n';
    
    // Disabilita i trigger e constraints temporaneamente
    sql += 'SET session_replication_role = replica;\n\n';
    
    // Lista delle tabelle da esportare
    const tables = ['users', 'daily_activities', 'daily_goals', 'conversion_rates'];
    
    for (const tableName of tables) {
      console.log(`Esportando tabella: ${tableName}`);
      
      // Ottieni lo schema della tabella
      const schema = await getTableSchema(tableName);
      sql += `-- Tabella: ${tableName}\n`;
      sql += `DROP TABLE IF EXISTS ${tableName} CASCADE;\n`;
      sql += schema + '\n\n';
      
      // Esporta i dati
      const data = await exportTableData(tableName);
      if (data) {
        sql += data + '\n\n';
      }
    }
    
    // Riabilita i trigger e constraints
    sql += 'SET session_replication_role = DEFAULT;\n';
    
    // Salva il file
    fs.writeFileSync('complete.sql', sql);
    console.log('Database esportato con successo in complete.sql');
    console.log(`Dimensione file: ${(fs.statSync('complete.sql').size / 1024).toFixed(2)} KB`);
    
  } catch (error) {
    console.error('Errore durante l\'esportazione:', error.message);
  } finally {
    await pool.end();
  }
}

async function getTableSchema(tableName) {
  const client = await pool.connect();
  try {
    // Query per ottenere la definizione della tabella
    const result = await client.query(`
      SELECT 
        'CREATE TABLE ' || table_name || ' (' ||
        string_agg(
          column_name || ' ' || 
          CASE 
            WHEN data_type = 'character varying' THEN 'TEXT'
            WHEN data_type = 'integer' THEN 'INTEGER'
            WHEN data_type = 'numeric' THEN 'DECIMAL(' || COALESCE(numeric_precision::text, '10') || ',' || COALESCE(numeric_scale::text, '2') || ')'
            WHEN data_type = 'date' THEN 'DATE'
            WHEN data_type = 'timestamp without time zone' THEN 'TIMESTAMP'
            WHEN data_type = 'boolean' THEN 'BOOLEAN'
            WHEN data_type = 'serial' THEN 'SERIAL'
            ELSE UPPER(data_type)
          END ||
          CASE WHEN is_nullable = 'NO' THEN ' NOT NULL' ELSE '' END ||
          CASE 
            WHEN column_default IS NOT NULL AND column_default NOT LIKE 'nextval%' 
            THEN ' DEFAULT ' || column_default 
            ELSE '' 
          END
          , ', ' ORDER BY ordinal_position
        ) || ');' as create_statement
      FROM information_schema.columns 
      WHERE table_name = $1 AND table_schema = 'public'
      GROUP BY table_name;
    `, [tableName]);
    
    if (result.rows.length === 0) {
      return `-- Schema per ${tableName} non trovato`;
    }
    
    return result.rows[0].create_statement;
  } finally {
    client.release();
  }
}

async function exportTableData(tableName) {
  const client = await pool.connect();
  try {
    const result = await client.query(`SELECT * FROM ${tableName} ORDER BY id`);
    
    if (result.rows.length === 0) {
      return `-- Nessun dato nella tabella ${tableName}`;
    }

    const columns = Object.keys(result.rows[0]);
    let insertStatements = `-- Dati per la tabella ${tableName}\n`;
    
    for (const row of result.rows) {
      const values = columns.map(col => {
        const value = row[col];
        if (value === null) return 'NULL';
        if (typeof value === 'string') return `'${value.replace(/'/g, "''")}'`;
        if (value instanceof Date) return `'${value.toISOString()}'`;
        if (typeof value === 'boolean') return value ? 'TRUE' : 'FALSE';
        return value;
      }).join(', ');
      
      insertStatements += `INSERT INTO ${tableName} (${columns.join(', ')}) VALUES (${values});\n`;
    }
    
    return insertStatements;
  } finally {
    client.release();
  }
}

// Avvia l'esportazione
exportDatabase();
