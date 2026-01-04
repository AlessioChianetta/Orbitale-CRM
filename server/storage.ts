import { 
  users, 
  dailyActivities, 
  dailyGoals, 
  conversionRates,
  leads,
  leadNotes,
  dailyActivityLogs,
  customViews,
  type User, 
  type InsertUser, 
  type DailyActivity, 
  type InsertDailyActivity, 
  type DailyGoals, 
  type InsertDailyGoals, 
  type ConversionRates, 
  type InsertConversionRates,
  type Lead,
  type InsertLead,
  type LeadNote,
  type InsertLeadNote,
  type DailyActivityLog,
  type InsertDailyActivityLog,
  type CustomView,
  type InsertCustomView,
  leadReminders // Added leadReminders import
} from "@shared/schema";
import { db } from "./db";
import { eq, and, gte, lte, desc, like, lt, sql, ne, isNotNull, or, isNull, inArray, exists } from "drizzle-orm"; // Added exists import
import * as schema from "../shared/schema";

export interface IStorage {
  // Users
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Daily Activities
  getDailyActivities(userId: number, startDate?: string, endDate?: string): Promise<DailyActivity[]>;
  getDailyActivityByDate(userId: number, date: string): Promise<DailyActivity | undefined>;
  createDailyActivity(activity: InsertDailyActivity): Promise<DailyActivity>;
  updateDailyActivity(id: number, userId: number, activity: Partial<InsertDailyActivity>): Promise<DailyActivity | undefined>;

  // Daily Goals
  getDailyGoals(userId: number): Promise<DailyGoals | undefined>;
  createDailyGoals(goals: InsertDailyGoals): Promise<DailyGoals>;
  updateDailyGoals(userId: number, goals: Partial<InsertDailyGoals>): Promise<DailyGoals | undefined>;

  // Conversion Rates
  getConversionRates(userId: number): Promise<ConversionRates | undefined>;
  createConversionRates(rates: InsertConversionRates): Promise<ConversionRates>;
  updateConversionRates(userId: number, rates: Partial<InsertConversionRates>): Promise<ConversionRates | undefined>;

  // Leads
  createLead(lead: InsertLead): Promise<Lead>;
  getAllLeads(userId: number): Promise<Lead[]>;
  getLeadById(id: number, userId: number): Promise<Lead | undefined>;
  updateLead(id: number, userId: number, updates: Partial<InsertLead>): Promise<Lead | undefined>;
  deleteLead(id: number, userId: number): Promise<boolean>;
  createLeadNote(note: InsertLeadNote): Promise<LeadNote>;
  getLeadNotes(leadId: number, userId: number): Promise<LeadNote[]>;
  createMultipleLeads(leadsData: InsertLead[]): Promise<Lead[]>;
  getAllOpportunities(userId: number): Promise<any[]>;
  updateOpportunity(id: number, userId: number, updates: Partial<InsertLeadNote>): Promise<LeadNote | undefined>;
  checkDuplicateLeads(leads: InsertLead[], userId: number): Promise<{ duplicates: any[], unique: InsertLead[] }>;
  getLeadsByPhone(phone: string, userId: number): Promise<Lead[]>;
  getLeadsByName(name: string, userId: number): Promise<Lead[]>;

  // Daily Activity Logs
  createDailyActivityLog(log: InsertDailyActivityLog): Promise<DailyActivityLog>;
  getDailyActivityLogs(userId: number, workingDate: string): Promise<DailyActivityLog[]>;

  // Custom Views
  getCustomViews(userId: number): Promise<CustomView[]>;
  getCustomView(id: number, userId: number): Promise<CustomView | undefined>;
  createCustomView(view: InsertCustomView): Promise<CustomView>;
  updateCustomView(id: number, userId: number, view: InsertCustomView): Promise<CustomView>;
  deleteCustomView(id: number, userId: number): Promise<boolean>;
  getLeadsByView(userId: number, filters: any): Promise<Lead[]>;

  // Reminder Management
  createReminder(reminder: schema.InsertLeadReminder): Promise<schema.LeadReminder>;
  getReminders(userId: number, leadId?: number): Promise<schema.LeadReminder[]>;
  getActiveReminders(userId: number): Promise<(schema.LeadReminder & { leadName: string })[]>;
  updateReminder(id: number, userId: number, updates: Partial<schema.LeadReminder>): Promise<schema.LeadReminder>;
  deleteReminder(id: number, userId: number): Promise<boolean>;
  getLeadReminderCounts(userId: number, leadIds: number[]): Promise<Array<{leadId: number, activeCount: number, overdueCount: number}>>; // Added method signature
}

export class DatabaseStorage implements IStorage {
  // Database instance
  private db = db;

  // User management methods
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await this.db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await this.db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await this.db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  // Daily Activity methods
  async getDailyActivities(userId: number, startDate?: string, endDate?: string): Promise<DailyActivity[]> {
    let conditions = [eq(dailyActivities.userId, userId)];

    if (startDate && endDate) {
      conditions.push(
        gte(dailyActivities.data_attivita, startDate),
        lte(dailyActivities.data_attivita, endDate)
      );
    }

    return await this.db.select()
      .from(dailyActivities)
      .where(and(...conditions));
  }

  async getDailyActivityByDate(userId: number, date: string): Promise<DailyActivity | undefined> {
    const [activity] = await this.db
      .select()
      .from(dailyActivities)
      .where(
        and(
          eq(dailyActivities.userId, userId),
          eq(dailyActivities.data_attivita, date)
        )
      );
    return activity || undefined;
  }

  async createDailyActivity(activity: InsertDailyActivity): Promise<DailyActivity> {
    const [newActivity] = await this.db
      .insert(dailyActivities)
      .values({
        ...activity,
        numero_chiamate_effettuate: activity.numero_chiamate_effettuate || 0,
        numero_risposte_ottenute: activity.numero_risposte_ottenute || 0,
        numero_lead_contattati: activity.numero_lead_contattati || 0,
        appuntamenti_fissati_oggi: activity.appuntamenti_fissati_oggi || 0,
        appuntamenti_previsti_per_oggi: activity.appuntamenti_previsti_per_oggi || 0,
        appuntamenti_completati_oggi: activity.appuntamenti_completati_oggi || 0,
        demo_fissate_oggi: activity.demo_fissate_oggi || 0,
        demo_previste_per_oggi: activity.demo_previste_per_oggi || 0,
        demo_completate_oggi: activity.demo_completate_oggi || 0,
        chiusure_effettuate_oggi: activity.chiusure_effettuate_oggi || 0,
        valore_totale_chiusure_oggi: activity.valore_totale_chiusure_oggi || "0",
        minuti_totali_in_chiamata_oggi: activity.minuti_totali_in_chiamata_oggi || 0,
      })
      .returning();
    return newActivity;
  }

