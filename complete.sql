-- Export completo del database CRM
-- Generato il 2025-06-16

-- ========================================
-- STRUTTURA TABELLE
-- ========================================

-- Tabella users
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabella daily_activities
CREATE TABLE IF NOT EXISTS daily_activities (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id),
    data_attivita DATE NOT NULL,
    numero_chiamate_effettuate INTEGER DEFAULT 0,
    numero_risposte_ottenute INTEGER DEFAULT 0,
    numero_lead_contattati INTEGER DEFAULT 0,
    appuntamenti_fissati_oggi INTEGER DEFAULT 0,
    appuntamenti_previsti_per_oggi INTEGER DEFAULT 0,
    appuntamenti_completati_oggi INTEGER DEFAULT 0,
    appuntamenti_riprogrammati_oggi INTEGER DEFAULT 0,
    demo_fissate_oggi INTEGER DEFAULT 0,
    demo_previste_per_oggi INTEGER DEFAULT 0,
    demo_completate_oggi INTEGER DEFAULT 0,
    demo_riprogrammate_oggi INTEGER DEFAULT 0,
    chiusure_effettuate_oggi INTEGER DEFAULT 0,
    valore_totale_chiusure_oggi DECIMAL(10,2) DEFAULT 0.00,
    minuti_totali_in_chiamata_oggi INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabella daily_goals
CREATE TABLE IF NOT EXISTS daily_goals (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id),
    chiamate_giornaliere INTEGER DEFAULT 50,
    appuntamenti_giornalieri INTEGER DEFAULT 5,
    demo_giornaliere INTEGER DEFAULT 2,
    chiusure_giornaliere INTEGER DEFAULT 1,
    revenue_giornaliera DECIMAL(10,2) DEFAULT 1000.00,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabella conversion_rates
CREATE TABLE IF NOT EXISTS conversion_rates (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id),
    tasso_risposta_chiamate_perc DECIMAL(5,2) DEFAULT 30.00,
    tasso_conversione_lead_appuntamento_perc DECIMAL(5,2) DEFAULT 20.00,
    tasso_presentazione_appuntamenti_perc DECIMAL(5,2) DEFAULT 80.00,
    tasso_presentazione_demo_perc DECIMAL(5,2) DEFAULT 70.00,
    tasso_conversione_chiamata_appuntamento_perc DECIMAL(5,2) DEFAULT 15.00,
    tasso_conversione_appuntamento_demo_perc DECIMAL(5,2) DEFAULT 60.00,
    tasso_chiusura_demo_perc DECIMAL(5,2) DEFAULT 40.00,
    valore_medio_chiusura DECIMAL(10,2) DEFAULT 1500.00,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabella leads
