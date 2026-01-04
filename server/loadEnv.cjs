// File: server/loadEnv.cjs (per Progetto C)

const dotenvOriginal = require('dotenv');

console.log('--- [Progetto C - loadEnv.cjs] Caricamento .env (CommonJS) ---');
const envConfigResult = dotenvOriginal.config();

if (envConfigResult.error) {
  console.error('## [Progetto C - loadEnv.cjs] ERRORE CARICAMENTO .env ##', envConfigResult.error);
} else {
  if (Object.keys(envConfigResult.parsed || {}).length === 0) {
    console.warn('## [Progetto C - loadEnv.cjs] AVVISO: .env VUOTO ##');
  } else {
    console.log('## [Progetto C - loadEnv.cjs] OK: .env caricato ##');
  }
}
// Log di verifica per le variabili chiave
console.log('DATABASE_URL (loadEnv.cjs):', process.env.DATABASE_URL ? 'Presente' : 'NON PRESENTE');
console.log('FINNHUB_API_KEY (loadEnv.cjs):', process.env.FINNHUB_API_KEY ? 'Presente' : 'NON PRESENTE'); // Se usi Finnhub
console.log('SESSION_SECRET (loadEnv.cjs):', process.env.SESSION_SECRET ? 'Presente' : 'NON PRESENTE'); // Se usi sessioni
console.log('-------------------------------------------------------------');