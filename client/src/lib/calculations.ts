// Calculation utilities for sales metrics and projections

export interface ConversionRates {
  tasso_risposta_chiamate_perc: number;
  tasso_conversione_lead_appuntamento_perc: number;
  tasso_presentazione_appuntamenti_perc: number;
  tasso_presentazione_demo_perc: number;
  tasso_conversione_chiamata_appuntamento_perc: number;
  tasso_conversione_appuntamento_demo_perc: number;
  tasso_chiusura_demo_perc: number;
  valore_medio_chiusura: number;
}

export interface DailyActivity {
  numero_chiamate_effettuate: number;
  numero_risposte_ottenute: number;
  numero_lead_contattati: number;
  appuntamenti_fissati_oggi: number;
  appuntamenti_previsti_per_oggi: number;
  appuntamenti_completati_oggi: number;
  demo_fissate_oggi: number;
  demo_previste_per_oggi: number;
  demo_completate_oggi: number;
  chiusure_effettuate_oggi: number;
  valore_totale_chiusure_oggi: number;
}

export interface CalculatedMetrics {
  tasso_risposta_chiamate_perc: number;
  tasso_conversione_lead_appuntamento_perc: number;
  tasso_presentazione_appuntamenti_perc: number;
  tasso_presentazione_demo_perc: number;
  tasso_conversione_chiamata_appuntamento_perc: number;
  tasso_conversione_appuntamento_demo_perc: number;
  tasso_chiusura_demo_perc: number;
  valore_medio_chiusura: number;
}

export interface ProjectionResults {
  daily: number;
  weekly: number;
  monthly: number;
  yearly: number;
}

export interface SalesFunnel {
  chiamate: number;
  risposte: number;
  appuntamenti_fissati: number;
  appuntamenti_completati: number;
  appuntamenti_non_presentati: number;
  demo_fissate: number;
  demo_completate: number;
  demo_non_presentate: number;
  demo_non_chiuse: number;
  chiusure: number;
  revenue: number;
}

export interface PlanningResults {
  required_calls: number;
  required_appointments: number;
  required_demos: number;
  required_closures: number;
  daily_breakdown: {
    calls: number;
    appointments: number;
    demos: number;
    closures: number;
  };
}

/**
 * Calculate daily metrics from activity data
 */
export function calculateDailyMetrics(activity: DailyActivity): CalculatedMetrics {
  const safeDiv = (numerator: number, denominator: number): number => {
    return denominator > 0 ? (numerator / denominator) * 100 : 0;
  };

  return {
    tasso_risposta_chiamate_perc: safeDiv(
      activity.numero_risposte_ottenute,
      activity.numero_chiamate_effettuate
    ),
    tasso_conversione_lead_appuntamento_perc: safeDiv(
      activity.appuntamenti_fissati_oggi,
      activity.numero_lead_contattati
    ),
    tasso_presentazione_appuntamenti_perc: safeDiv(
      activity.appuntamenti_completati_oggi,
      activity.appuntamenti_previsti_per_oggi
    ),
    tasso_presentazione_demo_perc: safeDiv(
      activity.demo_completate_oggi,
      activity.demo_previste_per_oggi
    ),
    tasso_conversione_chiamata_appuntamento_perc: safeDiv(
      activity.appuntamenti_fissati_oggi,
      activity.numero_chiamate_effettuate
    ),
    tasso_conversione_appuntamento_demo_perc: safeDiv(
      activity.demo_fissate_oggi,
      activity.appuntamenti_completati_oggi
    ),
    tasso_chiusura_demo_perc: safeDiv(
      activity.chiusure_effettuate_oggi,
      activity.demo_completate_oggi
    ),
    valore_medio_chiusura: activity.chiusure_effettuate_oggi > 0 
      ? activity.valore_totale_chiusure_oggi / activity.chiusure_effettuate_oggi 
      : 0
  };
}

/**
 * Calculate historical conversion rates from multiple activities
 */