CREATE TABLE IF NOT EXISTS leads (
    id SERIAL PRIMARY KEY,
    name VARCHAR(500) NOT NULL,
    phone VARCHAR(50),
    email VARCHAR(255),
    website VARCHAR(500),
    address TEXT,
    instagram VARCHAR(255),
    facebook VARCHAR(255),
    category TEXT,
    review VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabella lead_notes
CREATE TABLE IF NOT EXISTS lead_notes (
    id SERIAL PRIMARY KEY,
    lead_id INTEGER NOT NULL REFERENCES leads(id),
    type VARCHAR(20) NOT NULL CHECK (type IN ('note', 'call', 'opportunity')),
    content TEXT NOT NULL,
    call_answered BOOLEAN,
    appointment_booked BOOLEAN,
    opportunity_status VARCHAR(50),
    scheduled_date TIMESTAMP,
    completed_date TIMESTAMP,
    priority VARCHAR(10) DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabella daily_activity_logs
CREATE TABLE IF NOT EXISTS daily_activity_logs (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id),
    lead_id INTEGER NOT NULL REFERENCES leads(id),
    working_date DATE NOT NULL,
    lead_name VARCHAR(500) NOT NULL,
    action_type VARCHAR(50) NOT NULL,
    action_description TEXT NOT NULL,
    previous_status VARCHAR(50),
    new_status VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ========================================
-- INDICI
-- ========================================

CREATE INDEX IF NOT EXISTS idx_daily_activities_user_date ON daily_activities(user_id, data_attivita);
CREATE INDEX IF NOT EXISTS idx_lead_notes_lead_id ON lead_notes(lead_id);
CREATE INDEX IF NOT EXISTS idx_daily_activity_logs_user_date ON daily_activity_logs(user_id, working_date);
CREATE INDEX IF NOT EXISTS idx_leads_name ON leads(name);
CREATE INDEX IF NOT EXISTS idx_leads_phone ON leads(phone);

-- ========================================
-- DATI
-- ========================================

-- Insert users
INSERT INTO users (id, username, password, created_at) VALUES
(1, 'admin', 'password', '2025-06-16 08:50:54.514895');

-- Insert daily_activities  
INSERT INTO daily_activities (id, user_id, data_attivita, numero_chiamate_effettuate, numero_risposte_ottenute, numero_lead_contattati, appuntamenti_fissati_oggi, appuntamenti_previsti_per_oggi, appuntamenti_completati_oggi, appuntamenti_riprogrammati_oggi, demo_fissate_oggi, demo_previste_per_oggi, demo_completate_oggi, demo_riprogrammate_oggi, chiusure_effettuate_oggi, valore_totale_chiusure_oggi, minuti_totali_in_chiamata_oggi, created_at) VALUES
(1, 1, '2025-05-29', 28, 19, 27, 5, 1, 0, 0, 0, 1, 0, 0, 0, 0.00, 0, '2025-06-16 08:50:54.62068'),
(2, 1, '2025-05-26', 31, 17, 36, 4, 0, 0, 0, 0, 0, 0, 0, 0, 0.00, 0, '2025-06-16 08:50:54.667598'),
(3, 1, '2025-05-27', 42, 25, 36, 2, 3, 0, 1, 0, 0, 0, 0, 0, 0.00, 0, '2025-06-16 08:50:54.71093'),
(4, 1, '2025-05-28', 43, 28, 36, 1, 3, 3, 0, 2, 0, 0, 0, 0, 0.00, 0, '2025-06-16 08:50:54.753702'),
(5, 1, '2025-05-30', 25, 14, 23, 3, 4, 2, 0, 1, 1, 0, 1, 0, 0.00, 0, '2025-06-16 08:50:54.796601'),
(6, 1, '2025-06-02', 10, 7, 7, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0.00, 0, '2025-06-16 08:50:54.839583'),
(7, 1, '2025-06-04', 26, 10, 22, 2, 4, 1, 1, 0, 1, 0, 0, 0, 0.00, 70, '2025-06-16 08:50:54.882586'),
(8, 1, '2025-06-03', 33, 18, 25, 5, 6, 2, 3, 3, 1, 1, 0, 0, 0.00, 0, '2025-06-16 08:50:54.925964'),
(9, 1, '2025-05-31', 1, 1, 1, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0.00, 0, '2025-06-16 08:50:54.969225'),
(10, 1, '2025-06-05', 2, 1, 2, 0, 2, 1, 0, 0, 1, 1, 0, 0, 0.00, 0, '2025-06-16 08:50:55.01209'),
(11, 1, '2025-06-09', 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0.00, 0, '2025-06-16 08:56:38.074835'),
(12, 1, '2025-06-10', 33, 24, 31, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0.00, 72, '2025-06-16 08:57:12.659368'),
(13, 1, '2025-06-11', 47, 35, 43, 3, 2, 1, 0, 1, 0, 0, 0, 0, 0.00, 0, '2025-06-16 08:58:13.060096'),
(14, 1, '2025-06-12', 10, 5, 6, 1, 3, 1, 1, 1, 0, 0, 0, 0, 0.00, 0, '2025-06-16 08:58:49.244787'),
(15, 1, '2025-06-13', 10, 5, 6, 0, 1, 1, 0, 2, 2, 1, 0, 0, 0.00, 130, '2025-06-16 08:59:34.635836'),
(16, 1, '2025-06-14', 1, 1, 1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0.00, 0, '2025-06-16 08:59:48.630049'),
(17, 1, '2025-06-16', 1, 1, 1, 0, 0, 0, 0, 0, 2, 0, 1, 0, 0.00, 0, '2025-06-16 09:00:45.704266'),
(18, 1, '2025-06-17', 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0.00, 0, '2025-06-16 09:08:22.44064');

-- Insert daily_goals
INSERT INTO daily_goals (id, user_id, chiamate_giornaliere, appuntamenti_giornalieri, demo_giornaliere, chiusure_giornaliere, revenue_giornaliera, created_at, updated_at) VALUES
(1, 1, 100, 6, 2, 1, 1000.00, '2025-06-16 08:50:55.05598', '2025-06-16 08:50:55.05598');

-- Insert conversion_rates
INSERT INTO conversion_rates (id, user_id, tasso_risposta_chiamate_perc, tasso_conversione_lead_appuntamento_perc, tasso_presentazione_appuntamenti_perc, tasso_presentazione_demo_perc, tasso_conversione_chiamata_appuntamento_perc, tasso_conversione_appuntamento_demo_perc, tasso_chiusura_demo_perc, valore_medio_chiusura, created_at) VALUES
(1, 1, 25.00, 20.00, 80.00, 90.00, 20.00, 50.00, 60.00, 3333.33, '2025-06-16 08:50:54.562333');

-- Insert leads
INSERT INTO leads (id, name, phone, email, website, address, instagram, facebook, category, review, created_at) VALUES
(1, 'Agorà ristorante pizzeria', '393 951 0218', NULL, 'http://agora-restaurant.com', 'Via Mario Giurba, 29,98123 Messina ME', '@agora_messina', 'Agorà Ristorante', 'Ristorante;Ristorante italiano;Pizzeria', '347', '2025-06-16 14:25:27.654639'),
(2, 'Trattoria del Mare', '335 123 4567', 'info@trattoriadelmare.it', 'www.trattoriadelmare.it', 'Via del Porto, 15, 90133 Palermo PA', '@trattoria_mare', 'Trattoria del Mare', 'Ristorante;Trattoria;Pesce', '298', '2025-06-16 14:25:27.654639'),
(3, 'Pizzeria Da Nino', '347 888 9999', 'nino@pizzerianino.com', NULL, 'Corso Umberto, 45, 95124 Catania CT', NULL, 'Pizzeria Da Nino', 'Pizzeria;Ristorante', '412', '2025-06-16 14:25:27.654639'),
(4, 'Bar Centrale', '392 555 7777', 'info@barcentrale.it', 'www.barcentrale.it', 'Piazza Centrale, 1, 96100 Siracusa SR', '@bar_centrale', NULL, 'Bar;Caffetteria', '289', '2025-06-16 14:25:27.654639'),
(29, 'Agorà ristorante pizzeria', '393 951 0218', NULL, NULL, 'Via Mario Giurba, 29,98123 Messina ME', NULL, NULL, 'Ristorante;Ristorante italiano;Pizzeria', '347', '2025-06-16 14:44:05.712611'),
(30, 'Secondo Tempo City Drink & Food', '393 330 7140', 'info@secondotempo.eu', 'https://secondotempo.eu/', 'Via T. Cannizzaro, 120,98122 Messina ME', 'https://www.instagram.com/secondo.tempo', 'https://www.facebook.com/secondotempome', 'Ristorante;Ristorante italiano;Pub;Ristorante siciliano', '118', '2025-06-16 14:44:05.712611'),
(31, 'Ristorante Secondo Tempo Drink & Food', '393 330 7140', 'info@secondotempo.eu', 'https://secondotempo.eu/', 'V. Consolare Pompea, 249,98168 Messina ME', 'https://www.instagram.com/secondo.tempo', 'https://www.facebook.com/secondotempome', 'Ristorante', '113', '2025-06-16 14:44:05.712611'),
(32, 'Ristorante Mashalai', '393 330 6374', NULL, NULL, 'Via dei Verdi, 19,98122 Messina ME', NULL, NULL, 'Ristorante;Ristorante italiano;Ristorante di pesce', '72', '2025-06-16 14:44:05.712611'),
(33, 'Aalto Banqueting di Banqueting & Catering', '393 108 5101', NULL, NULL, 'Via Catania, 467,98124 Messina ME', NULL, NULL, 'Organizzatore di eventi;Sala eventi;Servizio di catering;Consulente;Ristorante di cibo salutare;Ristorante di cucina mediterranea;Wedding planner;Location per matrimoni', '4', '2025-06-16 14:44:05.712611'),
(34, 'Ristorante Sapore Divino', '393 090 0909', NULL, 'http://www.saporedivino.org/', 'Via Circuito,98164 Torre Faro ME', 'https://www.instagram.com/sapore_divino_ristorante', 'https://www.facebook.com/saporedivinoMe', 'Ristorante;Sala eventi;Organizzatore di eventi', '467', '2025-06-16 14:44:05.712611');

-- Insert lead_notes
INSERT INTO lead_notes (id, lead_id, type, content, call_answered, appointment_booked, opportunity_status, scheduled_date, completed_date, priority, created_at, updated_at) VALUES
(1, 1, 'note', 'Prima nota di contatto per questo lead', NULL, NULL, NULL, NULL, NULL, 'medium', '2025-06-16 14:25:57.673389', '2025-06-16 14:48:59.468309'),
(2, 1, 'call', 'Chiamata effettuata - cliente interessato', true, true, NULL, NULL, NULL, 'medium', '2025-06-16 14:26:05.102802', '2025-06-16 14:48:59.468309'),
(3, 1, 'note', 'rgreg', NULL, NULL, NULL, NULL, NULL, 'medium', '2025-06-16 14:29:23.290775', '2025-06-16 14:48:59.468309'),
(4, 1, 'note', 'jj', NULL, NULL, NULL, NULL, NULL, 'medium', '2025-06-16 14:43:06.679301', '2025-06-16 14:48:59.468309'),
(5, 34, 'note', 'dd', NULL, NULL, NULL, NULL, NULL, 'medium', '2025-06-16 14:44:34.464063', '2025-06-16 14:48:59.468309'),
(6, 34, 'call', 'ddd', true, false, NULL, NULL, NULL, 'medium', '2025-06-16 14:44:47.254183', '2025-06-16 14:48:59.468309'),
(7, 1, 'opportunity', '333', NULL, NULL, 'demo_programmata', '2025-06-10 20:02:00', NULL, 'high', '2025-06-16 15:02:22.225368', '2025-06-16 15:02:22.225368'),
(8, 1, 'opportunity', 'h', NULL, NULL, 'demo_programmata', '2025-06-16 20:29:00', NULL, 'medium', '2025-06-16 15:29:48.971467', '2025-06-16 15:29:48.971467'),
(9, 1, 'note', 'gsrsger', NULL, NULL, NULL, NULL, NULL, 'medium', '2025-06-16 15:30:29.517024', '2025-06-16 15:30:29.517024'),
(10, 32, 'call', 'egger', true, true, NULL, NULL, NULL, 'medium', '2025-06-16 15:44:38.90804', '2025-06-16 15:44:38.90804'),
(11, 32, 'opportunity', 'f', NULL, NULL, 'discovery_programmata', '2025-06-16 17:45:00', NULL, 'medium', '2025-06-16 15:45:13.48392', '2025-06-16 15:45:13.48392'),
(12, 2, 'call', 'nnn', false, false, NULL, NULL, NULL, 'medium', '2025-06-16 15:47:28.864922', '2025-06-16 15:47:28.864922'),
(13, 2, 'call', 'nn', false, false, NULL, NULL, NULL, 'medium', '2025-06-16 15:47:33.389912', '2025-06-16 15:47:33.389912'),
(14, 1, 'call', 'c', true, false, NULL, NULL, NULL, 'medium', '2025-06-16 15:56:23.646432', '2025-06-16 15:56:23.646432'),
(15, 1, 'call', 'prova chiamata 1', true, false, NULL, NULL, NULL, 'medium', '2025-06-16 16:01:28.673135', '2025-06-16 16:01:28.673135'),
(16, 1, 'call', 'x', true, false, NULL, NULL, NULL, 'medium', '2025-06-16 16:07:57.133128', '2025-06-16 16:07:57.133128'),
(17, 1, 'call', 'A', false, false, NULL, NULL, NULL, 'medium', '2025-06-16 16:08:02.868054', '2025-06-16 16:08:02.868054');

-- Insert daily_activity_logs
INSERT INTO daily_activity_logs (id, user_id, lead_id, working_date, lead_name, action_type, action_description, previous_status, new_status, created_at) VALUES
(1, 1, 32, '2025-06-16', 'Ristorante Mashalai', 'call_answered_appointment', 'Chiamata risposta - Appuntamento fissato', NULL, NULL, '2025-06-16 15:44:39.013475'),
(2, 1, 32, '2025-06-16', 'Ristorante Mashalai', 'opportunity_created', 'Nuova opportunità: discovery_programmata', NULL, 'discovery_programmata', '2025-06-16 15:45:13.577686'),
(3, 1, 2, '2025-06-16', 'Trattoria del Mare', 'call_no_answer', 'Chiamata non risposta', NULL, NULL, '2025-06-16 15:47:28.965762'),
(4, 1, 2, '2025-06-16', 'Trattoria del Mare', 'call_no_answer', 'Chiamata non risposta', NULL, NULL, '2025-06-16 15:47:33.480791'),
(5, 1, 1, '2025-06-16', 'Agorà ristorante pizzeria', 'opportunity_updated', 'Stato cambiato: demo_programmata → Demo Programmata', 'demo_programmata', 'demo_scheduled', '2025-06-16 15:50:32.367731'),
(6, 1, 1, '2025-06-16', 'Agorà ristorante pizzeria', 'opportunity_updated', 'Stato cambiato: Demo Programmata → demo_programmata', 'demo_scheduled', 'demo_programmata', '2025-06-16 15:51:58.616633'),
(7, 1, 1, '2025-06-16', 'Agorà ristorante pizzeria', 'call_answered', 'Chiamata risposta - Nessun appuntamento', NULL, NULL, '2025-06-16 15:56:23.786738'),
(8, 1, 1, '2025-06-16', 'Agorà ristorante pizzeria', 'call_answered', 'Chiamata risposta - Nessun appuntamento', NULL, NULL, '2025-06-16 16:01:28.786804'),
(9, 1, 1, '2025-06-17', 'Agorà ristorante pizzeria', 'call_answered', 'Chiamata risposta - Nessun appuntamento', NULL, NULL, '2025-06-16 16:07:57.236214'),
(10, 1, 1, '2025-06-17', 'Agorà ristorante pizzeria', 'call_no_answer', 'Chiamata non risposta', NULL, NULL, '2025-06-16 16:08:02.971167');

-- ========================================
-- RESET SEQUENCES
-- ========================================

SELECT setval('users_id_seq', (SELECT MAX(id) FROM users));
SELECT setval('daily_activities_id_seq', (SELECT MAX(id) FROM daily_activities));
SELECT setval('daily_goals_id_seq', (SELECT MAX(id) FROM daily_goals));
SELECT setval('conversion_rates_id_seq', (SELECT MAX(id) FROM conversion_rates));
SELECT setval('leads_id_seq', (SELECT MAX(id) FROM leads));
SELECT setval('lead_notes_id_seq', (SELECT MAX(id) FROM lead_notes));
SELECT setval('daily_activity_logs_id_seq', (SELECT MAX(id) FROM daily_activity_logs));

-- ========================================
-- FINE EXPORT
-- ========================================
