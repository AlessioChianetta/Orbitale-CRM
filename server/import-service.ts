import { db } from './db';
import { leads } from '@shared/schema';
import { eq, and } from 'drizzle-orm';

interface ExternalLead {
  id: number;
  businessName: string;
  firstName: string;
  lastName: string;
  fullName: string;
  email: string;
  phone: string;
  source: string;
  campaign: string;
  emailSent: boolean;
  whatsappSent: boolean;
  additionalData?: {
    [key: string]: any;
    facebookId?: string;
    googleSheetTimestamp?: string;
  };
  formResponses?: {
    [key: string]: any;
  };
  createdAt: string;
  updatedAt: string;
}

interface ExternalApiResponse {
  success: boolean;
  data: ExternalLead[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
  filters: {
    source: string;
    campaign: string | null;
    since: string | null;
  };
  meta: {
    timestamp: string;
    version: string;
    endpoint: string;
  };
}

class ImportService {
  private readonly API_URL = 'https://turboale.replit.app/api/marketing-leads-api/external/marketing-leads?source=facebook';
  private readonly POLL_INTERVAL = 5 * 60 * 1000; // 5 minuti
  private lastImportTimestamp: string | null = null;
  private intervalId: NodeJS.Timeout | null = null;

  async startPolling() {
    console.log('🚀 Starting import service polling...');

    // Prima importazione immediata
    await this.importLeads();

    // Polling ogni 5 minuti
    this.intervalId = setInterval(async () => {
      await this.importLeads();
    }, this.POLL_INTERVAL);

    console.log(`✅ Import service started - polling every ${this.POLL_INTERVAL / 1000} seconds`);
  }

  stopPolling() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
      console.log('🛑 Import service stopped');
    }
  }

  async importLeads(): Promise<{ imported: number; skipped: number; errors: number }> {
    try {
      console.log('📥 Fetching leads from external API...');

      const response = await fetch(this.API_URL);
      if (!response.ok) {
        throw new Error(`API responded with status: ${response.status}`);
      }

      const apiData: ExternalApiResponse = await response.json();

      if (!apiData.success || !apiData.data) {
        throw new Error('API returned unsuccessful response or no data');
      }

      console.log(`📊 Found ${apiData.data.length} leads in external API`);

      let imported = 0;
      let skipped = 0;
      let errors = 0;

      for (const externalLead of apiData.data) {
        try {
          // Skip test leads
          if (externalLead.email === 'test@fb.com' ||
              externalLead.firstName === 'Test' ||
              externalLead.businessName?.toLowerCase().includes('test')) {
            console.log(`⏭️ Skipping test lead: ${externalLead.email}`);
            skipped++;
            continue;
          }

          // Check if lead already exists (assign to default user 1 for imports)
          const userId = parseInt(process.env.IMPORT_USER_ID || '1'); // Configurable user for imported leads
          const existingLead = await this.findExistingLead(externalLead.email, userId);

          if (existingLead) {
            console.log(`⚡ Lead già esistente: ${externalLead.email} - skipping`);
            skipped++;
            continue;
          }

          // Create questionnaire_data object from additionalData
          const questionnaireData: any = {};

          if (externalLead.additionalData) {
            // Copy all fields from additionalData except facebookId and googleSheetTimestamp
            Object.entries(externalLead.additionalData).forEach(([key, value]) => {
              if (!['facebookId', 'googleSheetTimestamp'].includes(key)) {
                questionnaireData[key] = value;
              }
            });
          }

          // Skip formResponses to avoid duplication since they contain the same data
          // with translated keys that would create duplicates

          const leadData = {
            name: externalLead.fullName || externalLead.firstName,
            business_name: externalLead.businessName || '',
            phone: externalLead.phone,
            email: externalLead.email,
            marketing: externalLead.source || 'facebook',
            userId: userId, // Assign imported leads to default user

            // Store all questionnaire data dynamically in JSON field
            questionnaire_data: questionnaireData,
          };

          const newLead = await db.insert(leads).values(leadData).returning();
          console.log(`✅ Imported lead: ${newLead[0].name} (${newLead[0].email})`);
          imported++;

        } catch (error) {
          console.error(`❌ Error importing lead ${externalLead.email}:`, error);
          errors++;
        }
      }

      // Update last import timestamp
      this.lastImportTimestamp = apiData.meta.timestamp;

      console.log(`📈 Import completed: ${imported} imported, ${skipped} skipped, ${errors} errors`);

      return { imported, skipped, errors };

    } catch (error) {
      console.error('❌ Import service error:', error);
      return { imported: 0, skipped: 0, errors: 1 };
    }
  }

  private async findExistingLead(email: string, userId: number): Promise<any> {
    const result = await db
      .select({
        id: leads.id,
        name: leads.name,
        business_name: leads.business_name,
        phone: leads.phone,
        email: leads.email,
        website: leads.website,
        address: leads.address,
        instagram: leads.instagram,
        facebook: leads.facebook,
        category: leads.category,
        review: leads.review,
        marketing: leads.marketing,
        questionnaire_data: leads.questionnaire_data,
        created_at: leads.created_at,
      })
      .from(leads)
      .where(and(eq(leads.email, email), eq(leads.userId, userId)))
      .limit(1);

    return result[0] || null;
  }

  async getImportStats() {
    return {
      lastImportTimestamp: this.lastImportTimestamp,
      isRunning: this.intervalId !== null,
      pollInterval: this.POLL_INTERVAL / 1000
    };
  }
}

export const importService = new ImportService();