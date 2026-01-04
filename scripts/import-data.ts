import fs from 'fs';
import path from 'path';
import pg from 'pg';
import { fileURLToPath } from 'url';

const { Pool } = pg;
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Database configuration
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

async function importData() {
  const client = await pool.connect();
  
  try {
    console.log('🚀 Avvio importazione dati...\n');
    
    // Percorsi dei file JSON
    const usersFile = path.join(__dirname, '../attached_assets/users_1750063720705.json');
    const conversionRatesFile = path.join(__dirname, '../attached_assets/conversion_rates_1750063720705.json');
    const dailyActivitiesFile = path.join(__dirname, '../attached_assets/daily_activities_1750063720704.json');
    const dailyGoalsFile = path.join(__dirname, '../attached_assets/daily_goals_1750063720704.json');

    // Pulizia tabelle esistenti
    console.log('🧹 Pulizia tabelle esistenti...');
    await client.query('DELETE FROM daily_goals');
    await client.query('DELETE FROM daily_activities');
    await client.query('DELETE FROM conversion_rates');
    await client.query('DELETE FROM users');
    console.log('✅ Tabelle pulite\n');

    // Importazione Users
    console.log('👥 Importazione utenti...');
    const usersData = JSON.parse(fs.readFileSync(usersFile, 'utf8'));
    for (const user of usersData) {
      const { id, created_at, ...userData } = user; // Rimuovi id e created_at
      await client.query(
        'INSERT INTO users (username, password, nome_commerciale) VALUES ($1, $2, $3)',
        [userData.username, userData.password, userData.nome_commerciale]
      );
    }
    console.log(`✅ Importati ${usersData.length} utenti\n`);

    // Importazione Conversion Rates
    console.log('📈 Importazione tassi di conversione...');
    const conversionRatesData = JSON.parse(fs.readFileSync(conversionRatesFile, 'utf8'));
    for (const rate of conversionRatesData) {
      const { id, created_at, ...rateData } = rate; // Rimuovi id e created_at
      await client.query(`
        INSERT INTO conversion_rates (
          user_id, tasso_risposta_chiamate_perc, tasso_conversione_lead_appuntamento_perc,
          tasso_presentazione_appuntamenti_perc, tasso_presentazione_demo_perc,
          tasso_conversione_chiamata_appuntamento_perc, tasso_conversione_appuntamento_demo_perc,
          tasso_chiusura_demo_perc, valore_medio_chiusura, periodo_calcolo
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
      `, [
        rateData.user_id,
        rateData.tasso_risposta_chiamate_perc,
        rateData.tasso_conversione_lead_appuntamento_perc,
        rateData.tasso_presentazione_appuntamenti_perc,
        rateData.tasso_presentazione_demo_perc,
        rateData.tasso_conversione_chiamata_appuntamento_perc,
        rateData.tasso_conversione_appuntamento_demo_perc,
        rateData.tasso_chiusura_demo_perc,
        rateData.valore_medio_chiusura,
        rateData.periodo_calcolo
      ]);
    }
    console.log(`✅ Importati ${conversionRatesData.length} tassi di conversione\n`);

    // Importazione Daily Activities
    console.log('📊 Importazione attività giornaliere...');
    const dailyActivitiesData = JSON.parse(fs.readFileSync(dailyActivitiesFile, 'utf8'));
    for (const activity of dailyActivitiesData) {
      const { id, created_at, ...activityData } = activity; // Rimuovi id e created_at
      await client.query(`
        INSERT INTO daily_activities (
          user_id, data_attivita, nome_commerciale, numero_chiamate_effettuate,
          numero_risposte_ottenute, numero_lead_contattati, appuntamenti_fissati_oggi,
          appuntamenti_previsti_per_oggi, appuntamenti_completati_oggi, appuntamenti_riprogrammati_oggi,
          demo_fissate_oggi, demo_previste_per_oggi, demo_completate_oggi, demo_riprogrammate_oggi,
          chiusure_effettuate_oggi, valore_totale_chiusure_oggi
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16)
      `, [
        activityData.user_id,
        activityData.data_attivita,
        activityData.nome_commerciale,
        activityData.numero_chiamate_effettuate,
        activityData.numero_risposte_ottenute,
        activityData.numero_lead_contattati,
        activityData.appuntamenti_fissati_oggi,
        activityData.appuntamenti_previsti_per_oggi,
        activityData.appuntamenti_completati_oggi,
        activityData.appuntamenti_riprogrammati_oggi,
        activityData.demo_fissate_oggi,
        activityData.demo_previste_per_oggi,
        activityData.demo_completate_oggi,
        activityData.demo_riprogrammate_oggi,
        activityData.chiusure_effettuate_oggi,
        activityData.valore_totale_chiusure_oggi
      ]);
    }
    console.log(`✅ Importate ${dailyActivitiesData.length} attività giornaliere\n`);

    // Importazione Daily Goals
    console.log('🎯 Importazione obiettivi giornalieri...');
    const dailyGoalsData = JSON.parse(fs.readFileSync(dailyGoalsFile, 'utf8'));
    for (const goal of dailyGoalsData) {
      const { id, created_at, updated_at, ...goalData } = goal; // Rimuovi id, created_at, updated_at
      await client.query(`
        INSERT INTO daily_goals (
          user_id, obiettivo_chiamate, obiettivo_appuntamenti, obiettivo_demo,
          obiettivo_chiusure, obiettivo_valore_chiusure, obiettivo_chiamate_mensile,
          obiettivo_appuntamenti_mensile, obiettivo_demo_mensile, obiettivo_chiusure_mensile,
          obiettivo_valore_chiusure_mensile, obiettivo_chiamate_annuale, obiettivo_appuntamenti_annuale,
          obiettivo_demo_annuale, obiettivo_chiusure_annuale, obiettivo_valore_chiusure_annuale
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16)
      `, [
        goalData.user_id,
        goalData.obiettivo_chiamate,
        goalData.obiettivo_appuntamenti,
        goalData.obiettivo_demo,
        goalData.obiettivo_chiusure,
        goalData.obiettivo_valore_chiusure,
        goalData.obiettivo_chiamate_mensile,
        goalData.obiettivo_appuntamenti_mensile,
        goalData.obiettivo_demo_mensile,
        goalData.obiettivo_chiusure_mensile,
        goalData.obiettivo_valore_chiusure_mensile,
        goalData.obiettivo_chiamate_annuale,
        goalData.obiettivo_appuntamenti_annuale,
        goalData.obiettivo_demo_annuale,
        goalData.obiettivo_chiusure_annuale,
        goalData.obiettivo_valore_chiusure_annuale
      ]);
    }
    console.log(`✅ Importati ${dailyGoalsData.length} obiettivi giornalieri\n`);

    // Verifica finale
    console.log('🔍 Verifica importazione...');
    const usersCount = await client.query('SELECT COUNT(*) FROM users');
    const conversionRatesCount = await client.query('SELECT COUNT(*) FROM conversion_rates');
    const dailyActivitiesCount = await client.query('SELECT COUNT(*) FROM daily_activities');
    const dailyGoalsCount = await client.query('SELECT COUNT(*) FROM daily_goals');

    console.log(`📊 Riepilogo importazione:`);
    console.log(`   - Utenti: ${usersCount.rows[0].count}`);
    console.log(`   - Tassi conversione: ${conversionRatesCount.rows[0].count}`);
    console.log(`   - Attività giornaliere: ${dailyActivitiesCount.rows[0].count}`);
    console.log(`   - Obiettivi giornalieri: ${dailyGoalsCount.rows[0].count}`);
    
    const totalRecords = parseInt(usersCount.rows[0].count) + 
                        parseInt(conversionRatesCount.rows[0].count) + 
                        parseInt(dailyActivitiesCount.rows[0].count) + 
                        parseInt(dailyGoalsCount.rows[0].count);
    
    console.log(`\n🎉 Importazione completata con successo! Totale record: ${totalRecords}`);

  } catch (error) {
    console.error('❌ Errore durante l\'importazione:', error);
    process.exit(1);
  } finally {
    client.release();
    await pool.end();
  }
}

// Esegui l'importazione
importData().catch(console.error);