export function calculateHistoricalRates(activities: DailyActivity[]): ConversionRates {
  if (activities.length === 0) {
    return {
      tasso_risposta_chiamate_perc: 0,
      tasso_conversione_lead_appuntamento_perc: 0,
      tasso_presentazione_appuntamenti_perc: 0,
      tasso_presentazione_demo_perc: 0,
      tasso_conversione_chiamata_appuntamento_perc: 0,
      tasso_conversione_appuntamento_demo_perc: 0,
      tasso_chiusura_demo_perc: 0,
      valore_medio_chiusura: 0
    };
  }

  const totals = activities.reduce((acc, activity) => {
    acc.chiamate += activity.numero_chiamate_effettuate;
    acc.risposte += activity.numero_risposte_ottenute;
    acc.lead += activity.numero_lead_contattati;
    acc.appuntamenti_fissati += activity.appuntamenti_fissati_oggi;
    acc.appuntamenti_previsti += activity.appuntamenti_previsti_per_oggi;
    acc.appuntamenti_completati += activity.appuntamenti_completati_oggi;
    acc.demo_fissate += activity.demo_fissate_oggi;
    acc.demo_previste += activity.demo_previste_per_oggi;
    acc.demo_completate += activity.demo_completate_oggi;
    acc.chiusure += activity.chiusure_effettuate_oggi;
    acc.valore_chiusure += activity.valore_totale_chiusure_oggi;
    return acc;
  }, {
    chiamate: 0, risposte: 0, lead: 0, appuntamenti_fissati: 0,
    appuntamenti_previsti: 0, appuntamenti_completati: 0,
    demo_fissate: 0, demo_previste: 0, demo_completate: 0,
    chiusure: 0, valore_chiusure: 0
  });

  const safeDiv = (numerator: number, denominator: number): number => {
    return denominator > 0 ? (numerator / denominator) * 100 : 0;
  };

  return {
    tasso_risposta_chiamate_perc: safeDiv(totals.risposte, totals.chiamate),
    tasso_conversione_lead_appuntamento_perc: safeDiv(totals.appuntamenti_fissati, totals.lead),
    tasso_presentazione_appuntamenti_perc: safeDiv(totals.appuntamenti_completati, totals.appuntamenti_previsti),
    tasso_presentazione_demo_perc: safeDiv(totals.demo_completate, totals.demo_previste),
    tasso_conversione_chiamata_appuntamento_perc: safeDiv(totals.appuntamenti_fissati, totals.chiamate),
    tasso_conversione_appuntamento_demo_perc: safeDiv(totals.demo_fissate, totals.appuntamenti_completati),
    tasso_chiusura_demo_perc: safeDiv(totals.chiusure, totals.demo_completate),
    valore_medio_chiusura: totals.chiusure > 0 ? totals.valore_chiusure / totals.chiusure : 0
  };
}

/**
 * Calculate sales funnel projections based on planned calls and conversion rates
 */
export function calculateSalesFunnel(
  plannedCalls: number,
  rates: ConversionRates,
  avgClosureValue: number
): SalesFunnel {
  const responses = plannedCalls * (rates.tasso_risposta_chiamate_perc / 100);
  const appointments = responses * (rates.tasso_conversione_lead_appuntamento_perc / 100);
  const appointmentsCompleted = appointments * (rates.tasso_presentazione_appuntamenti_perc / 100);
  const demosScheduled = appointmentsCompleted * (rates.tasso_conversione_appuntamento_demo_perc / 100);
  const demosCompleted = demosScheduled * (rates.tasso_presentazione_demo_perc / 100);
  const closures = demosCompleted * (rates.tasso_chiusura_demo_perc / 100);
  const revenue = closures * avgClosureValue;

  return {
    chiamate: plannedCalls,
    risposte: Math.round(responses),
    appuntamenti_fissati: Math.round(appointments),
    appuntamenti_completati: Math.round(appointmentsCompleted),
    appuntamenti_non_presentati: Math.round(appointments - appointmentsCompleted),
    demo_fissate: Math.round(demosScheduled),
    demo_completate: Math.round(demosCompleted),
    demo_non_presentate: Math.round(demosScheduled - demosCompleted),
    demo_non_chiuse: Math.round(demosCompleted - closures),
    chiusure: Math.round(closures),
    revenue: Math.round(revenue)
  };
}

