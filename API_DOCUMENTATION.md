# API Documentation - SalesTracker Pro CRM

## Base URL
`http://localhost:5000` (development)

## Lead Management APIs

### 1. Create Lead
**Endpoint:** `POST /api/leads`

**Description:** Crea un nuovo lead con informazioni di contatto separate per persona e business.

**Headers:**
```
Content-Type: application/json
```

**Request Body:**
```json
{
  "name": "Nome Persona Contatto",           // OBBLIGATORIO
  "business_name": "Nome del Locale/Business", // OPZIONALE
  "phone": "+39 123 456 7890",               // OPZIONALE
  "email": "email@example.com",              // OPZIONALE
  "website": "https://website.com",          // OPZIONALE
  "address": "Indirizzo completo",           // OPZIONALE
  "instagram": "@instagram_handle",          // OPZIONALE
  "facebook": "facebook_page",               // OPZIONALE
  "category": "Ristorazione",                // OPZIONALE
  "review": "Note e recensioni",             // OPZIONALE
  "marketing": "facebook_ads",               // OPZIONALE - tipo di marketing/fonte
  "tipo_locale": "ristorante_pizzeria",      // OPZIONALE - questionario Facebook
  "ruolo": "titolare",                       // OPZIONALE - questionario Facebook
  "cosa_migliorare": "aumentare_fatturato"   // OPZIONALE - questionario Facebook
}
```

**Example Request:**
```bash
curl -X POST http://localhost:5000/api/leads \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Marco Rossi",
    "business_name": "Pizzeria Da Marco",
    "phone": "+39 123 456 7890",
    "email": "marco@pizzeriadamarco.it",
    "category": "Ristorazione"
  }'
```

**Response (201 Created):**
```json
{
  "id": 1230,
  "name": "Marco Rossi",
  "business_name": "Pizzeria Da Marco",
  "phone": "+39 123 456 7890",
  "email": "marco@pizzeriadamarco.it",
  "website": null,
  "address": null,
  "instagram": null,
  "facebook": null,
  "category": "Ristorazione",
  "review": null,
  "marketing": null,
  "tipo_locale": null,
  "ruolo": null,
  "cosa_migliorare": null,
  "created_at": "2025-08-09T20:41:54.936Z"
}
```

### 2. Get All Leads
**Endpoint:** `GET /api/leads`

**Description:** Recupera tutti i lead dal database.

**Response (200 OK):**
```json
[
  {
    "id": 1230,
    "name": "Marco Rossi",
    "business_name": "Pizzeria Da Marco",
    "phone": "+39 123 456 7890",
    "email": "marco@pizzeriadamarco.it",
    "category": "Ristorazione",
    "created_at": "2025-08-09T20:41:54.936Z"
  }
]
```

### 3. Get Single Lead
**Endpoint:** `GET /api/leads/{id}`

**Description:** Recupera un lead specifico con le sue note.

**Response (200 OK):**
```json
{
  "id": 1230,
  "name": "Marco Rossi",
  "business_name": "Pizzeria Da Marco",
  "phone": "+39 123 456 7890",
  "email": "marco@pizzeriadamarco.it",
  "category": "Ristorazione",
  "created_at": "2025-08-09T20:41:54.936Z",
  "notes": []
}
```

### 4. Update Lead
**Endpoint:** `PUT /api/leads/{id}`

**Description:** Aggiorna un lead esistente.

**Request Body:** (stesso formato del POST)

### 5. Delete Lead
**Endpoint:** `DELETE /api/leads/{id}`

**Description:** Elimina un lead dal database.

**Response (200 OK):**
```json
{
  "message": "Lead deleted successfully"
}
```

### 6. Import CSV
**Endpoint:** `POST /api/leads/import`

**Description:** Importa lead da file CSV con gestione duplicati.

**Headers:**
```
Content-Type: multipart/form-data
```

**Form Data:**
- `file`: File CSV
- `duplicateStrategy`: "skip" | "update" | "create" (opzionale, default: "skip")

**CSV Format Aggiornato:**
```
Name,Business Name,Phone,Email,Website,Address,Instagram,Facebook,Category,Review
Marco Rossi,Pizzeria Da Marco,+39 123 456 7890,marco@pizzeriadamarco.it,,,,,Ristorazione,
Antonio Sorvillo,Ristorante Lido Pino D'Oro,+39 987 654 3210,antonio@lidopino.it,,,,,Ristorazione,
```

**Nota:** Il formato CSV è stato aggiornato per includere il campo `Business Name` nella seconda colonna. Ora la prima colonna è il nome della persona di contatto e la seconda è il nome del business/locale.

## Error Responses

**400 Bad Request:**
```json
{
  "error": "Invalid lead data",
  "details": [
    {
      "code": "invalid_type",
      "expected": "string",
      "received": "undefined",
      "path": ["name"],
      "message": "Required"
    }
  ]
}
```

**404 Not Found:**
```json
{
  "error": "Lead not found"
}
```

**500 Internal Server Error:**
```json
{
  "error": "Failed to create lead"
}
```

## Note Importanti

1. **Campo name vs business_name:**
   - `name`: Nome della persona di contatto (es. "Marco Rossi")
   - `business_name`: Nome del locale/business (es. "Pizzeria Da Marco")

2. **Importazione CSV:**
   - Il formato CSV ora include 2 colonne: Name (persona) e Business Name (locale)
   - Gestione intelligente dei duplicati con 3 strategie disponibili

3. **Validazione:**
   - Solo il campo `name` è obbligatorio
   - Tutti gli altri campi sono opzionali
   - Email viene validata automaticamente se fornita

4. **Filtri:**
   - Supporto completo per filtri avanzati tramite endpoint `/api/leads/filtered`
   - Filtri per opportunity status, call status, date range, etc.