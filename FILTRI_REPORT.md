# Report Completo Filtri Viste Personalizzate

## Filtri Attualmente Implementati

### 1. FILTRI BASE
- **Stato Opportunità**: Filtra per stato del processo di vendita
  - Discovery programmata
  - Discovery completata  
  - Demo programmata
  - Demo completata non chiusa
  - Chiusura
- **Mai contattati**: Lead senza alcuna interazione
- **Chiamate recenti**: Lead contattati negli ultimi N giorni

### 2. FILTRI ATTIVITÀ CHIAMATE (Nuovi - Implementati)
- **Stato Chiamate**:
  - `Hanno risposto`: Lead che hanno risposto almeno una volta
  - `Non hanno risposto`: Lead chiamati ma mai risposto
  - `Mai chiamati`: Lead senza chiamate registrate

- **Ultima chiamata (giorni fa)**: Lead chiamati X+ giorni fa
- **Frequenza chiamate**: Minimo N chiamate in un periodo specifico
- **Periodo analisi**: 7, 30 o 90 giorni

### 3. FILTRI APPUNTAMENTI (Nuovi - Implementati)
- **Stato Appuntamenti**:
  - `Appuntamenti programmati`
  - `Appuntamenti completati`
  - `Appuntamenti mancati`
  - `Senza appuntamenti`
- **Con appuntamenti**: Checkbox per lead con almeno un appuntamento

## Esempi di Viste Utili per Call Activity

### Vista 1: "Follow-up Necessari"
```json
{
  "name": "Follow-up Necessari",
  "filters": {
    "callStatus": "not_answered",
    "lastCallDays": "3"
  }
}
```
**Uso**: Lead chiamati 3+ giorni fa che non hanno mai risposto - da richiamare

### Vista 2: "Prospect Caldi"
```json
{
  "name": "Prospect Caldi", 
  "filters": {
    "callStatus": "answered",
    "opportunityStatus": "discovery_programmata"
  }
}
```
**Uso**: Lead che hanno risposto e hanno discovery programmata

### Vista 3: "Lead Attivi"
```json
{
  "name": "Lead Attivi",
  "filters": {
    "callsInPeriod": "3",
    "periodDays": "7"
  }
}
```
**Uso**: Lead con 3+ chiamate negli ultimi 7 giorni

### Vista 4: "Recupero Appuntamenti"
```json
{
  "name": "Recupero Appuntamenti",
  "filters": {
    "appointmentStatus": "missed",
    "callStatus": "answered"
  }
}
```
**Uso**: Lead con appuntamenti mancati ma che rispondono

## Filtri Aggiuntivi Suggeriti (Da Implementare)

### FILTRI TEMPORALI AVANZATI
- **Ultima risposta**: Giorni dall'ultima chiamata con risposta
- **Finestra di ricontatto**: Lead da ricontattare in base all'ultimo contatto
- **Giorni specifici**: Lead da chiamare in giorni specifici della settimana

### FILTRI COMPORTAMENTALI
- **Tasso risposta**: Lead con alta/bassa probabilità di risposta
- **Migliore orario**: Filtro per orario preferito di contatto
- **Tentativi chiamata**: Numero di tentativi senza risposta

### FILTRI AVANZATI BUSINESS
- **Valore potenziale**: Lead con alto potenziale economico
- **Settore/Categoria**: Filtri per tipo di business
- **Dimensione azienda**: Piccole/Medie/Grandi imprese
- **Fonte lead**: Come è arrivato il lead (referral, web, etc.)

### FILTRI COMBINATI INTELLIGENTI
- **Lead pronti per closing**: Discovery + Demo completate
- **Pipeline stagnante**: Troppo tempo in una fase senza progressi
- **Riattivazione dormenti**: Lead fermi da X giorni ma con buon potenziale

## Come Usare i Filtri per Massimizzare l'Efficacia

### Strategia Call Activity Giornaliera:
1. **Mattina**: Vista "Mai chiamati" - primo contatto
2. **Pomeriggio**: Vista "Follow-up Necessari" - richiamata
3. **Sera**: Vista "Recupero Appuntamenti" - gestione no-show

### Strategia Settimanale:
- **Lunedì**: Focus su "Lead Attivi" 
- **Mercoledì**: "Prospect Caldi" per chiusure
- **Venerdì**: "Pipeline stagnante" per riattivare

## Statistiche Attuali Sistema
- **Viste create**: 7 viste personalizzate
- **Filtri base**: 3 (opportunità, mai contattati, chiamate recenti)  
- **Nuovi filtri call activity**: 6 filtri implementati
- **Combinazioni possibili**: 50+ combinazioni di filtri

La combinazione di questi filtri ti permette di creare viste altamente specifiche per ottimizzare le tue attività di chiamata e massimizzare i risultati di vendita.