  async updateDailyActivity(id: number, userId: number, activity: Partial<InsertDailyActivity>): Promise<DailyActivity | undefined> {
    const [updated] = await this.db
      .update(dailyActivities)
      .set(activity)
      .where(and(eq(dailyActivities.id, id), eq(dailyActivities.userId, userId)))
      .returning();
    return updated || undefined;
  }

  // Daily Goal methods
  async getDailyGoals(userId: number): Promise<DailyGoals | undefined> {
    const [goals] = await this.db.select().from(dailyGoals).where(eq(dailyGoals.userId, userId));
    return goals || undefined;
  }

  async createDailyGoals(goals: InsertDailyGoals): Promise<DailyGoals> {
    const [newGoals] = await this.db
      .insert(dailyGoals)
      .values({
        ...goals,
        obiettivo_chiamate: goals.obiettivo_chiamate || 0,
        obiettivo_appuntamenti: goals.obiettivo_appuntamenti || 0,
        obiettivo_demo: goals.obiettivo_demo || 0,
        obiettivo_chiusure: goals.obiettivo_chiusure || 0,
        obiettivo_valore_chiusure: goals.obiettivo_valore_chiusure || "0",
      })
      .returning();
    return newGoals;
  }

  async updateDailyGoals(userId: number, goals: Partial<InsertDailyGoals>): Promise<DailyGoals | undefined> {
    const [updated] = await this.db
      .update(dailyGoals)
      .set(goals)
      .where(eq(dailyGoals.userId, userId))
      .returning();
    return updated || undefined;
  }

  // Conversion Rate methods
  async getConversionRates(userId: number): Promise<ConversionRates | undefined> {
    const [rates] = await this.db.select().from(conversionRates).where(eq(conversionRates.userId, userId));
    return rates || undefined;
  }

  async createConversionRates(rates: InsertConversionRates): Promise<ConversionRates> {
    const [newRates] = await this.db
      .insert(conversionRates)
      .values({
        ...rates,
        tasso_risposta_chiamate_perc: rates.tasso_risposta_chiamate_perc || "0",
        tasso_conversione_lead_appuntamento_perc: rates.tasso_conversione_lead_appuntamento_perc || "0",
        tasso_presentazione_appuntamenti_perc: rates.tasso_presentazione_appuntamenti_perc || "0",
        tasso_presentazione_demo_perc: rates.tasso_presentazione_demo_perc || "0",
        tasso_conversione_chiamata_appuntamento_perc: rates.tasso_conversione_chiamata_appuntamento_perc || "0",
        tasso_conversione_appuntamento_demo_perc: rates.tasso_conversione_appuntamento_demo_perc || "0",
        tasso_chiusura_demo_perc: rates.tasso_chiusura_demo_perc || "0",
        valore_medio_chiusura: rates.valore_medio_chiusura || "0",
        periodo_calcolo: rates.periodo_calcolo || "daily",
      })
      .returning();
    return newRates;
  }

  async updateConversionRates(userId: number, rates: Partial<InsertConversionRates>): Promise<ConversionRates | undefined> {
    const [updated] = await this.db
      .update(conversionRates)
      .set(rates)
      .where(eq(conversionRates.userId, userId))
      .returning();
    return updated || undefined;
  }

  // CRM Methods
  async getAllLeads(userId: number): Promise<Lead[]> {
    return await this.db.select().from(leads)
      .where(eq(leads.userId, userId))
      .orderBy(leads.created_at);
  }

  async createLead(leadData: InsertLead): Promise<Lead> {
    const [newLead] = await this.db.insert(leads).values(leadData).returning();
    return newLead;
  }

  async getLeadById(id: number, userId: number): Promise<Lead | undefined> {
    const [lead] = await this.db.select().from(leads)
      .where(and(eq(leads.id, id), eq(leads.userId, userId)));
    return lead || undefined;
  }

  async updateLead(leadId: number, userId: number, updates: Partial<any>): Promise<any | null> {
    try {
      console.log('Storage.updateLead called with:', { leadId, userId, updates });

      // Only include defined values to avoid overwriting with undefined
      const cleanUpdates = Object.fromEntries(
        Object.entries(updates).filter(([_, value]) => value !== undefined)
      );

      console.log('Clean updates to apply:', cleanUpdates);

      const [updatedLead] = await this.db
        .update(leads)
        .set(cleanUpdates)
        .where(and(eq(leads.id, leadId), eq(leads.userId, userId)))
        .returning();

      console.log('Updated lead result:', updatedLead);
      return updatedLead || null;
    } catch (error) {
      console.error("Error updating lead:", error);
      return null;
    }
  }

  async deleteLead(id: number, userId: number): Promise<boolean> {
    try {
      // First verify lead ownership and get related data for this user only
      const lead = await this.getLeadById(id, userId);
      if (!lead) {
        return false; // Lead not found or not owned by user
      }

      // Delete all related notes/activities for this specific lead
      await this.db.delete(leadNotes).where(eq(leadNotes.lead_id, id));
      await this.db.delete(dailyActivityLogs).where(eq(dailyActivityLogs.leadId, id));

      // Then delete the lead (with user ownership check)
      const result = await this.db.delete(leads)
        .where(and(eq(leads.id, id), eq(leads.userId, userId)))
        .returning();
      return result.length > 0;
    } catch (error) {
      console.error('Error deleting lead:', error);
      return false;
    }
  }

  async createLeadNote(note: InsertLeadNote): Promise<LeadNote> {
    const [created] = await this.db.insert(leadNotes).values(note).returning();
    return created;
  }

