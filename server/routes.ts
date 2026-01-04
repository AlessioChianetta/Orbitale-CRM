import type { Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertDailyActivitySchema, insertDailyGoalsSchema, insertConversionRatesSchema, insertLeadSchema, insertLeadNoteSchema, insertUserSchema, leadNotes, customViews, leads } from "@shared/schema";
import { db } from "./db";
import { eq, and, gte, lte, desc, sql, ilike, isNull, or } from "drizzle-orm";
import { z } from "zod";
import { format } from "date-fns";
import multer from "multer";
import fs from "fs";
import { importService } from "./import-service";
import bcrypt from "bcrypt";

// Configure multer for file uploads
const upload = multer({ dest: 'uploads/' });

// Type declarations for session
declare module 'express-session' {
  interface SessionData {
    userId?: number;
    username?: string;
  }
}

// Authentication middleware
function requireAuth(req: Request, res: Response, next: NextFunction) {
  if (!req.session.userId) {
    return res.status(401).json({ error: "Authentication required" });
  }
  next();
}

// Get current user middleware
function getCurrentUserId(req: Request): number {
  if (!req.session.userId) {
    throw new Error("User not authenticated");
  }
  return req.session.userId;
}

export async function registerRoutes(app: Express): Promise<Server> {
  const server = createServer(app);

  // Authentication endpoints
  app.post("/api/auth/register", async (req, res) => {
    try {
      // Validate input using Zod schema
      const validatedData = insertUserSchema.parse(req.body);
      
      // Check if user already exists
      const existingUser = await storage.getUserByUsername(validatedData.username);
      if (existingUser) {
        return res.status(400).json({ error: "Username already exists" });
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(validatedData.password, 10);
      
      // Create user
      const newUser = await storage.createUser({
        ...validatedData,
        password: hashedPassword
      });

      // Set session
      req.session.userId = newUser.id;
      req.session.username = newUser.username;

      res.json({ 
        success: true, 
        user: { 
          id: newUser.id, 
          username: newUser.username, 
          nome_commerciale: newUser.nome_commerciale 
        } 
      });
    } catch (error) {
      console.error('Registration error:', error);
      res.status(500).json({ error: "Failed to register user" });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const { username, password } = req.body;
      
      if (!username || !password) {
        return res.status(400).json({ error: "Username and password are required" });
      }

      // Get user by username
      const user = await storage.getUserByUsername(username);
      if (!user) {
        return res.status(401).json({ error: "Invalid credentials" });
      }

      // Verify password
      const isValidPassword = await bcrypt.compare(password, user.password);
      if (!isValidPassword) {
        return res.status(401).json({ error: "Invalid credentials" });
      }

      // Set session
      req.session.userId = user.id;
      req.session.username = user.username;

      res.json({ 
        success: true, 
        user: { 
          id: user.id, 
          username: user.username, 
          nome_commerciale: user.nome_commerciale 
        } 
      });
    } catch (error) {
      console.error('Login error:', error);
      res.status(500).json({ error: "Failed to login" });
    }
  });

  app.post("/api/auth/logout", (req, res) => {
    req.session.destroy((err) => {
      if (err) {
        return res.status(500).json({ error: "Failed to logout" });
      }
      res.json({ success: true });
    });
  });

  app.get("/api/auth/me", requireAuth, async (req, res) => {
    try {
      const userId = getCurrentUserId(req);
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      res.json({ 
        user: { 
          id: user.id, 
          username: user.username, 
          nome_commerciale: user.nome_commerciale 
        } 
      });
    } catch (error) {
      console.error('Get user error:', error);
      res.status(500).json({ error: "Failed to get user" });
    }
  });

  // Get daily activities for a user
  app.get("/api/activities", requireAuth, async (req, res) => {
    try {
      const userId = getCurrentUserId(req);
      const { startDate, endDate } = req.query;
      const activities = await storage.getDailyActivities(
        userId,
        startDate?.toString(),
        endDate?.toString()
      );
      res.json(activities);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch activities" });
    }
  });

  // Get daily activity by date
  app.get("/api/activities/:date", requireAuth, async (req, res) => {
    try {
      const userId = getCurrentUserId(req);
      const { date } = req.params;
      const activity = await storage.getDailyActivityByDate(userId, date);
      res.json(activity);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch activity" });
    }
  });

  // Create or update daily activity
  app.post("/api/activities", requireAuth, async (req, res) => {
    try {
      const userId = getCurrentUserId(req);
      const validatedData = insertDailyActivitySchema.parse({
        ...req.body,
        userId
      });

      // Check if activity exists for this date
      const existingActivity = await storage.getDailyActivityByDate(userId, validatedData.data_attivita);

      let activity;
      if (existingActivity) {
        activity = await storage.updateDailyActivity(existingActivity.id, userId, validatedData);
      } else {
        activity = await storage.createDailyActivity(validatedData);
      }

      res.json(activity);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: "Invalid data", details: error.errors });
      } else {
        res.status(500).json({ error: "Failed to save activity" });
      }
    }
  });

  // Get daily goals
  app.get("/api/goals", requireAuth, async (req, res) => {
    try {
      const userId = getCurrentUserId(req);
      const goals = await storage.getDailyGoals(userId);
      res.json(goals);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch goals" });
    }
  });

  // Create or update daily goals
  app.post("/api/goals", requireAuth, async (req, res) => {
    try {
      const userId = getCurrentUserId(req);
      const validatedData = insertDailyGoalsSchema.parse({
        ...req.body,
        userId
      });

      const existingGoals = await storage.getDailyGoals(userId);

      let goals;
      if (existingGoals) {
        goals = await storage.updateDailyGoals(userId, validatedData);
      } else {
        goals = await storage.createDailyGoals(validatedData);
      }

      res.json(goals);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: "Invalid data", details: error.errors });
      } else {
        res.status(500).json({ error: "Failed to save goals" });
      }
    }
  });

  // Get conversion rates
  app.get("/api/conversion-rates", requireAuth, async (req, res) => {
    try {
      const userId = getCurrentUserId(req);
      const rates = await storage.getConversionRates(userId);
      res.json(rates);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch conversion rates" });
    }
  });

  // Create or update conversion rates
  app.post("/api/conversion-rates", requireAuth, async (req, res) => {
    try {
      const userId = getCurrentUserId(req);
      const validatedData = insertConversionRatesSchema.parse({
        ...req.body,
        userId
      });

      const existingRates = await storage.getConversionRates(userId);

      let rates;
      if (existingRates) {
        rates = await storage.updateConversionRates(userId, validatedData);
      } else {
        rates = await storage.createConversionRates(validatedData);
      }

      res.json(rates);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: "Invalid data", details: error.errors });
      } else {
        res.status(500).json({ error: "Failed to save conversion rates" });
      }
    }
  });

  // Get metrics summary for dashboard
  app.get("/api/metrics/summary", requireAuth, async (req, res) => {
    try {
      const userId = getCurrentUserId(req);
      const today = new Date().toISOString().split('T')[0];

      // Get today's activity
      const todayActivity = await storage.getDailyActivityByDate(userId, today);

      // Get conversion rates
      const conversionRates = await storage.getConversionRates(userId);

      // Get goals
      const goals = await storage.getDailyGoals(userId);

      // Calculate metrics if we have today's activity
      let metrics = null;
      if (todayActivity) {
        metrics = calculateDailyMetrics(todayActivity);
      }

      res.json({
        today: todayActivity,
        conversionRates,
        goals,
        metrics
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch metrics summary" });
    }
  });

  // Calculate metrics from activity data
  app.post("/api/metrics/calculate", requireAuth, async (req, res) => {
    try {
      const userId = getCurrentUserId(req);
      const activity = req.body;
      const metrics = calculateDailyMetrics(activity);
      res.json(metrics);
    } catch (error) {
      res.status(500).json({ error: "Failed to calculate metrics" });
    }
  });

  // Calculate historical rates
  app.get("/api/metrics/historical", requireAuth, async (req, res) => {
    try {
      const userId = getCurrentUserId(req);
      const { startDate, endDate } = req.query;
      const activities = await storage.getDailyActivities(
        userId,
        startDate?.toString(),
        endDate?.toString()
      );

      if (activities.length === 0) {
        return res.json({
          tasso_risposta_chiamate_perc: 0,
          tasso_conversione_lead_appuntamento_perc: 0,
          tasso_presentazione_appuntamenti_perc: 0,
          tasso_presentazione_demo_perc: 0,
          tasso_conversione_chiamata_appuntamento_perc: 0,
          tasso_conversione_appuntamento_demo_perc: 0,
          tasso_chiusura_demo_perc: 0,
          valore_medio_chiusura: 0
        });
      }

      const rates = calculateHistoricalRates(activities);
      res.json(rates);
    } catch (error) {
      res.status(500).json({ error: "Failed to calculate historical rates" });
    }
  });

  // Get leads that need follow-up (demo completata non chiusa + no contact in 5+ days)
  app.get("/api/leads/follow-up", requireAuth, async (req, res) => {
    try {
      const userId = getCurrentUserId(req);
      const followUpLeads = await storage.getLeadsNeedingFollowUp(userId);
      res.json(followUpLeads);
    } catch (error) {
      console.error("Follow-up leads fetch error:", error);
      res.status(500).json({ error: "Failed to fetch follow-up leads" });
    }
  });

  // Calculate projections
  app.post("/api/projections/calculate", requireAuth, async (req, res) => {
    try {
      const userId = getCurrentUserId(req);
      const { rates } = req.body;
      const projections = calculateProjections(rates);
      res.json(projections);
    } catch (error) {
      res.status(500).json({ error: "Failed to calculate projections" });
    }
  });

  // Calculate planning requirements
  app.post("/api/planning/calculate", requireAuth, async (req, res) => {
    try {
      const userId = getCurrentUserId(req);
      const { targetRevenue, avgClosureValue, rates, period, use_historical_rates } = req.body;
      console.log("Planning calculation request:", { targetRevenue, avgClosureValue, rates, period, use_historical_rates });

      // Manual calculation since calculateRequiredActivities might not be available
      const target = parseFloat(targetRevenue);
      const avgValue = parseFloat(avgClosureValue);

      // Calculate daily targets based on working days
      const workingDaysMap = {
        weekly: 5,   // 5 working days per week
        monthly: 22, // ~22 working days per month  
        yearly: 220  // ~220 working days per year (22 * 10 months)
      };

      const workingDays = workingDaysMap[period as keyof typeof workingDaysMap] || 1;

      if (!target || !avgValue) {
        return res.status(400).json({ error: "Invalid target revenue or average closure value" });
      }

      // Calculate required closures
      const requiredClosures = Math.ceil(target / avgValue);

      // Use conversion rates - either historical or custom
      let conversionRates;
      if (use_historical_rates) {
        // Calculate historical rates from activities (same as projections)
        const activities = await storage.getDailyActivities(userId);
        if (activities.length === 0) {
          return res.status(400).json({ error: "No historical activity data found. Please add some daily activities first." });
        }
        conversionRates = calculateHistoricalRates(activities);
      } else {
        conversionRates = rates;
      }

      // Use conversion rates to calculate backwards (following the complete funnel)
      const closureRate = parseFloat(conversionRates.tasso_chiusura_demo_perc) / 100 || 0.1;
      const demoShowRate = parseFloat(conversionRates.tasso_presentazione_demo_perc) / 100 || 0.5;
      const appointmentDemoRate = parseFloat(conversionRates.tasso_conversione_appuntamento_demo_perc) / 100 || 0.9;
      const appointmentShowRate = parseFloat(conversionRates.tasso_presentazione_appuntamenti_perc) / 100 || 0.8;
      const responseRate = parseFloat(conversionRates.tasso_risposta_chiamate_perc) / 100 || 0.6;
      const leadConversionRate = parseFloat(conversionRates.tasso_conversione_lead_appuntamento_perc) / 100 || 0.1;

      const requiredDemosCompleted = Math.ceil(requiredClosures / closureRate);
      const requiredDemosScheduled = Math.ceil(requiredDemosCompleted / demoShowRate);
      const requiredAppointmentsCompleted = Math.ceil(requiredDemosScheduled / appointmentDemoRate);
      const requiredAppointments = Math.ceil(requiredAppointmentsCompleted / appointmentShowRate);
      const requiredCalls = Math.ceil(requiredAppointments / leadConversionRate);

      const result = {
        periode: period,
        target_revenue: target,
        required_closures: requiredClosures,
        required_demos: requiredDemosScheduled,
        required_appointments: requiredAppointments,
        required_calls: requiredCalls,
        daily: {
          closures: Math.max(1, Math.ceil(requiredClosures / workingDays)),
          demos: Math.max(1, Math.ceil(requiredDemosScheduled / workingDays)),
          appointments: Math.max(1, Math.ceil(requiredAppointments / workingDays)),
          calls: Math.max(1, Math.ceil(requiredCalls / workingDays))
        }
      };

      console.log("Planning calculation result:", result);
      res.json(result);
    } catch (error) {
      console.error("Planning calculation error:", error);
      res.status(500).json({ error: "Failed to calculate planning requirements", details: (error as Error).message });
    }
  });

  // Reports endpoints
  app.get("/api/reports/daily", requireAuth, async (req, res) => {
    try {
      const userId = getCurrentUserId(req);
      const { date } = req.query;
      const reportDate = date ? date.toString() : format(new Date(), "yyyy-MM-dd");

      console.log("Fetching daily report for date:", reportDate);

      const activity = await storage.getDailyActivityByDate(userId, reportDate);
      const goals = await storage.getDailyGoals(userId);

      console.log("Activity found:", !!activity);
      console.log("Goals found:", !!goals);

      if (!activity) {
        return res.json({
          date: reportDate,
          activity: null,
          goals,
          performance: {
            goals_achieved: false,
            completion_rate: 0,
            response_rate: "0.0",
            appointment_show_rate: "0.0", 
            closure_rate: "0.0"
          }
        });
      }

      // Calculate basic performance metrics manually with safe parsing
      const responseRate = activity.numero_chiamate_effettuate > 0 
        ? (activity.numero_risposte_ottenute / activity.numero_chiamate_effettuate) * 100 
        : 0;
      const appointmentShowRate = activity.appuntamenti_previsti_per_oggi > 0 
        ? (activity.appuntamenti_completati_oggi / activity.appuntamenti_previsti_per_oggi) * 100 
        : 0;
      const closureRate = activity.demo_completate_oggi > 0 
        ? (activity.chiusure_effettuate_oggi / activity.demo_completate_oggi) * 100 
        : 0;

      const goalsAchieved = goals ? {
        calls: activity.numero_chiamate_effettuate >= goals.obiettivo_chiamate,
        appointments: activity.appuntamenti_fissati_oggi >= goals.obiettivo_appuntamenti,
        demos: activity.demo_completate_oggi >= goals.obiettivo_demo,
        closures: activity.chiusure_effettuate_oggi >= goals.obiettivo_chiusure,
        revenue: parseFloat(activity.valore_totale_chiusure_oggi || "0") >= parseFloat(goals.obiettivo_valore_chiusure || "0")
      } : {};

      const totalGoals = Object.keys(goalsAchieved).length;
      const achievedGoals = Object.values(goalsAchieved).filter(Boolean).length;
      const completionRate = totalGoals > 0 ? (achievedGoals / totalGoals) * 100 : 0;

      const result = {
        date: reportDate,
        activity,
        goals,
        performance: {
          goals_achieved: goalsAchieved,
          completion_rate: completionRate,
          achieved_count: achievedGoals,
          total_goals: totalGoals,
          response_rate: responseRate.toFixed(1),
          appointment_show_rate: appointmentShowRate.toFixed(1),
          closure_rate: closureRate.toFixed(1)
        }
      };

      console.log("Successfully generated daily report");
      res.json(result);
    } catch (error) {
      console.error("Daily report error:", error);
      res.status(500).json({ error: "Failed to generate daily report", details: (error as Error).message });
    }
  });

  app.get("/api/reports/weekly", requireAuth, async (req, res) => {
    try {
      const userId = getCurrentUserId(req);
      const { startDate } = req.query;

      let weekStart: string;
      if (startDate) {
        weekStart = startDate.toString();
      } else {
        const today = new Date();
        const monday = new Date(today.setDate(today.getDate() - today.getDay() + 1));
        weekStart = format(monday, "yyyy-MM-dd");
      }

      const weekEnd = format(new Date(new Date(weekStart).getTime() + 6 * 24 * 60 * 60 * 1000), "yyyy-MM-dd");

      const activities = await storage.getDailyActivities(userId, weekStart, weekEnd);
      const goals = await storage.getDailyGoals(userId);

      const weeklyTotals = activities.reduce((acc, activity) => ({
        calls: acc.calls + activity.numero_chiamate_effettuate,
        responses: acc.responses + activity.numero_risposte_ottenute,
        leads: acc.leads + activity.numero_lead_contattati,
        appointments_set: acc.appointments_set + activity.appuntamenti_fissati_oggi,
        appointments_completed: acc.appointments_completed + activity.appuntamenti_completati_oggi,
        appointments_scheduled: acc.appointments_scheduled + activity.appuntamenti_previsti_per_oggi,
        appointments_rescheduled: acc.appointments_rescheduled + activity.appuntamenti_riprogrammati_oggi,
        demos_scheduled: acc.demos_scheduled + activity.demo_fissate_oggi,
        demos_completed: acc.demos_completed + activity.demo_completate_oggi,
        demos_planned: acc.demos_planned + activity.demo_previste_per_oggi,
        demos_rescheduled: acc.demos_rescheduled + activity.demo_riprogrammate_oggi,
        closures: acc.closures + activity.chiusure_effettuate_oggi,
        revenue: acc.revenue + parseFloat(activity.valore_totale_chiusure_oggi),
        call_time: acc.call_time + activity.minuti_totali_in_chiamata_oggi
      }), {
        calls: 0, responses: 0, leads: 0, appointments_set: 0,
        appointments_completed: 0, appointments_scheduled: 0, appointments_rescheduled: 0,
        demos_scheduled: 0, demos_completed: 0, demos_planned: 0, demos_rescheduled: 0,
        closures: 0, revenue: 0, call_time: 0
      });

      const weeklyGoals = goals ? {
        calls: goals.obiettivo_chiamate * 5,
        appointments: goals.obiettivo_appuntamenti * 5,
        demos: goals.obiettivo_demo * 5,
        closures: goals.obiettivo_chiusure * 5,
        revenue: parseFloat(goals.obiettivo_valore_chiusure) * 5
      } : null;

      res.json({
        period: { start: weekStart, end: weekEnd },
        activities,
        totals: weeklyTotals,
        goals: weeklyGoals,
        working_days: activities.length,
        avg_per_day: activities.length > 0 ? {
          calls: Math.round(weeklyTotals.calls / activities.length),
          revenue: Math.round(weeklyTotals.revenue / activities.length)
        } : null
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to generate weekly report" });
    }
  });

  app.get("/api/reports/monthly", requireAuth, async (req, res) => {
    try {
      const userId = getCurrentUserId(req);
      const { month, year } = req.query;

      const currentDate = new Date();
      const targetYear = year ? parseInt(year.toString()) : currentDate.getFullYear();
      const targetMonth = month ? parseInt(month.toString()) - 1 : currentDate.getMonth();

      const monthStart = format(new Date(targetYear, targetMonth, 1), "yyyy-MM-dd");
      const monthEnd = format(new Date(targetYear, targetMonth + 1, 0), "yyyy-MM-dd");

      const activities = await storage.getDailyActivities(userId, monthStart, monthEnd);

      const monthlyTotals = activities.reduce((acc, activity) => ({
        calls: acc.calls + activity.numero_chiamate_effettuate,
        responses: acc.responses + activity.numero_risposte_ottenute,
        leads: acc.leads + activity.numero_lead_contattati,
        appointments_set: acc.appointments_set + activity.appuntamenti_fissati_oggi,
        appointments_completed: acc.appointments_completed + activity.appuntamenti_completati_oggi,
        appointments_scheduled: acc.appointments_scheduled + activity.appuntamenti_previsti_per_oggi,
        appointments_rescheduled: acc.appointments_rescheduled + activity.appuntamenti_riprogrammati_oggi,
        demos_scheduled: acc.demos_scheduled + activity.demo_fissate_oggi,
        demos_completed: acc.demos_completed + activity.demo_completate_oggi,
        demos_planned: acc.demos_planned + activity.demo_previste_per_oggi,
        demos_rescheduled: acc.demos_rescheduled + activity.demo_riprogrammate_oggi,
        closures: acc.closures + activity.chiusure_effettuate_oggi,
        revenue: acc.revenue + parseFloat(activity.valore_totale_chiusure_oggi),
        call_time: acc.call_time + activity.minuti_totali_in_chiamata_oggi
      }), {
        calls: 0, responses: 0, leads: 0, appointments_set: 0,
        appointments_completed: 0, appointments_scheduled: 0, appointments_rescheduled: 0,
        demos_scheduled: 0, demos_completed: 0, demos_planned: 0, demos_rescheduled: 0,
        closures: 0, revenue: 0, call_time: 0
      });

      res.json({
        period: { 
          month: targetMonth + 1, 
          year: targetYear, 
          start: monthStart, 
          end: monthEnd 
        },
        activities,
        totals: monthlyTotals,
        working_days: activities.length,
        avg_per_day: activities.length > 0 ? {
          calls: Math.round(monthlyTotals.calls / activities.length),
          revenue: Math.round(monthlyTotals.revenue / activities.length),
          closures: Math.round(monthlyTotals.closures / activities.length)
        } : null
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to generate monthly report" });
    }
  });

  app.get("/api/reports/yearly", requireAuth, async (req, res) => {
    try {
      const userId = getCurrentUserId(req);
      const { year } = req.query;

      const targetYear = year ? parseInt(year.toString()) : new Date().getFullYear();
      const yearStart = `${targetYear}-01-01`;
      const yearEnd = `${targetYear}-12-31`;

      const activities = await storage.getDailyActivities(userId, yearStart, yearEnd);

      const yearlyTotals = activities.reduce((acc, activity) => ({
        calls: acc.calls + activity.numero_chiamate_effettuate,
        responses: acc.responses + activity.numero_risposte_ottenute,
        leads: acc.leads + activity.numero_lead_contattati,
        appointments_set: acc.appointments_set + activity.appuntamenti_fissati_oggi,
        appointments_completed: acc.appointments_completed + activity.appuntamenti_completati_oggi,
        appointments_scheduled: acc.appointments_scheduled + activity.appuntamenti_previsti_per_oggi,
        appointments_rescheduled: acc.appointments_rescheduled + activity.appuntamenti_riprogrammati_oggi,
        demos_scheduled: acc.demos_scheduled + activity.demo_fissate_oggi,
        demos_completed: acc.demos_completed + activity.demo_completate_oggi,
        demos_planned: acc.demos_planned + activity.demo_previste_per_oggi,
        demos_rescheduled: acc.demos_rescheduled + activity.demo_riprogrammate_oggi,
        closures: acc.closures + activity.chiusure_effettuate_oggi,
        revenue: acc.revenue + parseFloat(activity.valore_totale_chiusure_oggi),
        call_time: acc.call_time + activity.minuti_totali_in_chiamata_oggi
      }), {
        calls: 0, responses: 0, leads: 0, appointments_set: 0,
        appointments_completed: 0, appointments_scheduled: 0, appointments_rescheduled: 0,
        demos_scheduled: 0, demos_completed: 0, demos_planned: 0, demos_rescheduled: 0,
        closures: 0, revenue: 0, call_time: 0
      });

      res.json({
        year: targetYear,
        period: { start: yearStart, end: yearEnd },
        activities,
        totals: yearlyTotals,
        working_days: activities.length,
        avg_per_month: {
          calls: Math.round(yearlyTotals.calls / 12),
          revenue: Math.round(yearlyTotals.revenue / 12),
          closures: Math.round(yearlyTotals.closures / 12)
        }
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to generate yearly report" });
    }
  });

  // CRM API Routes

  // GET /api/leads/categories - Get unique categories for the current user's leads (USER SPECIFIC)
  app.get('/api/leads/categories', requireAuth, async (req, res) => {
    try {
      const userId = getCurrentUserId(req);
      const leads = await storage.getAllLeads(userId);
      
      // Extract unique categories from user's leads
      const categoriesSet = new Set<string>();
      leads.forEach(lead => {
        if (lead.category && lead.category.trim()) {
          categoriesSet.add(lead.category.trim());
        }
      });
      
      const categories = Array.from(categoriesSet).sort();
      res.json(categories);
    } catch (error) {
      console.error("Error fetching categories:", error);
      res.status(500).json({ error: "Failed to fetch categories" });
    }
  });

  // GET /api/leads - Get all leads with optional search (USER SPECIFIC)
  app.get('/api/leads', requireAuth, async (req, res) => {
    try {
      const userId = getCurrentUserId(req);
      const { search } = req.query;

      // Use storage method to ensure proper userId filtering
      let allUserLeads = await storage.getAllLeads(userId);
      
      // Sort by creation date (newest first) for consistent UX
      allUserLeads.sort((a, b) => new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime());

      if (search && typeof search === 'string') {
        const searchTerm = search.toLowerCase();
        console.log(`🔍 Searching leads for user ${userId}: "${search}"`);
        
        allUserLeads = allUserLeads.filter(lead => 
          (lead.name && lead.name.toLowerCase().includes(searchTerm)) ||
          (lead.phone && lead.phone.toLowerCase().includes(searchTerm)) ||
          (lead.email && lead.email.toLowerCase().includes(searchTerm)) ||
          (lead.category && lead.category.toLowerCase().includes(searchTerm)) ||
          (lead.business_name && lead.business_name.toLowerCase().includes(searchTerm)) ||
          (lead.website && lead.website.toLowerCase().includes(searchTerm)) ||
          (lead.address && lead.address.toLowerCase().includes(searchTerm))
        );
        
        console.log(`📊 Search "${search}" returned ${allUserLeads.length} results for user ${userId}`);
        if (search.includes('@')) {
          const emailMatches = allUserLeads.filter(lead => lead.email && lead.email.toLowerCase().includes(searchTerm));
          console.log(`📧 Email matches for "${search}":`, emailMatches.length);
        }
      }
      
      res.json(allUserLeads);
    } catch (error) {
      console.error('Error fetching leads:', error);
      res.status(500).json({ error: 'Failed to fetch leads' });
    }
  });

  // Create new lead (USER SPECIFIC)
  app.post("/api/leads", requireAuth, async (req, res) => {
    try {
      const userId = getCurrentUserId(req);
      const { viewId, userId: clientUserId, ...leadData } = req.body;
      
      // SECURITY: Explicitly remove any userId from client and enforce server userId
      delete leadData.userId; // Extra safety
      const leadDataWithUser = { ...leadData, userId };
      const parsedLeadData = insertLeadSchema.parse(leadDataWithUser);
      const newLead = await storage.createLead(parsedLeadData);

      // Se è stata specificata una vista, verifica che il lead rispetti i filtri
      if (viewId && viewId !== 0) {
        const view = await storage.getCustomView(viewId, userId);
        if (view) {
          // Log dell'associazione con la vista
          console.log(`Lead ${newLead.name} creato per l'utente ${userId} nella vista: ${view.name}`);
        }
      }

      res.status(201).json(newLead);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid lead data", details: error.errors });
      }
      console.error("Error creating lead:", error);
      res.status(500).json({ error: "Failed to create lead" });
    }
  });

  // Update existing lead (USER SPECIFIC)
  app.put("/api/leads/:id", requireAuth, async (req, res) => {
    try {
      const userId = getCurrentUserId(req);
      const leadId = parseInt(req.params.id);
      
      // First check if the lead belongs to the user
      const existingLead = await storage.getLeadById(leadId, userId);
      if (!existingLead) {
        return res.status(404).json({ error: "Lead not found or access denied" });
      }

      // SECURITY: Remove any userId from client request and enforce server userId  
      const { userId: clientUserId, ...updateData } = req.body;
      delete updateData.userId; // Extra safety
      const leadDataWithUser = { ...updateData, userId };
      const parsedLeadData = insertLeadSchema.parse(leadDataWithUser);
      const updatedLead = await storage.updateLead(leadId, userId, parsedLeadData);
      
      if (!updatedLead) {
        return res.status(404).json({ error: "Lead not found" });
      }

      console.log(`📝 User ${userId} updated lead ${leadId}: ${updatedLead.name}`);
      res.json(updatedLead);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid lead data", details: error.errors });
      }
      console.error("Error updating lead:", error);
      res.status(500).json({ error: "Failed to update lead" });
    }
  });

  // Get specific lead with notes
  app.get("/api/leads/:id", requireAuth, async (req, res) => {
    try {
      const userId = getCurrentUserId(req);
      const leadId = parseInt(req.params.id);
      const lead = await storage.getLeadById(leadId, userId);
      if (!lead) {
        return res.status(404).json({ error: "Lead not found" });
      }

      const notes = await storage.getLeadNotes(leadId, userId);
      res.json({ ...lead, notes });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch lead" });
    }
  });

  // Add note, call, opportunity or disco_demo to lead
  app.post("/api/leads/:id/notes", requireAuth, async (req, res) => {
    try {
      const userId = getCurrentUserId(req);
      const leadId = parseInt(req.params.id);
      const { 
        type, 
        content, 
        call_answered, 
        appointment_booked,
        opportunity_status,
        scheduled_date,
        priority,
        disco_demo_data
      } = req.body;

      const noteData = insertLeadNoteSchema.parse({
        lead_id: leadId,
        type,
        content,
        call_answered: type === 'call' ? call_answered : null,
        appointment_booked: type === 'call' ? appointment_booked : null,
        opportunity_status: type === 'opportunity' ? opportunity_status : null,
        scheduled_date: scheduled_date ? new Date(scheduled_date) : null,
        priority: priority || 'medium',
        disco_demo_data: type === 'disco_demo' ? disco_demo_data : null,
        userId
      });

      const note = await storage.createLeadNote(noteData);

      // Log the activity automatically
      const lead = await storage.getLeadById(leadId, userId);
      if (lead) {
        // Use working date from request body or default to today
        const workingDate = req.body.working_date || new Date().toISOString().split('T')[0];
        let actionDescription = "";
        let actionType = "";

        if (type === 'call') {
          if (call_answered === true) {
            actionDescription = appointment_booked === true ? 
              "Chiamata risposta - Appuntamento fissato" : 
              "Chiamata risposta - Nessun appuntamento";
            actionType = appointment_booked === true ? 'call_answered_appointment' : 'call_answered';
          } else if (call_answered === false) {
            actionDescription = "Chiamata non risposta";
            actionType = 'call_no_answer';
          } else {
            actionDescription = "Chiamata effettuata";
            actionType = 'call_made';
          }
        } else if (type === 'opportunity') {
          const statusLabels: Record<string, string> = {
            'discovery_scheduled': 'Discovery Programmata',
            'discovery_rescheduled': 'Discovery Rischedulata', 
            'discovery_no_show': 'Discovery Non Presentato',
            'demo_scheduled': 'Demo Programmata',
            'demo_no_show': 'Demo Non Presentato',
            'demo_rescheduled': 'Demo Rischedulata',
            'demo_followup': 'Demo Follow-up',
            'closed': 'Chiusura'
          };

          const statusLabel = statusLabels[opportunity_status] || opportunity_status;
          actionDescription = `Nuova opportunità: ${statusLabel}`;
          actionType = 'opportunity_created';
        } else if (type === 'note') {
          actionDescription = "Nota aggiunta";
          actionType = 'note_added';
        } else if (type === 'disco_demo') {
          actionDescription = "Discovery & Demo completata";
          actionType = 'disco_demo_added';
        }

        if (actionDescription) {
          await storage.createDailyActivityLog({
            userId,
            leadId: leadId,
            workingDate: workingDate,
            leadName: lead.name,
            actionType,
            actionDescription,
            previousStatus: null,
            newStatus: opportunity_status || null,
          });
        }
      }

      res.json(note);
    } catch (error) {
      console.error("Note creation error:", error);
      res.status(500).json({ error: "Failed to add activity" });
    }
  });

  // Update lead
  app.patch("/api/leads/:id", requireAuth, async (req, res) => {
    try {
      const userId = getCurrentUserId(req);
      const leadId = parseInt(req.params.id);
      const updates = req.body;

      console.log(`Updating lead ${leadId} with data:`, updates);

      const updatedLead = await storage.updateLead(leadId, userId, updates);
      if (!updatedLead) {
        return res.status(404).json({ error: "Lead not found" });
      }

      console.log(`Lead ${leadId} updated successfully:`, updatedLead);
      res.json(updatedLead);
    } catch (error) {
      console.error("Lead update error:", error);
      res.status(500).json({ error: "Failed to update lead" });
    }
  });

  // Delete lead
  app.delete("/api/leads/:id", requireAuth, async (req, res) => {
    try {
      const userId = getCurrentUserId(req);
      const leadId = parseInt(req.params.id);

      const success = await storage.deleteLead(leadId, userId);
      if (!success) {
        return res.status(404).json({ error: "Lead not found" });
      }

      res.json({ message: "Lead deleted successfully" });
    } catch (error) {
      console.error("Lead deletion error:", error);
      res.status(500).json({ error: "Failed to delete lead" });
    }
  });

  // Real-time leads preview based on filters
  app.post("/api/leads/preview", requireAuth, async (req, res) => {
    try {
      const { filters } = req.body;
      const userId = getCurrentUserId(req);

      console.log('Preview endpoint received filters:', filters);

      if (!filters || Object.keys(filters).length === 0) {
        return res.json([]);
      }

      // Clean filters - remove empty values like the real system does
      const cleanFilters = Object.fromEntries(
        Object.entries(filters).filter(([_, value]) => 
          value !== "" && value !== undefined && value !== false
        )
      );

      console.log('Preview using clean filters:', cleanFilters);

      // Use the same filter logic as getLeadsByView but pass filters directly
      const filteredLeads = await storage.getLeadsByView(userId, cleanFilters);

      // Return a simplified preview (max 50 leads for performance)
      const previewLeads = filteredLeads.slice(0, 50).map(lead => ({
        id: lead.id,
        name: lead.name,
        email: lead.email,
        phone: lead.phone,
        category: lead.category,
        marketing: lead.marketing,
        created_at: lead.created_at
      }));

      console.log(`Preview returning ${previewLeads.length} leads`);
      res.json(previewLeads);
    } catch (error) {
      console.error("Leads preview error:", error);
      res.status(500).json({ error: "Failed to fetch leads preview" });
    }
  });

  // Get all opportunities with lead information
  app.get("/api/opportunities", requireAuth, async (req, res) => {
    try {
      const userId = getCurrentUserId(req);
      const opportunities = await storage.getAllOpportunities(userId);
      res.json(opportunities);
    } catch (error) {
      console.error("Opportunities fetch error:", error);
      res.status(500).json({ error: "Failed to fetch opportunities" });
    }
  });

  // Update opportunity status and priority
  app.patch("/api/opportunities/:id", requireAuth, async (req, res) => {
    try {
      const userId = getCurrentUserId(req);
      const opportunityId = parseInt(req.params.id);
      const { opportunity_status, priority } = req.body;

      // Get current opportunity state before updating
      const allNotes = await db.select().from(leadNotes).where(eq(leadNotes.id, opportunityId));
      const currentOpportunity = allNotes[0];

      const updated = await storage.updateOpportunity(opportunityId, userId, {        opportunity_status,
        priority
      });

      if (!updated) {
        return res.status(404).json({ error: "Opportunity not found" });
      }

      // Log the activity change
      if (currentOpportunity) {
        const lead = await storage.getLeadById(updated.lead_id, getCurrentUserId(req));
        if (lead) {
          // Use working date from request body or default to today
          const workingDate = req.body.working_date || new Date().toISOString().split('T')[0];

          let actionDescription = "";
          if (opportunity_status && opportunity_status !== currentOpportunity.opportunity_status) {
            const statusLabels: Record<string, string> = {
              'discovery_programmata': 'Discovery Programmata',
              'discovery_completata': 'Discovery Completata',
              'discovery_rischedulata': 'Discovery Rischedulata', 
              'discovery_non_presentato': 'Discovery Non Presentato',
              'demo_programmata': 'Demo Programmata',
              'demo_completata_non_chiusa': 'Demo Completata Non Chiusa',
              'demo_non_presentato': 'Demo Non Presentato',
              'demo_rischedulata': 'Demo Rischedulata',
              'demo_follow_up': 'Demo Follow-up',
              'chiusura': 'Chiusura'
            };

            const oldLabel = statusLabels[currentOpportunity.opportunity_status || ''] || currentOpportunity.opportunity_status;
            const newLabel = statusLabels[opportunity_status] || opportunity_status;
            actionDescription = `Stato cambiato: ${oldLabel} → ${newLabel}`;
          }

          if (priority && priority !== currentOpportunity.priority) {
            const priorityLabels = { 'low': 'Bassa', 'medium': 'Media', 'high': 'Alta' };
            const oldPriority = priorityLabels[currentOpportunity.priority as keyof typeof priorityLabels] || currentOpportunity.priority;
            const newPriority = priorityLabels[priority as keyof typeof priorityLabels] || priority;

            if (actionDescription) {
              actionDescription += `, Priorità: ${oldPriority} → ${newPriority}`;
            } else {
              actionDescription = `Priorità cambiata: ${oldPriority} → ${newPriority}`;
            }
          }

          if (actionDescription) {
            await storage.createDailyActivityLog({
              userId: getCurrentUserId(req),
              leadId: updated.lead_id,
              workingDate: workingDate,
              leadName: lead.name,
              actionType: 'opportunity_updated',
              actionDescription,
              previousStatus: currentOpportunity.opportunity_status,
              newStatus: opportunity_status || currentOpportunity.opportunity_status,
            });
          }
        }
      }

      res.json(updated);
    } catch (error) {
      console.error("Opportunity update error:", error);
      res.status(500).json({ error: "Failed to update opportunity" });
    }
  });

  // Get opportunities by status
  app.get("/api/opportunities/by-status", requireAuth, async (req, res) => {
    try {
      const userId = getCurrentUserId(req);
      const { status, date } = req.query;

      let conditions = [
        eq(leadNotes.type, 'opportunity'),
        eq(leadNotes.userId, userId) // Add user filter
      ];

      if (status) {
        conditions.push(eq(leadNotes.opportunity_status, status as string));
      }

      if (date) {
        const targetDate = new Date(date as string);
        const startOfDay = new Date(targetDate.setHours(0, 0, 0, 0));
        const endOfDay = new Date(targetDate.setHours(23, 59, 59, 999));

        const dateCondition = and(
          gte(leadNotes.scheduled_date, startOfDay),
          lte(leadNotes.scheduled_date, endOfDay)
        );
        if (dateCondition) {
          conditions.push(dateCondition);
        }
      }

      const opportunities = await db.select()
        .from(leadNotes)
        .where(and(...conditions))
        .orderBy(desc(leadNotes.created_at));

      res.json(opportunities);
    } catch (error) {
      console.error("Error fetching opportunities:", error);
      res.status(500).json({ error: "Failed to fetch opportunities" });
    }
  });

  // Legacy endpoint with proper auth and user filtering
  app.get("/api/opportunities/legacy", requireAuth, async (req, res) => {
    try {
      const userId = getCurrentUserId(req);
      const { status, date } = req.query;

      let conditions = [
        eq(leadNotes.type, 'opportunity'),
        eq(leadNotes.userId, userId) // CRITICAL: Filter by authenticated user
      ];

      if (status) {
        conditions.push(eq(leadNotes.opportunity_status, status as string));
      }

      if (date) {
        const targetDate = new Date(date as string);
        const startOfDay = new Date(targetDate.setHours(0, 0, 0, 0));
        const endOfDay = new Date(targetDate.setHours(23, 59, 59, 999));

        const dateCondition = and(
          gte(leadNotes.scheduled_date, startOfDay),
          lte(leadNotes.scheduled_date, endOfDay)
        );
        if (dateCondition) {
          conditions.push(dateCondition);
        }
      }

      const opportunities = await db.select()
        .from(leadNotes)
        .where(and(...conditions))
        .orderBy(desc(leadNotes.created_at));

      res.json(opportunities);
    } catch (error) {
      console.error("Error fetching opportunities:", error);
      res.status(500).json({ error: "Failed to fetch opportunities" });
    }
  });

  // Update note or call
  app.patch("/api/notes/:id", requireAuth, async (req, res) => {
    try {
      const userId = getCurrentUserId(req);
      const noteId = parseInt(req.params.id);
      const { content, call_answered } = req.body;

      if (!content || content.trim() === '') {
        return res.status(400).json({ error: "Content is required" });
      }

      const updateData: any = {
        content: content.trim(),
        updated_at: new Date()
      };

      if (call_answered !== undefined) {
        updateData.call_answered = call_answered;
      }

      const [updatedNote] = await db
        .update(leadNotes)
        .set(updateData)
        .where(and(eq(leadNotes.id, noteId), eq(leadNotes.userId, userId))) // CRITICAL: User scoping
        .returning();

      if (!updatedNote) {
        return res.status(404).json({ error: "Note not found or access denied" });
      }

      res.json(updatedNote);
    } catch (error) {
      console.error("Error updating note:", error);
      res.status(500).json({ error: "Failed to update note" });
    }
  });

  // Delete note or call
  app.delete("/api/notes/:id", requireAuth, async (req, res) => {
    try {
      const userId = getCurrentUserId(req);
      const noteId = parseInt(req.params.id);

      const [deletedNote] = await db
        .delete(leadNotes)
        .where(and(eq(leadNotes.id, noteId), eq(leadNotes.userId, userId))) // CRITICAL: User scoping
        .returning();

      if (!deletedNote) {
        return res.status(404).json({ error: "Note not found or access denied" });
      }

      res.json({ message: "Note deleted successfully" });
    } catch (error) {
      console.error("Error deleting note:", error);
      res.status(500).json({ error: "Failed to delete note" });
    }
  });

  // Get daily activity logs for a specific working date
  app.get("/api/daily-activity-logs/:date", requireAuth, async (req, res) => {
    try {
      const userId = getCurrentUserId(req);
      const workingDate = req.params.date;

      console.log(`📋 Fetching daily activity logs for user ${userId} on ${workingDate}`);
      const logs = await storage.getDailyActivityLogs(userId, workingDate);
      console.log(`📋 Found ${logs.length} activity logs for ${workingDate}:`, logs.map(log => ({
        id: log.id,
        actionType: log.actionType,
        actionDescription: log.actionDescription,
        leadName: log.leadName
      })));
      res.json(logs);
    } catch (error) {
      console.error("Daily activity logs fetch error:", error);
      res.status(500).json({ error: "Failed to fetch daily activity logs" });
    }
  });

  // Calculate daily metrics from activity logs
  app.get("/api/daily-metrics/:date", requireAuth, async (req, res) => {
    try {
      const userId = getCurrentUserId(req);
      const workingDate = req.params.date;

      const logs = await storage.getDailyActivityLogs(userId, workingDate);

      // Initialize metrics
      const metrics = {
        chiamate_effettuate: 0,
        risposte_ottenute: 0,
        lead_contattati: new Set(),
        appuntamenti_fissati_oggi: 0,
        appuntamenti_previsti_oggi: 0,
        appuntamenti_completati: 0,
        appuntamenti_riprogrammati: 0,
        demo_fissate_oggi: 0,
        demo_previste_oggi: 0,
        demo_completate: 0,
        demo_riprogrammate: 0,
        chiusure_effettuate: 0,
        valore_totale_chiusure: 0,
        minuti_in_chiamata: 0
      };

      // Analyze activity logs to calculate metrics
      logs.forEach(log => {
        switch (log.actionType) {
          case 'call_made':
          case 'call_answered':
          case 'call_answered_appointment':
          case 'call_no_answer':
            metrics.chiamate_effettuate++;
            metrics.lead_contattati.add(log.leadId);
            // Assume average call duration of 5 minutes for now
            metrics.minuti_in_chiamata += 5;

            // Check if call was answered
            if (log.actionType === 'call_answered' || log.actionType === 'call_answered_appointment') {
              metrics.risposte_ottenute++;
            }

            // Check if appointment was booked
            if (log.actionType === 'call_answered_appointment') {
              metrics.appuntamenti_fissati_oggi++;
            }
            break;

          case 'opportunity_created':
            if (log.newStatus === 'discovery_scheduled' || log.newStatus === 'discovery_programmata') {
              metrics.appuntamenti_fissati_oggi++;
            } else if (log.newStatus === 'demo_scheduled' || log.newStatus === 'demo_programmata') {
              metrics.demo_fissate_oggi++;
            }
            break;

          case 'opportunity_updated':
            if (log.newStatus === 'discovery_scheduled' || log.newStatus === 'discovery_programmata') {
              if (log.previousStatus !== 'discovery_scheduled' && log.previousStatus !== 'discovery_programmata') {
                metrics.appuntamenti_fissati_oggi++;
              }
            } else if (log.newStatus === 'discovery_rescheduled' || log.newStatus === 'discovery_rischedulata') {
              metrics.appuntamenti_riprogrammati++;
            } else if (log.newStatus === 'demo_scheduled' || log.newStatus === 'demo_programmata') {
              if (log.previousStatus !== 'demo_scheduled' && log.previousStatus !== 'demo_programmata') {
                metrics.demo_fissate_oggi++;
              }
            } else if (log.newStatus === 'demo_rescheduled' || log.newStatus === 'demo_rischedulata') {
              metrics.demo_riprogrammate++;
            } else if (log.newStatus === 'closed' || log.newStatus === 'chiusura') {
              metrics.chiusure_effettuate++;
              // Assume average deal value of 1500€ for now
              metrics.valore_totale_chiusure += 1500;
            }
            break;
        }
      });

      res.json({
        chiamate_effettuate: metrics.chiamate_effettuate,
        risposte_ottenute: metrics.risposte_ottenute,
        lead_contattati: metrics.lead_contattati.size,
        appuntamenti_fissati_oggi: metrics.appuntamenti_fissati_oggi,
        appuntamenti_previsti_oggi: metrics.appuntamenti_previsti_oggi,
        appuntamenti_completati: metrics.appuntamenti_completati,
        appuntamenti_riprogrammati: metrics.appuntamenti_riprogrammati,
        demo_fissate_oggi: metrics.demo_fissate_oggi,
        demo_previste_oggi: metrics.demo_previste_oggi,
        demo_completate: metrics.demo_completate,
        demo_riprogrammate: metrics.demo_riprogrammate,
        chiusure_effettuate: metrics.chiusure_effettuate,
        valore_totale_chiusure: metrics.valore_totale_chiusure,
        minuti_in_chiamata: metrics.minuti_in_chiamata
      });
    } catch (error) {
      console.error("Daily metrics calculation error:", error);
      res.status(500).json({ error: "Failed to calculate daily metrics" });
    }
  });

  // Import CSV leads (USER SPECIFIC)
  app.post("/api/leads/import", requireAuth, upload.single('csvFile'), async (req, res) => {
    try {
      const userId = getCurrentUserId(req);
      
      if (!req.file) {
        return res.status(400).json({ error: "No CSV file provided" });
      }

      const csvContent = fs.readFileSync(req.file.path, 'utf-8');
      const lines = csvContent.split('\n').filter(line => line.trim());

      if (lines.length < 2) {
        return res.status(400).json({ error: "CSV file must have header and at least one data row" });
      }

      // Robust CSV parser that handles quoted fields properly
      const parseCSVRow = (row: string): string[] => {
        const result: string[] = [];
        let current = '';
        let inQuotes = false;
        let i = 0;

        while (i < row.length) {
          const char = row[i];

          if (char === '"') {
            if (inQuotes) {
              // Check if this is an escaped quote
              if (i + 1 < row.length && row[i + 1] === '"') {
                current += '"';
                i += 2; // Skip both quotes
                continue;
              } else {
                // End of quoted field
                inQuotes = false;
              }
            } else {
              // Start of quoted field
              inQuotes = true;
            }
          } else if ((char === ',' || char === '\t') && !inQuotes) {
            // Field separator outside quotes
            result.push(current.trim());
            current = '';
          } else {
            current += char;
          }
          i++;
        }

        // Add the last field
        result.push(current.trim());

        // Return the parsed fields as strings
        return result;
      };

      const headers = parseCSVRow(lines[0]);
      const leads = [];

      for (let i = 1; i < lines.length; i++) {
        const line = lines[i].trim();
        if (!line) continue;

        const values = parseCSVRow(line);
        const leadData = {
          name: values[0] || '',
          business_name: values[1] && values[1] !== '' ? values[1] : null,
          phone: values[2] && values[2] !== '' ? values[2] : null,
          email: values[3] && values[3] !== '' ? values[3] : null,
          website: values[4] && values[4] !== '' ? values[4] : null,
          address: values[5] && values[5] !== '' ? values[5] : null,
          instagram: values[6] && values[6] !== '' ? values[6] : null,
          facebook: values[7] && values[7] !== '' ? values[7] : null,
          category: values[8] && values[8] !== '' ? values[8] : null,
          review: values[9] && values[9] !== '' ? values[9] : null,
          userId: userId // SECURITY: Assign lead to authenticated user
        };

        if (leadData.name) {
          leads.push(leadData);
        }
      }

      // Check for duplicates (USER SPECIFIC)
      const { duplicates, unique } = await storage.checkDuplicateLeads(leads, userId);

      // Handle duplicates based on strategy (default to skip)
      const duplicateStrategy = req.body?.duplicateStrategy || 'skip';
      let leadsToCreate = unique;
      let skippedCount = duplicates.length;
      let updatedCount = 0;

      if (duplicateStrategy === 'update' && duplicates.length > 0) {
        // Update existing leads with new data
        for (const dup of duplicates) {
          const leadToUpdate = dup.lead;
          const existingLead = dup.matches[0].existingLead;

          await storage.updateLead(existingLead.id, userId, {
            business_name: leadToUpdate.business_name || existingLead.business_name,
            phone: leadToUpdate.phone || existingLead.phone,
            email: leadToUpdate.email || existingLead.email,
            website: leadToUpdate.website || existingLead.website,
            address: leadToUpdate.address || existingLead.address,
            instagram: leadToUpdate.instagram || existingLead.instagram,
            facebook: leadToUpdate.facebook || existingLead.facebook,
            category: leadToUpdate.category || existingLead.category,
            review: leadToUpdate.review || existingLead.review
          });
          updatedCount++;
        }
        skippedCount = 0;
      } else if (duplicateStrategy === 'create') {
        // Create duplicates anyway
        leadsToCreate = [...unique, ...duplicates.map(d => d.lead)];
        skippedCount = 0;
      }

      // Create new leads
      const createdLeads = leadsToCreate.length > 0 
        ? await storage.createMultipleLeads(leadsToCreate)
        : [];

      // Clean up uploaded file
      fs.unlinkSync(req.file.path);

      res.json({ 
        message: `Import completato: ${createdLeads.length} nuovi lead creati${
          updatedCount > 0 ? `, ${updatedCount} lead aggiornati` : ''
        }${skippedCount > 0 ? `, ${skippedCount} duplicati saltati` : ''}`,
        created: createdLeads.length,
        updated: updatedCount,
        skipped: skippedCount,
        duplicates: duplicates.map(d => ({
          lead: d.lead,
          matches: d.matches.map((m: any) => ({
            id: m.existingLead.id,
            name: m.existingLead.name,
            phone: m.existingLead.phone,
            matchType: m.matchType
          }))
        }))
      });
    } catch (error) {
      console.error("CSV import error:", error);
      res.status(500).json({ error: "Failed to import CSV" });
    }
  });

  // Custom Views API Routes

  // Get all custom views for user con cache ottimizzata
  app.get('/api/custom-views', requireAuth, async (req, res) => {
    try {
      const userId = getCurrentUserId(req);

      // Set cache headers per 5 minuti
      res.set('Cache-Control', 'public, max-age=300');

      const views = await db
        .select()
        .from(customViews)
        .where(eq(customViews.userId, userId))
        .orderBy(customViews.name);

      console.log(`📊 Found ${views.length} custom views for user ${userId}`);

      // Pre-calcola conteggi per viste frequentemente usate
      const viewsWithCounts = await Promise.all(
        views.map(async (view) => {
          try {
            // Solo per viste con filtri semplici per evitare rallentamenti
            if (view.filters && Object.keys(view.filters).length <= 2) {
              const leadCount = await getFilteredLeadsCount(view.filters, userId);
              return { ...view, leadCount };
            }
            return view;
          } catch (error) {
            console.error(`Error calculating count for view ${view.id}:`, error);
            return view;
          }
        })
      );

      res.json(viewsWithCounts);
    } catch (error) {
      console.error('Error fetching custom views:', error);
      res.status(500).json({ error: 'Failed to fetch custom views' });
    }
  });

  // Get single custom view
  app.get("/api/custom-views/:id", requireAuth, async (req, res) => {
    try {
      const viewId = parseInt(req.params.id);
      const userId = getCurrentUserId(req);
      
      // Use storage method instead of direct DB query to avoid compilation issues
      const view = await storage.getCustomView(viewId, userId);

      if (!view) {
        return res.status(404).json({ error: "Custom view not found" });
      }

      console.log(`📋 Retrieved custom view: ${view.name}`);
      res.json(view);
    } catch (error) {
      console.error("Error fetching custom view:", error);
      res.status(500).json({ error: "Failed to fetch custom view" });
    }
  });

  // Create custom view
  app.post("/api/custom-views", requireAuth, async (req, res) => {
    try {
      const userId = getCurrentUserId(req);
      const { name, description, filters, isDefault, prioritySystemEnabled } = req.body;

      const view = await storage.createCustomView({
        userId,
        name,
        description,
        filters,
        isDefault: isDefault || false,
        prioritySystemEnabled: prioritySystemEnabled || false
      });

      res.json(view);
    } catch (error) {
      console.error("Error creating custom view:", error);
      res.status(500).json({ error: "Failed to create custom view" });
    }
  });

  // Update custom view
  app.put("/api/custom-views/:id", requireAuth, async (req, res) => {
    try {
      const userId = getCurrentUserId(req);
      const viewId = parseInt(req.params.id);
      const { name, description, filters, isDefault, prioritySystemEnabled } = req.body;

      const view = await storage.updateCustomView(viewId, userId, {
        userId,
        name,
        description,
        filters,
        isDefault: isDefault || false,
        prioritySystemEnabled: prioritySystemEnabled || false
      });
      res.json(view);
    } catch (error) {
      console.error("Error updating custom view:", error);
      res.status(500).json({ error: "Failed to update custom view" });
    }
  });

  // Delete custom view
  app.delete("/api/custom-views/:id", requireAuth, async (req, res) => {
    try {
      const viewId = parseInt(req.params.id);
      const userId = getCurrentUserId(req);
      const deleted = await storage.deleteCustomView(viewId, userId);

      if (!deleted) {
        return res.status(404).json({ error: "Custom view not found" });
      }

      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting custom view:", error);
      res.status(500).json({ error: "Failed to delete custom view" });
    }
  });

  // Priority calculation algorithm for hot leads ready for discovery calls
  async function calculateLeadPriority(lead: any): Promise<number> {
    let score = 0;
    
    try {
      // 1. Lead with answered calls but no appointments (highest priority +50)
      const callNotes = await db.select()
        .from(leadNotes)
        .where(and(
          eq(leadNotes.lead_id, lead.id),
          eq(leadNotes.type, 'call')
        ))
        .orderBy(desc(leadNotes.created_at));
      
      const answeredCalls = callNotes.filter(note => note.call_answered === true && note.appointment_booked === false);
      const hasAppointments = callNotes.some(note => note.appointment_booked === true);
      
      if (answeredCalls.length > 0 && !hasAppointments) {
        score += 50; // Hot lead that answered but hasn't scheduled yet
      }
      
      // 2. Time since last call (0-30 points based on optimal timing)
      if (callNotes.length > 0 && callNotes[0].created_at) {
        const lastCallDate = new Date(callNotes[0].created_at);
        const daysSinceLastCall = Math.floor((Date.now() - lastCallDate.getTime()) / (1000 * 60 * 60 * 24));
        
        if (daysSinceLastCall >= 2 && daysSinceLastCall <= 7) {
          score += 30; // Optimal timing for follow-up
        } else if (daysSinceLastCall >= 1 && daysSinceLastCall <= 10) {
          score += 20; // Good timing
        } else if (daysSinceLastCall >= 11 && daysSinceLastCall <= 14) {
          score += 10; // Still reasonable
        }
        // No points for same day (too soon) or > 14 days (might be cold)
      } else {
        score += 15; // Never contacted - moderate priority
      }
      
      // 3. Contact completeness (+20 for phone AND email)
      if (lead.phone && lead.email && lead.phone.trim() !== '' && lead.email.trim() !== '') {
        score += 20;
      } else if (lead.phone && lead.phone.trim() !== '') {
        score += 10; // At least phone available
      }
      
      // 4. No active opportunities (+25 - fresh lead ready for discovery)
      const opportunities = await db.select()
        .from(leadNotes)
        .where(and(
          eq(leadNotes.lead_id, lead.id),
          eq(leadNotes.type, 'opportunity'),
          sql`${leadNotes.opportunity_status} NOT IN ('chiusura', 'demo_completata_non_chiusa')`
        ));
      
      if (opportunities.length === 0) {
        score += 25; // No active opportunities - ready for discovery
      }
      
      // 5. Recent notes showing interest (+15)
      const recentNotes = await db.select()
        .from(leadNotes)
        .where(and(
          eq(leadNotes.lead_id, lead.id),
          gte(leadNotes.created_at, new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)) // Last 7 days
        ));
      
      if (recentNotes.length > 0) {
        score += 15; // Recent activity indicates engagement
      }
      
      // Bonus: Multiple answered calls (engagement indicator)
      if (answeredCalls.length > 1) {
        score += 10; // Shows consistent engagement
      }
      
    } catch (error) {
      console.error(`Error calculating priority for lead ${lead.id}:`, error);
    }
    
    return Math.max(0, Math.min(140, score)); // Cap between 0-140
  }

  function getPriorityReason(score: number): string {
    if (score >= 80) {
      return "🔥 Lead caldissimo - Pronto per discovery call";
    } else if (score >= 60) {
      return "🌟 Lead interessato - Ottimo per contatto";
    } else if (score >= 40) {
      return "👍 Lead promettente - Buon candidato";
    } else if (score >= 20) {
      return "📞 Lead da contattare - Timing giusto";
    } else {
      return "🆕 Lead nuovo - Primo contatto";
    }
  }

  // Get prioritized leads for a custom view
  app.get("/api/custom-views/:id/prioritized-leads", requireAuth, async (req, res) => {
    try {
      const viewId = parseInt(req.params.id);
      const userId = getCurrentUserId(req);
      
      // Get the custom view
      const view = await storage.getCustomView(viewId, userId);
      if (!view) {
        return res.status(404).json({ error: "Custom view not found" });
      }
      
      // Check if priority system is enabled for this view
      if (!view.prioritySystemEnabled) {
        return res.status(400).json({ error: "Priority system is not enabled for this view" });
      }
      
      // Get leads for this view using existing filtering logic
      const filteredLeads = await storage.getLeadsByView(userId, view.filters);
      
      // Calculate priority scores for each lead
      const prioritizedLeads = await Promise.all(
        filteredLeads.map(async (lead) => {
          const priorityScore = await calculateLeadPriority(lead);
          return {
            ...lead,
            priorityScore,
            priorityReason: getPriorityReason(priorityScore)
          };
        })
      );
      
      // Sort by priority score (highest first)
      prioritizedLeads.sort((a, b) => b.priorityScore - a.priorityScore);
      
      console.log(`🎯 Returning ${prioritizedLeads.length} prioritized leads for view ${viewId}`);
      res.json(prioritizedLeads);
      
    } catch (error) {
      console.error("Error fetching prioritized leads:", error);
      res.status(500).json({ error: "Failed to fetch prioritized leads" });
    }
  });

  // Reminder management routes
  app.post("/api/reminders", requireAuth, async (req, res) => {
    try {
      const userId = getCurrentUserId(req);
      const reminderData = {
        ...req.body,
        userId
      };

      const reminder = await storage.createReminder(reminderData);

      // Add timeline entry for reminder creation
      if (reminder.leadId) {
        const lead = await storage.getLeadById(reminder.leadId, userId);
        if (lead) {
          // Always use today's date for timeline logging, regardless of when the reminder is scheduled
          const workingDate = new Date().toISOString().split('T')[0];

          const reminderTypeLabels: Record<string, string> = {
            'general': 'Generale',
            'call': 'Chiamata',
            'meeting': 'Appuntamento',
            'follow_up': 'Follow-up',
            'demo': 'Demo',
            'closing': 'Chiusura'
          };

          const priorityLabels: Record<string, string> = {
            'low': 'Bassa',
            'medium': 'Media',
            'high': 'Alta',
            'urgent': 'Urgente'
          };

          const typeLabel = reminderTypeLabels[reminder.reminderType] || reminder.reminderType;
          const priorityLabel = priorityLabels[reminder.priority] || reminder.priority;

          const reminderDateFormatted = new Date(reminder.reminderDate).toLocaleDateString('it-IT');
          const timeInfo = reminder.reminderTime ? ` alle ${reminder.reminderTime}` : '';

          const actionDescription = `Reminder creato: ${reminder.title} - ${typeLabel} per ${reminderDateFormatted}${timeInfo} (Priorità: ${priorityLabel})`;

          console.log('Creating timeline entry for reminder:', {
            userId: userId,
            leadId: reminder.leadId,
            workingDate: workingDate,
            leadName: lead.name,
            actionDescription
          });

          await storage.createDailyActivityLog({
            userId: userId,
            leadId: reminder.leadId,
            workingDate: workingDate,
            leadName: lead.name,
            actionType: 'reminder_created',
            actionDescription,
            previousStatus: null,
            newStatus: null,
          });
        }
      }

      res.json(reminder);
    } catch (error) {
      console.error("Error creating reminder:", error);
      res.status(500).json({ error: "Failed to create reminder" });
    }
  });

  app.get("/api/reminders", requireAuth, async (req, res) => {
    try {
      const userId = getCurrentUserId(req);
      const leadId = req.query.leadId ? parseInt(req.query.leadId as string) : undefined;

      const reminders = await storage.getReminders(userId, leadId);
      res.json(reminders);
    } catch (error) {
      console.error("Error fetching reminders:", error);
      res.status(500).json({ error: "Failed to fetch reminders" });
    }
  });

  app.get("/api/reminders/active", requireAuth, async (req, res) => {
    try {
      const userId = getCurrentUserId(req);
      const activeReminders = await storage.getActiveReminders(userId);
      res.json(activeReminders);
    } catch (error) {
      console.error("Error fetching active reminders:", error);
      res.status(500).json({ error: "Failed to fetch active reminders" });
    }
  });

  app.patch("/api/reminders/:id", requireAuth, async (req, res) => {
    try {
      const reminderId = parseInt(req.params.id);
      const userId = getCurrentUserId(req);
      const updates = req.body;

      const updatedReminder = await storage.updateReminder(reminderId, userId, updates);
      res.json(updatedReminder);
    } catch (error) {
      console.error("Error updating reminder:", error);
      res.status(500).json({ error: "Failed to update reminder" });
    }
  });

  app.post("/api/reminders/leads/counts", requireAuth, async (req, res) => {
    try {
      const userId = getCurrentUserId(req);
      const { leadIds } = req.body;

      if (!Array.isArray(leadIds)) {
        return res.status(400).json({ error: "leadIds must be an array" });
      }

      const reminderCounts = await storage.getLeadReminderCounts(userId, leadIds);
      res.json(reminderCounts);
    } catch (error) {
      console.error("Error fetching lead reminder counts:", error);
      res.status(500).json({ error: "Failed to fetch reminder counts" });
    }
  });

  app.delete("/api/reminders/:id", requireAuth, async (req, res) => {
    try {
      const reminderId = parseInt(req.params.id);
      const userId = getCurrentUserId(req);
      const deleted = await storage.deleteReminder(reminderId, userId);

      if (!deleted) {
        return res.status(404).json({ error: "Reminder not found" });
      }

      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting reminder:", error);
      res.status(500).json({ error: "Failed to delete reminder" });
    }
  });

  // Get leads for a specific custom view con cache ottimizzata
  app.get('/api/custom-views/:id/leads', requireAuth, async (req, res) => {
    try {
      const viewId = parseInt(req.params.id);
      const userId = getCurrentUserId(req);

      // Handle predefined views
      if (req.params.id === 'uncontacted' || req.params.id === 'opportunities' || req.params.id === 'recent') {
        return handlePredefinedViews(req.params.id, res, userId);
      }

      // Set cache headers per 2 minuti
      res.set('Cache-Control', 'public, max-age=120');

      // Get the view first con cache
      const view = await db
        .select()
        .from(customViews)
        .where(and(eq(customViews.id, viewId), eq(customViews.userId, userId)))
        .limit(1);

      if (!view[0]) {
        return res.status(404).json({ error: 'View not found' });
      }

      console.log(`🔍 Loading leads for view: ${view[0].name}`);

      // Ottimizzazione: esegui query con limite iniziale per performance
      const startTime = Date.now();
      const filteredLeads = await storage.getLeadsByView(userId, view[0].filters);
      const endTime = Date.now();

      console.log(`⚡ View leads loaded in ${endTime - startTime}ms - Found ${filteredLeads.length} leads`);

      res.json(filteredLeads);
    } catch (error) {
      console.error('❌ Error fetching view leads:', error);
      res.status(500).json({ error: 'Failed to fetch view leads' });
    }
  });

  // Get lead counts for predefined views
  app.get("/api/leads/counts", requireAuth, async (req, res) => {
    try {
      const userId = getCurrentUserId(req);

      // Get total leads count
      const totalResult = await db.select({ count: sql<number>`count(*)` }).from(leads).where(eq(leads.userId, userId));
      const total = totalResult[0]?.count || 0;

      // Get uncontacted leads (no calls)
      const uncontactedResult = await db
        .select({ count: sql<number>`count(distinct ${leads.id})` })
        .from(leads)
        .leftJoin(leadNotes, and(
          eq(leadNotes.lead_id, leads.id),
          eq(leadNotes.type, 'call'),
          eq(leadNotes.userId, userId)
        ))
        .where(and(
          eq(leads.userId, userId),
          isNull(leadNotes.id)
        ));
      const uncontacted = uncontactedResult[0]?.count || 0;

      // Get leads with active opportunities
      const opportunitiesResult = await db
        .select({ count: sql<number>`count(distinct ${leads.id})` })
        .from(leads)
        .innerJoin(leadNotes, eq(leadNotes.lead_id, leads.id))
        .where(and(
          eq(leads.userId, userId),
          eq(leadNotes.userId, userId),
          eq(leadNotes.type, 'opportunity'),
          sql`${leadNotes.opportunity_status} NOT IN ('chiusura', 'demo_completata_non_chiusa')`
        ));
      const opportunities = opportunitiesResult[0]?.count || 0;

      // Get recent leads (contacted in last 7 days)
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

      const recentResult = await db
        .select({ count: sql<number>`count(distinct ${leads.id})` })
        .from(leads)
        .innerJoin(leadNotes, eq(leadNotes.lead_id, leads.id))
        .where(and(
          eq(leads.userId, userId),
          eq(leadNotes.userId, userId),
          eq(leadNotes.type, 'call'),
          gte(leadNotes.created_at, sevenDaysAgo)
        ));
      const recent = recentResult[0]?.count || 0;

      res.json({
        total,
        uncontacted,
        opportunities,
        recent
      });
    } catch (error) {
      console.error("Error fetching lead counts:", error);
      res.status(500).json({ error: "Failed to fetch lead counts" });
    }
  });

  // Handle predefined views
  async function handlePredefinedViews(viewType: string, res: any, userId: number) {
    try {
      let result: any[] = [];

      switch (viewType) {
        case 'uncontacted':
          result = await db.select().from(leads)
            .leftJoin(leadNotes, and(
              eq(leadNotes.lead_id, leads.id),
              eq(leadNotes.type, 'call')
            ))
            .where(and(
              eq(leads.userId, userId),
              isNull(leadNotes.id)
            ))
            .orderBy(desc(leads.created_at));
          break;

        case 'opportunities':
          result = await db.select().from(leads)
            .innerJoin(leadNotes, eq(leadNotes.lead_id, leads.id))
            .where(and(
              eq(leads.userId, userId),
              eq(leadNotes.type, 'opportunity'),
              sql`${leadNotes.opportunity_status} NOT IN ('chiusura', 'demo_completata_non_chiusa')`
            ))
            .orderBy(desc(leads.created_at));
          break;

        case 'recent':
          const sevenDaysAgo = new Date();
          sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
          result = await db.select().from(leads)
            .innerJoin(leadNotes, eq(leadNotes.lead_id, leads.id))
            .where(and(
              eq(leads.userId, userId),
              eq(leadNotes.type, 'call'),
              gte(leadNotes.created_at, sevenDaysAgo)
            ))
            .orderBy(desc(leads.created_at));
          break;

        default:
          return res.status(404).json({ error: 'Unknown predefined view' });
      }

      // Extract leads from joined results
      const leadsList = result.map((row: any) => {
        if (row.leads) {
          return row.leads;
        }
        // Handle direct lead objects
        return {
          id: row.id,
          name: row.name,
          business_name: row.business_name,
          phone: row.phone,
          email: row.email,
          website: row.website,
          address: row.address,
          instagram: row.instagram,
          facebook: row.facebook,
          category: row.category,
          review: row.review,
          marketing: row.marketing,
          questionnaire_data: row.questionnaire_data,
          created_at: row.created_at
        };
      });

      // Remove duplicates if any
      const uniqueLeads = leadsList.filter((lead, index, self) => 
        index === self.findIndex(l => l.id === lead.id)
      );

      console.log(`📊 Predefined view '${viewType}' returned ${uniqueLeads.length} leads`);
      res.json(uniqueLeads);
    } catch (error) {
      console.error(`Error in predefined view '${viewType}':`, error);
      res.status(500).json({ error: `Failed to fetch ${viewType} leads` });
    }
  }

  // Import Service API Routes

  // Start import service
  app.post("/api/import/start", async (req, res) => {
    try {
      await importService.startPolling();
      res.json({ message: "Import service started successfully" });
    } catch (error) {
      console.error("Error starting import service:", error);
      res.status(500).json({ error: "Failed to start import service" });
    }
  });

  // Stop import service
  app.post("/api/import/stop", async (req, res) => {
    try {
      importService.stopPolling();
      res.json({ message: "Import service stopped successfully" });
    } catch (error) {
      console.error("Error stopping import service:", error);
      res.status(500).json({ error: "Failed to stop import service" });
    }
  });

  // Manual import trigger
  app.post("/api/import/manual", async (req, res) => {
    try {
      const result = await importService.importLeads();
      res.json({
        message: "Manual import completed",
        ...result
      });
    } catch (error) {
      console.error("Error in manual import:", error);
      res.status(500).json({ error: "Failed to execute manual import" });
    }
  });

  // Get import service stats
  app.get("/api/import/stats", async (req, res) => {
    try {
      const stats = await importService.getImportStats();
      res.json(stats);
    } catch (error) {
      console.error("Error fetching import stats:", error);
      res.status(500).json({ error: "Failed to fetch import stats" });
    }
  });

  // Start import service automatically when server starts
  setTimeout(async () => {
    try {
      await importService.startPolling();
      console.log("🔄 Auto-started import service");
    } catch (error) {
      console.error("❌ Failed to auto-start import service:", error);
    }
  }, 5000); // Wait 5 seconds after server start

  return server;
}

function calculateHistoricalRates(activities: any[]) {
  const totals = activities.reduce((acc, activity) => ({
    calls: acc.calls + activity.numero_chiamate_effettuate,
    responses: acc.responses + activity.numero_risposte_ottenute,
    leads: acc.leads + activity.numero_lead_contattati,
    appointments_set: acc.appointments_set + activity.appuntamenti_fissati_oggi,
    appointments_completed: acc.appointments_completed + activity.appuntamenti_completati_oggi,
    demos_scheduled: acc.demos_scheduled + activity.demo_fissate_oggi,
    demos_completed: acc.demos_completed + activity.demo_completate_oggi,
    closures: acc.closures + activity.chiusure_effettuate_oggi,
    revenue: acc.revenue + parseFloat(activity.valore_totale_chiusure_oggi)
  }), {
    calls: 0, responses: 0, leads: 0, appointments_set: 0,
    appointments_completed: 0, demos_scheduled: 0, demos_completed: 0,
    closures: 0, revenue: 0
  });

  // Usa SOLO i tassi calcolati dai dati storici effettivi
  return {
    tasso_risposta_chiamate_perc: totals.calls > 0 ? 
      ((totals.responses / totals.calls) * 100).toFixed(2) : "0.00",
    tasso_conversione_lead_appuntamento_perc: totals.leads > 0 ? 
      ((totals.appointments_set / totals.leads) * 100).toFixed(2) : "0.00",
    tasso_presentazione_appuntamenti_perc: totals.appointments_set > 0 ? 
      ((totals.appointments_completed / totals.appointments_set) * 100).toFixed(2) : "0.00",
    tasso_presentazione_demo_perc: totals.demos_scheduled > 0 ? 
      ((totals.demos_completed / totals.demos_scheduled) * 100).toFixed(2) : "0.00",
    tasso_conversione_chiamata_appuntamento_perc: totals.calls > 0 ? 
      ((totals.appointments_set / totals.calls) * 100).toFixed(2) : "0.00",
    tasso_conversione_appuntamento_demo_perc: totals.appointments_completed > 0 ? 
      ((totals.demos_scheduled / totals.appointments_completed) * 100).toFixed(2) : "0.00",
    tasso_chiusura_demo_perc: totals.demos_completed > 0 ? 
      ((totals.closures / totals.demos_completed) * 100).toFixed(2) : "0.00",
    valore_medio_chiusura: totals.closures > 0 ? 
      (totals.revenue / totals.closures).toFixed(2) : "0.00"
  };
}

function calculateDailyMetrics(activity: any) {
  return {
    tasso_risposta_chiamate_perc: activity.numero_chiamate_effettuate > 0 ? 
      ((activity.numero_risposte_ottenute / activity.numero_chiamate_effettuate) * 100).toFixed(2) : "0.00",
    tasso_conversione_lead_appuntamento_perc: activity.numero_lead_contattati > 0 ? 
      ((activity.appuntamenti_fissati_oggi / activity.numero_lead_contattati) * 100).toFixed(2) : "0.00",
    tasso_presentazione_appuntamenti_perc: activity.appuntamenti_previsti_per_oggi > 0 ? 
      ((activity.appuntamenti_completati_oggi / activity.appuntamenti_previsti_per_oggi) * 100).toFixed(2) : "0.00",
    tasso_presentazione_demo_perc: activity.demo_previste_per_oggi > 0 ? 
      ((activity.demo_completate_oggi / activity.demo_previste_per_oggi) * 100).toFixed(2) : "0.00",
    tasso_conversione_chiamata_appuntamento_perc: activity.numero_chiamate_effettuate > 0 ? 
      ((activity.appuntamenti_fissati_oggi / activity.numero_chiamate_effettuate) * 100).toFixed(2) : "0.00",
    tasso_conversione_appuntamento_demo_perc: activity.appuntamenti_completati_oggi > 0 ? 
      ((activity.demo_fissate_oggi / activity.appuntamenti_completati_oggi) * 100).toFixed(2) : "0.00",
    tasso_chiusura_demo_perc: activity.demo_completate_oggi > 0 ? 
      ((activity.chiusure_effettuate_oggi / activity.demo_completate_oggi) * 100).toFixed(2) : "0.00",
    valore_medio_chiusura: activity.chiusure_effettuate_oggi > 0 ? 
      (parseFloat(activity.valore_totale_chiusure_oggi) / activity.chiusure_effettuate_oggi).toFixed(2) : "0.00"
  };
}

function calculateProjections(rates: any) {
  const avgDailyRevenue = parseFloat(rates.valore_medio_chiusura) * parseFloat(rates.tasso_chiusura_demo_perc) / 100;

  return {
    weekly: (avgDailyRevenue * 7).toFixed(2),
    monthly: (avgDailyRevenue * 30).toFixed(2),
    yearly: (avgDailyRevenue * 365).toFixed(2)
  };
}

function calculateRequiredActivities(targetRevenue: number, avgClosureValue: number, rates: any, period: string) {
  let periodMultiplier = 1;
  if (period === "weekly") periodMultiplier = 7;
  else if (period === "monthly") periodMultiplier = 30;
  else if (period === "yearly") periodMultiplier = 365;

  const dailyTarget = targetRevenue / periodMultiplier;
  const requiredClosures = Math.ceil(dailyTarget / avgClosureValue);

  const demoCloseRate = parseFloat(rates.tasso_chiusura_demo_perc) / 100;
  const requiredDemos = demoCloseRate > 0 ? Math.ceil(requiredClosures / demoCloseRate) : 0;

  const appointmentDemoRate = parseFloat(rates.tasso_conversione_appuntamento_demo_perc) / 100;
  const requiredAppointments = appointmentDemoRate > 0 ? Math.ceil(requiredDemos / appointmentDemoRate) : 0;

  const callAppointmentRate = parseFloat(rates.tasso_conversione_chiamata_appuntamento_perc) / 100;
  const requiredCalls = callAppointmentRate > 0 ? Math.ceil(requiredAppointments / callAppointmentRate) : 0;

  return {
    periode: period,
    target_revenue: targetRevenue,
    required_closures: requiredClosures * periodMultiplier,
    required_demos: requiredDemos * periodMultiplier,
    required_appointments: requiredAppointments * periodMultiplier,
    required_calls: requiredCalls * periodMultiplier,
    daily: {
      closures: requiredClosures,
      demos: requiredDemos,
      appointments: requiredAppointments,
      calls: requiredCalls
    }
  };
}

// Helper function per conteggi filtrati
async function getFilteredLeadsCount(filters: any, userId: number): Promise<number> {
  try {
    let conditions = [eq(leads.userId, userId)];

    if (filters.marketing) {
      conditions.push(ilike(leads.marketing, `%${filters.marketing}%`));
    }

    let result;
    if (filters.neverContacted) {
      result = await db.select({ count: sql<number>`count(*)` })
        .from(leads)
        .leftJoin(leadNotes, and(
          eq(leadNotes.lead_id, leads.id),
          eq(leadNotes.type, 'call')
        ))
        .where(and(
          ...conditions,
          isNull(leadNotes.id)
        ));
    } else {
      result = await db.select({ count: sql<number>`count(*)` })
        .from(leads)
        .where(and(...conditions));
    }

    return result[0]?.count || 0;
  } catch (error) {
    console.error('Error in getFilteredLeadsCount:', error);
    return 0;
  }
}

// Helper function per caricare lead filtrati con limite
async function getFilteredLeads(filters: any, userId: number, limit: number = 100): Promise<any[]> {
  try {
    let conditions = [eq(leads.userId, userId)];

    if (filters.marketing) {
      conditions.push(ilike(leads.marketing, `%${filters.marketing}%`));
    }

    let filteredLeads;
    if (filters.neverContacted) {
      filteredLeads = await db.select().from(leads)
        .leftJoin(leadNotes, and(
          eq(leadNotes.lead_id, leads.id),
          eq(leadNotes.type, 'call')
        ))
        .where(and(
          ...conditions,
          isNull(leadNotes.id)
        ))
        .limit(limit);
    } else {
      filteredLeads = await db.select().from(leads)
        .where(and(...conditions))
        .limit(limit);
    }

    return filteredLeads;
  } catch (error) {
    console.error('Error in getFilteredLeads:', error);
    return [];
  }
}