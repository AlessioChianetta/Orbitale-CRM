import { pgTable, text, serial, integer, decimal, date, timestamp, boolean, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  nome_commerciale: text("nome_commerciale").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const dailyActivities = pgTable("daily_activities", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  data_attivita: date("data_attivita").notNull(),
  nome_commerciale: text("nome_commerciale").notNull(),
  numero_chiamate_effettuate: integer("numero_chiamate_effettuate").notNull().default(0),
  numero_risposte_ottenute: integer("numero_risposte_ottenute").notNull().default(0),
  numero_lead_contattati: integer("numero_lead_contattati").notNull().default(0),
  appuntamenti_fissati_oggi: integer("appuntamenti_fissati_oggi").notNull().default(0),
  appuntamenti_previsti_per_oggi: integer("appuntamenti_previsti_per_oggi").notNull().default(0),
  appuntamenti_completati_oggi: integer("appuntamenti_completati_oggi").notNull().default(0),
  appuntamenti_riprogrammati_oggi: integer("appuntamenti_riprogrammati_oggi").notNull().default(0),
  demo_fissate_oggi: integer("demo_fissate_oggi").notNull().default(0),
  demo_previste_per_oggi: integer("demo_previste_per_oggi").notNull().default(0),
  demo_completate_oggi: integer("demo_completate_oggi").notNull().default(0),
  demo_riprogrammate_oggi: integer("demo_riprogrammate_oggi").notNull().default(0),
  chiusure_effettuate_oggi: integer("chiusure_effettuate_oggi").notNull().default(0),
  valore_totale_chiusure_oggi: decimal("valore_totale_chiusure_oggi", { precision: 10, scale: 2 }).notNull().default("0"),
  minuti_totali_in_chiamata_oggi: integer("minuti_totali_in_chiamata_oggi").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const dailyGoals = pgTable("daily_goals", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  // Daily goals
  obiettivo_chiamate: integer("obiettivo_chiamate").notNull().default(0),
  obiettivo_appuntamenti: integer("obiettivo_appuntamenti").notNull().default(0),
  obiettivo_demo: integer("obiettivo_demo").notNull().default(0),
  obiettivo_chiusure: integer("obiettivo_chiusure").notNull().default(0),
  obiettivo_valore_chiusure: decimal("obiettivo_valore_chiusure", { precision: 10, scale: 2 }).notNull().default("0"),
  // Monthly goals
  obiettivo_chiamate_mensile: integer("obiettivo_chiamate_mensile").default(0),
  obiettivo_appuntamenti_mensile: integer("obiettivo_appuntamenti_mensile").default(0),
  obiettivo_demo_mensile: integer("obiettivo_demo_mensile").default(0),
  obiettivo_chiusure_mensile: integer("obiettivo_chiusure_mensile").default(0),
  obiettivo_valore_chiusure_mensile: decimal("obiettivo_valore_chiusure_mensile", { precision: 10, scale: 2 }).default("0"),
  // Annual goals
  obiettivo_chiamate_annuale: integer("obiettivo_chiamate_annuale").default(0),
  obiettivo_appuntamenti_annuale: integer("obiettivo_appuntamenti_annuale").default(0),
  obiettivo_demo_annuale: integer("obiettivo_demo_annuale").default(0),
  obiettivo_chiusure_annuale: integer("obiettivo_chiusure_annuale").default(0),
  obiettivo_valore_chiusure_annuale: decimal("obiettivo_valore_chiusure_annuale", { precision: 10, scale: 2 }).default("0"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const conversionRates = pgTable("conversion_rates", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  tasso_risposta_chiamate_perc: decimal("tasso_risposta_chiamate_perc", { precision: 5, scale: 2 }).notNull().default("0"),
  tasso_conversione_lead_appuntamento_perc: decimal("tasso_conversione_lead_appuntamento_perc", { precision: 5, scale: 2 }).notNull().default("0"),
  tasso_presentazione_appuntamenti_perc: decimal("tasso_presentazione_appuntamenti_perc", { precision: 5, scale: 2 }).notNull().default("0"),
  tasso_presentazione_demo_perc: decimal("tasso_presentazione_demo_perc", { precision: 5, scale: 2 }).notNull().default("0"),
  tasso_conversione_chiamata_appuntamento_perc: decimal("tasso_conversione_chiamata_appuntamento_perc", { precision: 5, scale: 2 }).notNull().default("0"),
  tasso_conversione_appuntamento_demo_perc: decimal("tasso_conversione_appuntamento_demo_perc", { precision: 5, scale: 2 }).notNull().default("0"),
  tasso_chiusura_demo_perc: decimal("tasso_chiusura_demo_perc", { precision: 5, scale: 2 }).notNull().default("0"),
  valore_medio_chiusura: decimal("valore_medio_chiusura", { precision: 10, scale: 2 }).notNull().default("0"),
  periodo_calcolo: text("periodo_calcolo").notNull(), // "storico" or "personalizzato"
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
});

export const insertDailyActivitySchema = createInsertSchema(dailyActivities).omit({
  id: true,
  createdAt: true,
});

export const insertDailyGoalsSchema = createInsertSchema(dailyGoals).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertConversionRatesSchema = createInsertSchema(conversionRates).omit({
  id: true,
  createdAt: true,
});

export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type DailyActivity = typeof dailyActivities.$inferSelect;
export type InsertDailyActivity = z.infer<typeof insertDailyActivitySchema>;
export type DailyGoals = typeof dailyGoals.$inferSelect;
export type InsertDailyGoals = z.infer<typeof insertDailyGoalsSchema>;
export type ConversionRates = typeof conversionRates.$inferSelect;
export type InsertConversionRates = z.infer<typeof insertConversionRatesSchema>;

// CRM Tables
export const leads = pgTable("leads", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  name: text("name").notNull(), // Nome della persona di contatto
  business_name: text("business_name"), // Nome del locale/business
  phone: text("phone"),
  email: text("email"),
  website: text("website"),
  address: text("address"),
  instagram: text("instagram"),
  facebook: text("facebook"),
  category: text("category"),
  review: text("review"),
  marketing: text("marketing"), // Campo per indicare il tipo di marketing
  
  // Campo JSON per memorizzare tutti i campi questionario dinamici
  questionnaire_data: jsonb("questionnaire_data"),
  
  created_at: timestamp("created_at").defaultNow(),
});

export const leadNotes = pgTable("lead_notes", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  lead_id: integer("lead_id").notNull(),
  type: text("type").notNull(), // 'note', 'call', 'opportunity', 'disco_demo'
  content: text("content").notNull(),
  call_answered: boolean("call_answered"),
  appointment_booked: boolean("appointment_booked"),
  
  // Opportunity management fields
  opportunity_status: text("opportunity_status"), // 'discovery_scheduled', 'discovery_rescheduled', 'discovery_no_show', 'demo_scheduled', 'demo_no_show', 'demo_rescheduled', 'closed', 'demo_followup'
  scheduled_date: timestamp("scheduled_date"),
  completed_date: timestamp("completed_date"),
  priority: text("priority").default("medium"), // 'low', 'medium', 'high'
  
  // Disco & Demo structured data fields
  disco_demo_data: jsonb("disco_demo_data"), // JSON object containing pain_points, problems, desires, objectives, etc.
  
  created_at: timestamp("created_at").defaultNow(),
  updated_at: timestamp("updated_at").defaultNow(),
});



// CRM Insert schemas
export const insertLeadSchema = createInsertSchema(leads).omit({
  id: true,
  created_at: true,
});

export const insertLeadNoteSchema = createInsertSchema(leadNotes).omit({
  id: true,
  created_at: true,
});

// CRM Types
export type InsertLead = z.infer<typeof insertLeadSchema>;
export type Lead = typeof leads.$inferSelect;

export type InsertLeadNote = z.infer<typeof insertLeadNoteSchema>;
export type LeadNote = typeof leadNotes.$inferSelect;

// Daily Activity Logs for tracking daily lead interactions
export const dailyActivityLogs = pgTable("daily_activity_logs", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  leadId: integer("lead_id").notNull().references(() => leads.id, { onDelete: "cascade" }),
  workingDate: date("working_date").notNull(),
  leadName: text("lead_name").notNull(),
  actionType: text("action_type").notNull(), // 'call_answered', 'call_no_answer', 'appointment_scheduled', 'opportunity_updated', etc.
  actionDescription: text("action_description").notNull(),
  previousStatus: text("previous_status"),
  newStatus: text("new_status"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertDailyActivityLogSchema = createInsertSchema(dailyActivityLogs).omit({
  id: true,
  createdAt: true,
});

export type DailyActivityLog = typeof dailyActivityLogs.$inferSelect;
export type InsertDailyActivityLog = z.infer<typeof insertDailyActivityLogSchema>;

// Custom Views
export const customViews = pgTable("custom_views", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  name: text("name").notNull(),
  description: text("description"),
  filters: jsonb("filters").notNull(),
  isDefault: boolean("is_default").default(false),
  prioritySystemEnabled: boolean("priority_system_enabled").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});

export const insertCustomViewSchema = createInsertSchema(customViews).omit({
  id: true,
  createdAt: true,
  updatedAt: true
});

export type CustomView = typeof customViews.$inferSelect;
export type InsertCustomView = z.infer<typeof insertCustomViewSchema>;

// Lead duplicates tracking table
export const leadDuplicates = pgTable("lead_duplicates", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  originalLeadId: integer("original_lead_id").notNull().references(() => leads.id),
  duplicateLeadId: integer("duplicate_lead_id").notNull().references(() => leads.id),
  matchType: text("match_type").notNull(), // 'phone', 'name', 'both'
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertLeadDuplicateSchema = createInsertSchema(leadDuplicates).omit({
  id: true,
  createdAt: true
});

export type LeadDuplicate = typeof leadDuplicates.$inferSelect;
export type InsertLeadDuplicate = z.infer<typeof insertLeadDuplicateSchema>;

// Lead reminders table
export const leadReminders = pgTable("lead_reminders", {
  id: serial("id").primaryKey(),
  leadId: integer("lead_id").notNull().references(() => leads.id, { onDelete: "cascade" }),
  userId: integer("user_id").notNull().references(() => users.id),
  title: text("title").notNull(),
  description: text("description"),
  reminderDate: timestamp("reminder_date").notNull(),
  reminderTime: text("reminder_time"), // HH:MM format
  priority: text("priority").notNull().default("medium"), // low, medium, high, urgent
  status: text("status").notNull().default("active"), // active, completed, snoozed, cancelled
  reminderType: text("reminder_type").notNull().default("general"), // general, call, meeting, follow_up, demo, closing
  snoozeUntil: timestamp("snooze_until"),
  completedAt: timestamp("completed_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertLeadReminderSchema = createInsertSchema(leadReminders).omit({
  id: true,
  createdAt: true,
  updatedAt: true
});

export type LeadReminder = typeof leadReminders.$inferSelect;
export type InsertLeadReminder = z.infer<typeof insertLeadReminderSchema>;