  async getLeadNotes(leadId: number, userId: number): Promise<LeadNote[]> {
    const results = await this.db.select({
      id: leadNotes.id,
      lead_id: leadNotes.lead_id,
      type: leadNotes.type,
      content: leadNotes.content,
      call_answered: leadNotes.call_answered,
      appointment_booked: leadNotes.appointment_booked,
      opportunity_status: leadNotes.opportunity_status,
      scheduled_date: leadNotes.scheduled_date,
      completed_date: leadNotes.completed_date,
      priority: leadNotes.priority,
      disco_demo_data: leadNotes.disco_demo_data,
      created_at: leadNotes.created_at,
      updated_at: leadNotes.updated_at
    }).from(leadNotes)
      .innerJoin(leads, eq(leadNotes.lead_id, leads.id))
      .where(and(eq(leadNotes.lead_id, leadId), eq(leads.userId, userId)))
      .orderBy(leadNotes.created_at);
    
    return results;
  }

  async createMultipleLeads(leadsData: InsertLead[]): Promise<Lead[]> {
    if (leadsData.length === 0) return [];
    return await this.db.insert(leads).values(leadsData).returning();
  }

  async getAllOpportunities(userId: number): Promise<any[]> {
    const opportunities = await this.db
      .select({
        id: leadNotes.id,
        lead_id: leadNotes.lead_id,
        type: leadNotes.type,
        content: leadNotes.content,
        opportunity_status: leadNotes.opportunity_status,
        scheduled_date: leadNotes.scheduled_date,
        priority: leadNotes.priority,
        created_at: leadNotes.created_at,
        lead: {
          id: leads.id,
          name: leads.name,
          phone: leads.phone,
          email: leads.email,
          website: leads.website,
          address: leads.address,
        }
      })
      .from(leadNotes)
      .innerJoin(leads, eq(leadNotes.lead_id, leads.id))
      .where(and(eq(leadNotes.type, 'opportunity'), eq(leads.userId, userId)))
      .orderBy(leadNotes.created_at);

    return opportunities;
  }

  async updateOpportunity(id: number, userId: number, updates: Partial<InsertLeadNote>): Promise<LeadNote | undefined> {
    const [updated] = await this.db
      .update(leadNotes)
      .set(updates)
      .where(
        and(
          eq(leadNotes.id, id),
          exists(
            this.db.select({ id: leads.id })
              .from(leads)
              .where(
                and(
                  eq(leads.id, leadNotes.lead_id),
                  eq(leads.userId, userId)
                )
              )
          )
        )
      )
      .returning();

    return updated || undefined;
  }

  async createDailyActivityLog(log: InsertDailyActivityLog): Promise<DailyActivityLog> {
    const [activityLog] = await this.db
      .insert(dailyActivityLogs)
      .values(log)
      .returning();
    return activityLog;
  }

  async getDailyActivityLogs(userId: number, workingDate: string): Promise<DailyActivityLog[]> {
    return await this.db
      .select()
      .from(dailyActivityLogs)
      .where(
        and(
          eq(dailyActivityLogs.userId, userId),
          eq(dailyActivityLogs.workingDate, workingDate)
        )
      )
      .orderBy(desc(dailyActivityLogs.createdAt));
  }

  // Custom Views implementation
  async getCustomViews(userId: number): Promise<CustomView[]> {
    const views = await this.db.select().from(customViews)
      .where(eq(customViews.userId, userId))
      .orderBy(customViews.name);
    return views;
  }

  async getCustomView(id: number, userId: number): Promise<CustomView | undefined> {
    const [view] = await this.db.select().from(customViews)
      .where(and(eq(customViews.id, id), eq(customViews.userId, userId)));
    return view || undefined;
  }

  async createCustomView(view: InsertCustomView): Promise<CustomView> {
    const [created] = await this.db.insert(customViews)
      .values(view)
      .returning();
    return created;
  }

  async updateCustomView(id: number, userId: number, data: InsertCustomView): Promise<CustomView> {
    const [view] = await this.db
      .update(customViews)
      .set({
        ...data,
        updatedAt: new Date()
      })
      .where(and(eq(customViews.id, id), eq(customViews.userId, userId)))
      .returning();
    return view;
  }

  // Delete custom view
  async deleteCustomView(id: number, userId: number): Promise<boolean> {
    try {
      const deletedViews = await this.db.delete(customViews)
        .where(and(eq(customViews.id, id), eq(customViews.userId, userId)))
        .returning();

      return deletedViews.length > 0;
    } catch (error) {
      console.error("Error deleting custom view:", error);
      throw error;
    }
  }

  // Reminder management methods
  async createReminder(data: schema.InsertLeadReminder): Promise<schema.LeadReminder> {
    try {
      // Convert reminderDate string to Date object
      const reminderDate = typeof data.reminderDate === 'string' 
        ? new Date(data.reminderDate) 
        : data.reminderDate;

      const [reminder] = await this.db.insert(leadReminders)
        .values({
          ...data,
          reminderDate,
          createdAt: new Date(),
          updatedAt: new Date()
        })
        .returning();
      return reminder;
    } catch (error) {
      console.error("Error creating reminder:", error);
      throw error;
    }
  }

  async getReminders(userId: number, leadId?: number): Promise<schema.LeadReminder[]> {
    try {
      const { leadReminders } = schema;
      let conditions = [eq(leadReminders.userId, userId)];

      if (leadId) {
        conditions.push(eq(leadReminders.leadId, leadId));
      }

      return await this.db.select()
        .from(leadReminders)
        .where(and(...conditions))
        .orderBy(leadReminders.reminderDate);
    } catch (error) {
      console.error("Error fetching reminders:", error);
      throw error;
    }
  }

  async getActiveReminders(userId: number): Promise<(schema.LeadReminder & { leadName: string })[]> {
    try {
      const { leadReminders, leads } = schema;

      const results = await this.db.select({
        id: leadReminders.id,
        leadId: leadReminders.leadId,
        userId: leadReminders.userId,
        title: leadReminders.title,
        description: leadReminders.description,
        reminderDate: leadReminders.reminderDate,
        reminderTime: leadReminders.reminderTime,
        priority: leadReminders.priority,
        status: leadReminders.status,
        reminderType: leadReminders.reminderType,
        snoozeUntil: leadReminders.snoozeUntil,
        completedAt: leadReminders.completedAt,
        createdAt: leadReminders.createdAt,
        updatedAt: leadReminders.updatedAt,
        leadName: leads.name
      })
      .from(leadReminders)
      .innerJoin(leads, eq(leadReminders.leadId, leads.id))
      .where(
        and(
          eq(leadReminders.userId, userId),
          eq(leadReminders.status, "active"),
          or(
            lte(leadReminders.reminderDate, new Date()),
            isNull(leadReminders.snoozeUntil),
            lte(leadReminders.snoozeUntil, new Date())
          )
        )
      )
      .orderBy(leadReminders.reminderDate, leadReminders.priority);

      return results;
    } catch (error) {
      console.error("Error fetching active reminders:", error);
      throw error;
    }
  }