/**
 * Calculate financial projections for different time periods
 */
export function calculateFinancialProjections(
  dailyRevenue: number
): ProjectionResults {
  return {
    daily: dailyRevenue,
    weekly: dailyRevenue * 7,
    monthly: dailyRevenue * 30,
    yearly: dailyRevenue * 365
  };
}

/**
 * Calculate required activities to reach a revenue target (reverse planning)
 */
export function calculateRequiredActivities(
  targetRevenue: number,
  avgClosureValue: number,
  rates: ConversionRates,
  period: "weekly" | "monthly" | "yearly"
): PlanningResults {
  const periodMultipliers = {
    weekly: 7,
    monthly: 30,
    yearly: 365
  };

  const periodDays = periodMultipliers[period];
  const dailyTarget = targetRevenue / periodDays;

  // Work backwards from revenue target
  const requiredClosures = Math.ceil(dailyTarget / avgClosureValue);
  
  const demoCloseRate = rates.tasso_chiusura_demo_perc / 100;
  const requiredDemos = demoCloseRate > 0 ? Math.ceil(requiredClosures / demoCloseRate) : 0;
  
  const appointmentDemoRate = rates.tasso_conversione_appuntamento_demo_perc / 100;
  const appointmentShowRate = rates.tasso_presentazione_appuntamenti_perc / 100;
  const requiredAppointmentsCompleted = appointmentDemoRate > 0 ? Math.ceil(requiredDemos / appointmentDemoRate) : 0;
  const requiredAppointments = appointmentShowRate > 0 ? Math.ceil(requiredAppointmentsCompleted / appointmentShowRate) : 0;
  
  const callAppointmentRate = rates.tasso_conversione_chiamata_appuntamento_perc / 100;
  const requiredCalls = callAppointmentRate > 0 ? Math.ceil(requiredAppointments / callAppointmentRate) : 0;

  return {
    required_calls: requiredCalls * periodDays,
    required_appointments: requiredAppointments * periodDays,
    required_demos: requiredDemos * periodDays,
    required_closures: requiredClosures * periodDays,
    daily_breakdown: {
      calls: requiredCalls,
      appointments: requiredAppointments,
      demos: requiredDemos,
      closures: requiredClosures
    }
  };
}

/**
 * Validate form data for common business logic errors
 */
export function validateActivityData(data: DailyActivity): string[] {
  const errors: string[] = [];

  if (data.numero_risposte_ottenute > data.numero_chiamate_effettuate) {
    errors.push("Le risposte non possono essere superiori alle chiamate effettuate");
  }

  if (data.appuntamenti_completati_oggi > data.appuntamenti_previsti_per_oggi) {
    errors.push("Gli appuntamenti completati non possono essere superiori a quelli previsti");
  }

  if (data.demo_completate_oggi > data.demo_previste_per_oggi) {
    errors.push("Le demo completate non possono essere superiori a quelle previste");
  }

  if (data.appuntamenti_fissati_oggi > data.numero_lead_contattati && data.numero_lead_contattati > 0) {
    errors.push("Gli appuntamenti fissati non possono essere superiori ai lead contattati");
  }

  if (data.valore_totale_chiusure_oggi < 0) {
    errors.push("Il valore delle chiusure non può essere negativo");
  }

  return errors;
}

/**
 * Format numbers for display with appropriate precision
 */
export function formatPercentage(value: number, decimals: number = 1): string {
  return `${value.toFixed(decimals)}%`;
}

export function formatCurrency(value: number, currency: string = "EUR"): string {
  return new Intl.NumberFormat("it-IT", {
    style: "currency",
    currency: currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(value);
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat("it-IT").format(value);
}