  async updateReminder(id: number, userId: number, updates: Partial<schema.LeadReminder>): Promise<schema.LeadReminder> {
    try {
      const { leadReminders } = schema;
      const [updatedReminder] = await this.db.update(leadReminders)
        .set({
          ...updates,
          updatedAt: new Date()
        })
        .where(and(eq(leadReminders.id, id), eq(leadReminders.userId, userId)))
        .returning();
      return updatedReminder;
    } catch (error) {
      console.error("Error updating reminder:", error);
      throw error;
    }
  }

  async deleteReminder(reminderId: number, userId: number): Promise<boolean> {
    try {
      const result = await this.db
        .delete(leadReminders)
        .where(and(eq(leadReminders.id, reminderId), eq(leadReminders.userId, userId)))
        .returning();

      return result.length > 0;
    } catch (error) {
      console.error("Error deleting reminder:", error);
      throw new Error("Failed to delete reminder");
    }
  }

  async getLeadReminderCounts(userId: number, leadIds: number[]): Promise<Array<{leadId: number, activeCount: number, overdueCount: number}>> {
    try {
      if (leadIds.length === 0) return [];

      const now = new Date();

      const results = await this.db
        .select({
          leadId: leadReminders.leadId,
          status: leadReminders.status,
          reminderDate: leadReminders.reminderDate,
          reminderTime: leadReminders.reminderTime,
          snoozeUntil: leadReminders.snoozeUntil
        })
        .from(leadReminders)
        .where(
          and(
            eq(leadReminders.userId, userId),
            inArray(leadReminders.leadId, leadIds),
            eq(leadReminders.status, "active")
          )
        );

      // Group by leadId and calculate counts
      const countsByLead = leadIds.map(leadId => {
        const leadReminders = results.filter(r => r.leadId === leadId);

        const activeCount = leadReminders.length;
        const overdueCount = leadReminders.filter(reminder => {
          const reminderDateTime = new Date(`${reminder.reminderDate.toISOString().split('T')[0]}T${reminder.reminderTime || '00:00'}`);
          const isOverdue = reminderDateTime < now;
          const isNotSnoozed = !reminder.snoozeUntil || new Date(reminder.snoozeUntil) <= now;

          return isOverdue && isNotSnoozed;
        }).length;

        return {
          leadId,
          activeCount,
          overdueCount
        };
      });

      return countsByLead;
    } catch (error) {
      console.error("Error fetching lead reminder counts:", error);
      throw new Error("Failed to fetch reminder counts");
    }
  }

  async getLeadsByView(userId: number, filters: any): Promise<Lead[]> {
    console.log('Applying simplified filters:', filters);

    let allLeads = await this.getAllLeads(userId);

    // SIMPLIFIED FILTER LOGIC - BASED ON REAL DATABASE FIELDS

    // Call Status Filters
    if (filters.callStatus) {
      if (filters.callStatus === 'never_called') {
        const leadsWithCalls = await this.db
          .select({ leadId: leadNotes.lead_id })
          .from(leadNotes)
          .innerJoin(leads, eq(leadNotes.lead_id, leads.id))
          .where(and(
            eq(leadNotes.type, 'call'),
            eq(leads.userId, userId)
          ));

        const calledLeadIds = leadsWithCalls.map(l => l.leadId);
        allLeads = allLeads.filter(lead => !calledLeadIds.includes(lead.id));
      } else if (filters.callStatus === 'answered') {
        const leadsWithAnsweredCalls = await this.db
          .select({ leadId: leadNotes.lead_id })
          .from(leadNotes)
          .innerJoin(leads, eq(leadNotes.lead_id, leads.id))
          .where(and(
            eq(leadNotes.type, 'call'),
            eq(leadNotes.call_answered, true),
            eq(leads.userId, userId)
          ));

        const leadIds = leadsWithAnsweredCalls.map(l => l.leadId);
        allLeads = allLeads.filter(lead => leadIds.includes(lead.id));
      } else if (filters.callStatus === 'not_answered') {
        const leadsWithNotAnsweredCalls = await this.db
          .select({ leadId: leadNotes.lead_id })
          .from(leadNotes)
          .innerJoin(leads, eq(leadNotes.lead_id, leads.id))
          .where(and(
            eq(leadNotes.type, 'call'),
            eq(leadNotes.call_answered, false),
            eq(leads.userId, userId)
          ));

        const leadIds = leadsWithNotAnsweredCalls.map(l => l.leadId);
        allLeads = allLeads.filter(lead => leadIds.includes(lead.id));
      }
    }

    // Last Call Days Filter
    if (filters.lastCallDays && !isNaN(parseInt(filters.lastCallDays))) {
      const daysAgo = parseInt(filters.lastCallDays);
      const dateFilter = new Date();
      dateFilter.setDate(dateFilter.getDate() - daysAgo);

      const leadsWithOldCalls = await this.db
        .select({ leadId: leadNotes.lead_id })
        .from(leadNotes)
        .innerJoin(leads, eq(leadNotes.lead_id, leads.id))
        .where(and(
          eq(leadNotes.type, 'call'),
          lt(leadNotes.created_at, dateFilter),
          eq(leads.userId, userId)
        ));

      const leadIds = leadsWithOldCalls.map(l => l.leadId);
      allLeads = allLeads.filter(lead => leadIds.includes(lead.id));
    }

    // Call Count Filter
    if (filters.callCount && filters.callCountOperator && !isNaN(parseInt(filters.callCount))) {
      const targetCount = parseInt(filters.callCount);

      const callCounts = await this.db
        .select({ 
          leadId: leadNotes.lead_id, 
          count: sql<number>`count(*)` 
        })
        .from(leadNotes)
        .innerJoin(leads, eq(leadNotes.lead_id, leads.id))
        .where(and(
          eq(leadNotes.type, 'call'),
          eq(leads.userId, userId)
        ))
        .groupBy(leadNotes.lead_id);

      const filteredLeadIds = callCounts
        .filter(item => {
          switch (filters.callCountOperator) {
            case 'greater_than': return item.count > targetCount;
            case 'less_than': return item.count < targetCount;
            case 'equal_to': return item.count === targetCount;
            default: return true;
          }
        })
        .map(item => item.leadId);

      allLeads = allLeads.filter(lead => filteredLeadIds.includes(lead.id));
    }

    // Opportunity Status Filter (with optional negation)
    if (filters.opportunityStatus) {
      const leadsWithOpportunities = await this.db
        .select({ leadId: leadNotes.lead_id })
        .from(leadNotes)
        .innerJoin(leads, eq(leadNotes.lead_id, leads.id))
        .where(and(
          eq(leadNotes.type, 'opportunity'),
          eq(leadNotes.opportunity_status, filters.opportunityStatus),
          eq(leads.userId, userId)
        ));

      const leadIds = leadsWithOpportunities.map(l => l.leadId);

      // Apply negation if opportunityNegate is true
      if (filters.opportunityNegate === true) {
        // Filter leads that DON'T have this opportunity status
        allLeads = allLeads.filter(lead => !leadIds.includes(lead.id));
      } else {
        // Normal filter: leads that DO have this opportunity status
        allLeads = allLeads.filter(lead => leadIds.includes(lead.id));
      }
    }

    // Priority Filter
    if (filters.priority) {
      const leadsWithPriority = await this.db
        .select({ leadId: leadNotes.lead_id })
        .from(leadNotes)
        .innerJoin(leads, eq(leadNotes.lead_id, leads.id))
        .where(and(
          eq(leadNotes.priority, filters.priority),
          eq(leads.userId, userId)
        ));

      const leadIds = leadsWithPriority.map(l => l.leadId);
      allLeads = allLeads.filter(lead => leadIds.includes(lead.id));
    }

    // Has Appointment Filter
    if (filters.hasAppointment === true) {
      const leadsWithAppointments = await this.db
        .select({ leadId: leadNotes.lead_id })
        .from(leadNotes)
        .innerJoin(leads, eq(leadNotes.lead_id, leads.id))
        .where(and(
          eq(leadNotes.appointment_booked, true),
          eq(leads.userId, userId)
        ));

      const leadIds = leadsWithAppointments.map(l => l.leadId);
      allLeads = allLeads.filter(lead => leadIds.includes(lead.id));
    }

    if (filters.hasAppointment === false) {
      const leadsWithAppointments = await this.db
        .select({ leadId: leadNotes.lead_id })
        .from(leadNotes)
        .innerJoin(leads, eq(leadNotes.lead_id, leads.id))
        .where(and(
          eq(leadNotes.appointment_booked, true),
          eq(leads.userId, userId)
        ));

      const leadIds = leadsWithAppointments.map(l => l.leadId);
      allLeads = allLeads.filter(lead => !leadIds.includes(lead.id));
    }

    // Has Opportunity Filter
    if (filters.hasOpportunity === true) {
      const leadsWithOpportunities = await this.db
        .select({ leadId: leadNotes.lead_id })
        .from(leadNotes)
        .innerJoin(leads, eq(leadNotes.lead_id, leads.id))
        .where(and(
          eq(leadNotes.type, 'opportunity'),
          eq(leads.userId, userId)
        ));

      const leadIds = leadsWithOpportunities.map(l => l.leadId);
      allLeads = allLeads.filter(lead => leadIds.includes(lead.id));
    }

    if (filters.hasOpportunity === false) {
      const leadsWithOpportunities = await this.db
        .select({ leadId: leadNotes.lead_id })
        .from(leadNotes)
        .innerJoin(leads, eq(leadNotes.lead_id, leads.id))
        .where(and(
          eq(leadNotes.type, 'opportunity'),
          eq(leads.userId, userId)
        ));

      const leadIds = leadsWithOpportunities.map(l => l.leadId);
      allLeads = allLeads.filter(lead => !leadIds.includes(lead.id));
    }

    // Has Priority Filter
    if (filters.hasPriority === true) {
      const leadsWithPriority = await this.db
        .select({ leadId: leadNotes.lead_id })
        .from(leadNotes)
        .innerJoin(leads, eq(leadNotes.lead_id, leads.id))
        .where(and(
          isNotNull(leadNotes.priority),
          ne(leadNotes.priority, ''),
          eq(leads.userId, userId)
        ));

      const leadIds = leadsWithPriority.map(l => l.leadId);
      allLeads = allLeads.filter(lead => leadIds.includes(lead.id));
    }

    if (filters.hasPriority === false) {
      const leadsWithPriority = await this.db
        .select({ leadId: leadNotes.lead_id })
        .from(leadNotes)
        .innerJoin(leads, eq(leadNotes.lead_id, leads.id))
        .where(and(
          isNotNull(leadNotes.priority),
          ne(leadNotes.priority, ''),
          eq(leads.userId, userId)
        ));

      const leadIds = leadsWithPriority.map(l => l.leadId);
      allLeads = allLeads.filter(lead => !leadIds.includes(lead.id));
    }

    // Advanced Opportunity Status Filters (Dropdown Style)
    if (filters.opportunityFilter && filters.opportunityFilter !== '') {
      let queryCondition: any;

      switch (filters.opportunityFilter) {
        case 'has_discovery_scheduled':
          queryCondition = and(
            eq(leadNotes.type, 'opportunity'),
            eq(leadNotes.opportunity_status, 'discovery_programmata')
          );
          break;
        case 'has_discovery_completed':
          queryCondition = and(
            eq(leadNotes.type, 'opportunity'),
            eq(leadNotes.opportunity_status, 'discovery_completata')
          );
          break;
        case 'has_demo_completed':
          queryCondition = and(
            eq(leadNotes.type, 'opportunity'),
            eq(leadNotes.opportunity_status, 'demo_completata_non_chiusa')
          );
          break;
        case 'is_closed':
          queryCondition = and(
            eq(leadNotes.type, 'opportunity'),
            eq(leadNotes.opportunity_status, 'chiusura')
          );
          break;
        case 'is_no_show':
          queryCondition = and(
            eq(leadNotes.type, 'opportunity'),
            like(leadNotes.opportunity_status, '%non_presentato%')
          );
          break;

      }

      // Apply the condition for specific status filters
      if (queryCondition) {
        const leadsWithStatus = await this.db
          .select({ leadId: leadNotes.lead_id })
          .from(leadNotes)
          .innerJoin(leads, eq(leadNotes.lead_id, leads.id))
          .where(and(queryCondition, eq(leads.userId, userId)));

        const leadIds = leadsWithStatus.map(l => l.leadId);

        // Check if we need to negate the result (search for leads who DON'T have this status)
        if (filters.opportunityNegate === true) {
          allLeads = allLeads.filter(lead => !leadIds.includes(lead.id));
        } else {
          allLeads = allLeads.filter(lead => leadIds.includes(lead.id));
        }
      }
    }

    // Legacy individual filters (for backward compatibility)
    if (filters.hasDiscoveryScheduled === true) {
      const leadsWithDiscoveryScheduled = await this.db
        .select({ leadId: leadNotes.lead_id })
        .from(leadNotes)
        .innerJoin(leads, eq(leadNotes.lead_id, leads.id))
        .where(and(
          eq(leadNotes.type, 'opportunity'),
          eq(leadNotes.opportunity_status, 'discovery_programmata'),
          eq(leads.userId, userId)
        ));

      const leadIds = leadsWithDiscoveryScheduled.map(l => l.leadId);
      allLeads = allLeads.filter(lead => leadIds.includes(lead.id));
    }

    if (filters.hasDiscoveryCompleted === true) {
      const leadsWithDiscoveryCompleted = await this.db
        .select({ leadId: leadNotes.lead_id })
        .from(leadNotes)
        .innerJoin(leads, eq(leadNotes.lead_id, leads.id))
        .where(and(
          eq(leadNotes.type, 'opportunity'),
          eq(leadNotes.opportunity_status, 'discovery_completata'),
          eq(leads.userId, userId)
        ));

      const leadIds = leadsWithDiscoveryCompleted.map(l => l.leadId);
      allLeads = allLeads.filter(lead => leadIds.includes(lead.id));
    }

    if (filters.hasDemoCompleted === true) {
      const leadsWithDemoCompleted = await this.db
        .select({ leadId: leadNotes.lead_id })
        .from(leadNotes)
        .innerJoin(leads, eq(leadNotes.lead_id, leads.id))
        .where(and(
          eq(leadNotes.type, 'opportunity'),
          eq(leadNotes.opportunity_status, 'demo_completata_non_chiusa'),
          eq(leads.userId, userId)
        ));

      const leadIds = leadsWithDemoCompleted.map(l => l.leadId);
      allLeads = allLeads.filter(lead => leadIds.includes(lead.id));
    }

    if (filters.isClosed === true) {
      const leadsWithClosure = await this.db
        .select({ leadId: leadNotes.lead_id })
        .from(leadNotes)
        .innerJoin(leads, eq(leadNotes.lead_id, leads.id))
        .where(and(
          eq(leadNotes.type, 'opportunity'),
          eq(leadNotes.opportunity_status, 'chiusura'),
          eq(leads.userId, userId)
        ));

      const leadIds = leadsWithClosure.map(l => l.leadId);
      allLeads = allLeads.filter(lead => leadIds.includes(lead.id));
    }

    if (filters.isNoShow === true) {
      const leadsWithNoShow = await this.db
        .select({ leadId: leadNotes.lead_id })
        .from(leadNotes)
        .innerJoin(leads, eq(leadNotes.lead_id, leads.id))
        .where(and(
          eq(leadNotes.type, 'opportunity'),
          like(leadNotes.opportunity_status, '%non_presentato%'),
          eq(leads.userId, userId)
        ));

      const leadIds = leadsWithNoShow.map(l => l.leadId);
      allLeads = allLeads.filter(lead => leadIds.includes(lead.id));
    }

    // Marketing filter
    if (filters.marketing) {
      allLeads = allLeads.filter(lead => 
        lead.marketing && lead.marketing.toLowerCase().includes(filters.marketing.toLowerCase())
      );
    }

    // Business category filter
    if (filters.category) {
      allLeads = allLeads.filter(lead => lead.category === filters.category);
    }

    // CONTACT INFORMATION FILTERS (simplified and reliable)
    if (filters.hasPhone === true) {
      allLeads = allLeads.filter(lead => lead.phone && lead.phone.trim() !== '');
    }

    if (filters.hasEmail === true) {
      allLeads = allLeads.filter(lead => lead.email && lead.email.trim() !== '');
    }

    if (filters.hasWebsite === true) {
      allLeads = allLeads.filter(lead => lead.website && lead.website.trim() !== '');
    }

    if (filters.hasInstagram === true) {
      allLeads = allLeads.filter(lead => lead.instagram && lead.instagram.trim() !== '');
    }

    if (filters.hasFacebook === true) {
      allLeads = allLeads.filter(lead => lead.facebook && lead.facebook.trim() !== '');
    }

    if (filters.hasReviews === true) {
      allLeads = allLeads.filter(lead => lead.review && lead.review.trim() !== '');
    }

    // Review Count Filter
    if (filters.reviewCount && filters.reviewOperator && !isNaN(parseInt(filters.reviewCount))) {
      const targetCount = parseInt(filters.reviewCount);

      allLeads = allLeads.filter(lead => {
        if (!lead.review) return false;
        const reviewCount = parseInt(lead.review) || 0;

        switch (filters.reviewOperator) {
          case 'greater_than': return reviewCount > targetCount;
          case 'less_than': return reviewCount < targetCount;
          case 'equal_to': return reviewCount === targetCount;
          default: return true;
        }
      });
    }

    // FACEBOOK QUESTIONNAIRE FILTERS
    if (filters.tipoLocale) {
      allLeads = allLeads.filter(lead => {
        const questionnaire = lead.questionnaire_data as any;
        return questionnaire?.tipo_locale && 
               questionnaire.tipo_locale.toLowerCase().includes(filters.tipoLocale.toLowerCase());
      });
    }

    if (filters.ruolo) {
      allLeads = allLeads.filter(lead => {
        const questionnaire = lead.questionnaire_data as any;
        return questionnaire?.ruolo && 
               questionnaire.ruolo.toLowerCase().includes(filters.ruolo.toLowerCase());
      });
    }

    if (filters.cosaMigliorare) {
      allLeads = allLeads.filter(lead => {
        const questionnaire = lead.questionnaire_data as any;
        return questionnaire?.cosa_migliorare && 
               questionnaire.cosa_migliorare.toLowerCase().includes(filters.cosaMigliorare.toLowerCase());
      });
    }

    // DATE FILTERS - PRIORITY SYSTEM (only one date filter active at a time)
    // Priority 1: Advanced date filters (dateFilter + dateValue) override everything else
    if (filters.dateFilter && filters.dateValue) {
      const targetDate = new Date(filters.dateValue);
      console.log(`Applying advanced date filter: ${filters.dateFilter} with date: ${filters.dateValue}`);

      switch (filters.dateFilter) {
        case 'specific':
          const startOfDay = new Date(targetDate.getFullYear(), targetDate.getMonth(), targetDate.getDate());
          const endOfDay = new Date(targetDate.getFullYear(), targetDate.getMonth(), targetDate.getDate() + 1);

          allLeads = allLeads.filter(lead => {
            if (!lead.created_at) return false;
            const createdAt = new Date(lead.created_at);
            return createdAt >= startOfDay && createdAt < endOfDay;
          });
          break;

        case 'before':
          allLeads = allLeads.filter(lead => {
            if (!lead.created_at) return false;
            const createdAt = new Date(lead.created_at);
            return createdAt < targetDate;
          });
          break;

        case 'after':
          allLeads = allLeads.filter(lead => {
            if (!lead.created_at) return false;
            const createdAt = new Date(lead.created_at);
            return createdAt > targetDate;
          });
          break;

        case 'between':
          if (filters.dateValueEnd) {
            const endDate = new Date(filters.dateValueEnd);
            allLeads = allLeads.filter(lead => {
              if (!lead.created_at) return false;
              const createdAt = new Date(lead.created_at);
              return createdAt >= targetDate && createdAt <= endDate;
            });
          }
          break;

        case 'month':
          // Format input: YYYY-MM (from HTML month input)
          const [year, month] = filters.dateValue.split('-');
          const startOfMonth = new Date(parseInt(year), parseInt(month) - 1, 1);
          const endOfMonth = new Date(parseInt(year), parseInt(month), 1);

          allLeads = allLeads.filter(lead => {
            if (!lead.created_at) return false;
            const createdAt = new Date(lead.created_at);
            return createdAt >= startOfMonth && createdAt < endOfMonth;
          });
          break;
      }
    } 
    // Priority 2: Simple date filters (only if no advanced date filter is active)
    else {
      if (filters.createdToday) {
        console.log('Applying createdToday filter');
        const today = new Date();
        const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
        const endOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);

        allLeads = allLeads.filter(lead => {
          if (!lead.created_at) return false;
          const createdAt = new Date(lead.created_at);
          return createdAt >= startOfDay && createdAt < endOfDay;
        });
      }
      else if (filters.createdYesterday) {
        console.log('Applying createdYesterday filter');
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const startOfDay = new Date(yesterday.getFullYear(), yesterday.getMonth(), yesterday.getDate());
        const endOfDay = new Date(yesterday.getFullYear(), yesterday.getMonth(), yesterday.getDate() + 1);

        allLeads = allLeads.filter(lead => {
          if (!lead.created_at) return false;
          const createdAt = new Date(lead.created_at);
          return createdAt >= startOfDay && createdAt < endOfDay;
        });
      }
      else if (filters.createdThisWeek) {
        console.log('Applying createdThisWeek filter');
        const now = new Date();
        const weekStart = new Date(now);
        weekStart.setDate(now.getDate() - now.getDay());
        weekStart.setHours(0, 0, 0, 0);

        allLeads = allLeads.filter(lead => {
          if (!lead.created_at) return false;
          const createdAt = new Date(lead.created_at);
          return createdAt >= weekStart;
        });
      }
      else if (filters.createdThisMonth) {
        console.log('Applying createdThisMonth filter');
        const now = new Date();
        const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

        allLeads = allLeads.filter(lead => {
          if (!lead.created_at) return false;
          const createdAt = new Date(lead.created_at);
          return createdAt >= monthStart;
        });
      }
    }

    console.log(`Simplified filters applied. Found ${allLeads.length} leads.`);

    return allLeads;
  }

  async checkDuplicateLeads(leadsToCheck: InsertLead[], userId: number): Promise<{ duplicates: any[], unique: InsertLead[] }> {
    const duplicates: any[] = [];
    const unique: InsertLead[] = [];

    for (const lead of leadsToCheck) {
      let isDuplicate = false;
      let duplicateInfo: any = {
        lead: lead,
        matches: []
      };

      // Check by phone number
      if (lead.phone) {
        const phoneMatches = await this.getLeadsByPhone(lead.phone, userId);
        if (phoneMatches.length > 0) {
          isDuplicate = true;
          duplicateInfo.matches.push(...phoneMatches.map(match => ({
            existingLead: match,
            matchType: 'phone'
          })));
        }
      }

      // Check by name
      const nameMatches = await this.getLeadsByName(lead.name, userId);
      if (nameMatches.length > 0) {
        const existingMatchIds = duplicateInfo.matches.map((m: any) => m.existingLead.id);
        nameMatches.forEach(match => {
          if (!existingMatchIds.includes(match.id)) {
            isDuplicate = true;
            duplicateInfo.matches.push({
              existingLead: match,
              matchType: 'name'
            });
          } else {
            // Update match type to 'both' if already matched by phone
            const existingMatch = duplicateInfo.matches.find((m: any) => m.existingLead.id === match.id);
            if (existingMatch && existingMatch.matchType === 'phone') {
              existingMatch.matchType = 'both';
            }
          }
        });
      }

      if (isDuplicate) {
        duplicates.push(duplicateInfo);
      } else {
        unique.push(lead);
      }
    }

    return { duplicates, unique };
  }

  async getLeadsByPhone(phone: string, userId: number): Promise<Lead[]> {
    // Normalize phone number by removing all non-numeric characters
    const normalizedPhone = phone.replace(/\D/g, '');

    if (normalizedPhone.length === 0) {
      return [];
    }

    // Get leads for this user only and filter by normalized phone
    const userLeads = await this.db.select().from(leads)
      .where(eq(leads.userId, userId));
    return userLeads.filter(lead => {
      if (!lead.phone) return false;
      const leadPhoneNormalized = lead.phone.replace(/\D/g, '');
      return leadPhoneNormalized === normalizedPhone;
    });
  }

  async getLeadsByName(name: string, userId: number): Promise<Lead[]> {
    // Case-insensitive exact match
    const normalizedName = name.toLowerCase().trim();

    if (normalizedName.length === 0) {
      return [];
    }

    const userLeads = await this.db.select().from(leads)
      .where(eq(leads.userId, userId));
    return userLeads.filter(lead => 
      lead.name.toLowerCase().trim() === normalizedName
    );
  }

  async getLeadsNeedingFollowUp(userId: number): Promise<any[]> {
    // Ottieni tutti i lead con opportunità che richiedono follow-up
    const leadsNeedingFollowUp = await this.db
      .select({
        lead_id: leadNotes.lead_id,
        opportunity_id: leadNotes.id,
        opportunity_created: leadNotes.created_at,
        opportunity_status: leadNotes.opportunity_status,
        lead: {
          id: leads.id,
          name: leads.name,
          phone: leads.phone,
          email: leads.email,
          business_name: leads.business_name,
          category: leads.category
        }
      })
      .from(leadNotes)
      .innerJoin(leads, eq(leadNotes.lead_id, leads.id))
      .where(
        and(
          eq(leadNotes.type, 'opportunity'),
          or(
            eq(leadNotes.opportunity_status, 'demo_completata_non_chiusa'),
            eq(leadNotes.opportunity_status, 'demo_non_presentato'),
            eq(leadNotes.opportunity_status, 'discovery_non_presentato')
          ),
          eq(leads.userId, userId)
        )
      );

    const followUpLeads = [];

    for (const item of leadsNeedingFollowUp) {
      // Ottieni l'ultima interazione (nota o chiamata) per questo lead
      const lastInteraction = await this.db
        .select({
          created_at: leadNotes.created_at,
          type: leadNotes.type
        })
        .from(leadNotes)
        .innerJoin(leads, eq(leadNotes.lead_id, leads.id))
        .where(
          and(
            eq(leadNotes.lead_id, item.lead_id),
            eq(leads.userId, userId)
          )
        )
        .orderBy(desc(leadNotes.created_at))
        .limit(1);

      const lastInteractionDate = lastInteraction[0]?.created_at || item.opportunity_created;
      const daysSinceLastInteraction = Math.floor(
        (Date.now() - new Date(lastInteractionDate || new Date()).getTime()) / (1000 * 60 * 60 * 24)
      );

      // Determina il tipo di follow-up e i giorni necessari
      let followUpType = '';
      let minDaysBeforeFollowUp = 5;
      
      switch (item.opportunity_status) {
        case 'demo_completata_non_chiusa':
          followUpType = 'Demo completata non chiusa';
          minDaysBeforeFollowUp = 5;
          break;
        case 'demo_non_presentato':
          followUpType = 'Demo non presentata';
          minDaysBeforeFollowUp = 1; // Follow-up più rapido per demo mancate
          break;
        case 'discovery_non_presentato':
          followUpType = 'Discovery non presentata';
          minDaysBeforeFollowUp = 1; // Follow-up più rapido per discovery mancate
          break;
        default:
          followUpType = 'Follow-up generico';
          minDaysBeforeFollowUp = 5;
      }

      // Se sono passati abbastanza giorni, aggiungi alla lista follow-up
      if (daysSinceLastInteraction >= minDaysBeforeFollowUp) {
        // Calcola priorità basata su tipo e giorni
        let priority: 'normal' | 'medium' | 'high' = 'normal';
        if (item.opportunity_status === 'demo_non_presentato' || item.opportunity_status === 'discovery_non_presentato') {
          // Per no-show, priorità sempre alta se sono passati più di 1 giorno
          priority = daysSinceLastInteraction >= 3 ? 'high' : 'medium';
        } else {
          // Per demo completate non chiuse, priorità normale
          priority = daysSinceLastInteraction >= 10 ? 'high' : daysSinceLastInteraction >= 7 ? 'medium' : 'normal';
        }

        followUpLeads.push({
          ...item,
          days_since_last_interaction: daysSinceLastInteraction,
          last_interaction_date: lastInteractionDate,
          next_follow_up_due: true,
          priority: priority,
          follow_up_type: followUpType,
          follow_up_reason: this.getFollowUpReason(item.opportunity_status, daysSinceLastInteraction)
        });
      }
    }

    // Ordina per priorità e giorni dall'ultimo contatto
    const sortedLeads = followUpLeads.sort((a, b) => {
      // Prima ordina per priorità (high > medium > normal)  
      const priorityOrder = { high: 3, medium: 2, normal: 1 };
      if (priorityOrder[a.priority] !== priorityOrder[b.priority]) {
        return priorityOrder[b.priority] - priorityOrder[a.priority];
      }
      // Poi per giorni dall'ultimo contatto
      return b.days_since_last_interaction - a.days_since_last_interaction;
    });

    // Raggruppa per tipo di follow-up per una migliore organizzazione nell'UI
    const grouped = {
      discovery_non_presentato: sortedLeads.filter(lead => lead.opportunity_status === 'discovery_non_presentato'),
      demo_non_presentato: sortedLeads.filter(lead => lead.opportunity_status === 'demo_non_presentato'),
      demo_completata_non_chiusa: sortedLeads.filter(lead => lead.opportunity_status === 'demo_completata_non_chiusa')
    };

    return {
      all: sortedLeads,
      grouped,
      total: sortedLeads.length,
      counts: {
        discovery_non_presentato: grouped.discovery_non_presentato.length,
        demo_non_presentato: grouped.demo_non_presentato.length,
        demo_completata_non_chiusa: grouped.demo_completata_non_chiusa.length
      }
    };
  }

  private getFollowUpReason(opportunityStatus: string | null, daysSinceLastInteraction: number): string {
    switch (opportunityStatus) {
      case 'demo_completata_non_chiusa':
        return `È stata completata una demo ma l'opportunità non è ancora stata chiusa. È importante fare follow-up per finalizzare la vendita.`;
      case 'demo_non_presentato':
        return `Il lead non si è presentato alla demo programmata. Contatta per riprogrammare e capire le motivazioni.`;
      case 'discovery_non_presentato':
        return `Il lead non si è presentato alla chiamata di discovery. Ricontatta per riprogrammare e mantenere l'interesse.`;
      default:
        return 'Follow-up generico necessario per mantenere il contatto con il lead.';
    }
  }
}

export const storage = new DatabaseStorage();