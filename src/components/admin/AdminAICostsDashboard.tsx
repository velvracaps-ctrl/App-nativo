import { useState, useEffect, useCallback, useRef } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  BrainIcon as Brain, 
  TrendUpIcon as TrendingUp, 
  DollarIcon as DollarSign,
  CalendarIcon as Calendar,
  AlertIcon as AlertTriangle,
  SparkleIcon as Sparkles,
  ChartBarsIcon as BarChart3,
  ClockIcon as Clock,
  BellIcon as Bell,
  SettingsIcon as Settings,
  CloseIcon as X,
  DownloadIcon as FileDown,
  LoaderIcon as Loader2,
  ChevronDownIcon as ChevronDown,
  ChevronUpIcon as ChevronUp,
  TargetIcon as Target,
  ActivityLineIcon as Activity,
  CheckCircleIcon as CheckCircle2,
  XCircleIcon as XCircle,
  WalletValueIcon as Wallet,
  TrendDownIcon as TrendingDown,
  FileIcon as FileText,
  FlagIcon
} from "@/components/icons";
import { cn } from "@/lib/utils";

// Local icon definitions for specific use cases
const BellOff = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={cn("text-current", className)}>
    <path d="M13.73 21C13.2 21.6 12.5 22 12 22C11.5 22 10.8 21.6 10.27 21" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" />
    <path d="M6 6L18 18" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" />
    <path d="M18 11C18 8.2 16.2 6 12 6C10.8 6 9.8 6.2 9 6.6" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" opacity={0.6} />
    <path d="M6 8V11C6 15 4 17 4 17H17" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" />
  </svg>
);

const History = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={cn("text-current", className)}>
    <path d="M3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12C21 16.9706 16.9706 21 12 21C8.5 21 5.5 19 4 16" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" />
    <path d="M12 7V12L15 15" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
    <path d="M1 9L3 12L6 9" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const Trash2 = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={cn("text-current", className)}>
    <path d="M3 6H5H21" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
    <path d="M8 6V4C8 3 9 2 10 2H14C15 2 16 3 16 4V6" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
    <path d="M19 6V20C19 21 18 22 17 22H7C6 22 5 21 5 20V6" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const FileSpreadsheet = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={cn("text-current", className)}>
    <path d="M14 2H6C5 2 4 3 4 4V20C4 21 5 22 6 22H18C19 22 20 21 20 20V8L14 2Z" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
    <path d="M14 2V8H20" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
    <path d="M8 13H16" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" opacity={0.6} />
    <path d="M8 17H16" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" opacity={0.6} />
    <path d="M12 13V17" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" opacity={0.6} />
  </svg>
);

const Filter = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={cn("text-current", className)}>
    <path d="M22 3H2L10 12.46V19L14 21V12.46L22 3Z" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const PiggyBank = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={cn("text-current", className)}>
    <path d="M19 8C20.6569 8 22 9.34315 22 11V12C22 13.6569 20.6569 15 19 15" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" />
    <path d="M3 11C3 7.13401 6.13401 4 10 4H12C15.866 4 19 7.13401 19 11V12C19 15.866 15.866 19 12 19H10C6.13401 19 3 15.866 3 12V11Z" stroke="currentColor" strokeWidth={1.5} />
    <circle cx="13" cy="10" r="1" fill="currentColor" />
    <path d="M6 16V20" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" />
    <path d="M16 16V20" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" />
    <path d="M2 9L5 11" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" />
  </svg>
);

const Percent = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={cn("text-current", className)}>
    <circle cx="7" cy="7" r="3" stroke="currentColor" strokeWidth={1.5} />
    <circle cx="17" cy="17" r="3" stroke="currentColor" strokeWidth={1.5} />
    <path d="M19 5L5 19" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" />
  </svg>
);

const Briefcase = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={cn("text-current", className)}>
    <rect x="2" y="7" width="20" height="14" rx="2" stroke="currentColor" strokeWidth={1.5} />
    <path d="M16 7V5C16 4 15 3 14 3H10C9 3 8 4 8 5V7" stroke="currentColor" strokeWidth={1.5} />
    <path d="M12 12V14" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" />
    <path d="M2 12H22" stroke="currentColor" strokeWidth={1.5} opacity={0.5} />
  </svg>
);

const Globe = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={cn("text-current", className)}>
    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth={1.5} />
    <path d="M2 12H22" stroke="currentColor" strokeWidth={1.5} opacity={0.5} />
    <path d="M12 2C14.5 4.5 16 8 16 12C16 16 14.5 19.5 12 22" stroke="currentColor" strokeWidth={1.5} />
    <path d="M12 2C9.5 4.5 8 8 8 12C8 16 9.5 19.5 12 22" stroke="currentColor" strokeWidth={1.5} />
  </svg>
);
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { supabase } from "@/integrations/supabase/client";
import { format, subDays, subMonths, eachDayOfInterval, startOfDay, startOfMonth, endOfMonth, endOfDay, isAfter, isBefore, isEqual } from "date-fns";
import { ptBR } from "date-fns/locale";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area, BarChart, Bar, Legend } from "recharts";
import { toast } from "@/hooks/use-toast";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";

interface DailyUsage {
  date: string;
  dateLabel: string;
  predictions: number;
  aiCalls: number;
  estimatedCost: number;
}

interface CostMetrics {
  todayCalls: number;
  todayCost: number;
  weekCalls: number;
  weekCost: number;
  monthCalls: number;
  monthCost: number;
  projectedMonthCost: number;
  dailyAverage: number;
  peakDay: string;
  peakCalls: number;
}

interface MonthlyData {
  month: string;
  monthLabel: string;
  calls: number;
  cost: number;
  predictions: number;
}

interface ForecastData {
  month: string;
  monthLabel: string;
  calls: number | null;
  cost: number | null;
  predictedCalls: number;
  predictedCost: number;
  isHistorical: boolean;
  confidence?: { lower: number; upper: number };
}

interface ModelValidation {
  mape: number; // Mean Absolute Percentage Error
  rmse: number; // Root Mean Square Error
  mae: number; // Mean Absolute Error
  r2: number; // R-squared
  bias: number; // Systematic bias (positive = over-predicting)
  accuracy90: number; // % predictions within 10% error
  lastCalibration: Date;
  monthlyComparison: {
    month: string;
    monthLabel: string;
    actual: number;
    predicted: number;
    error: number;
    percentError: number;
  }[];
}

interface ROIMetrics {
  totalSavings: number;
  alertsTriggered: number;
  optimizationsApplied: number;
  averageSavingsPerAlert: number;
  freeTierUtilization: number;
  costWithoutOptimization: number;
  actualCost: number;
  roiPercentage: number;
  monthlyBreakdown: {
    month: string;
    monthLabel: string;
    potentialCost: number;
    actualCost: number;
    savings: number;
    freeTierSavings: number;
  }[];
}

// Estimated costs per AI call (Lovable AI is generous but we track for visibility)
const COST_PER_PREDICTION = 0.002; // $0.002 per prediction (very low with Lovable AI)
const COST_PER_ANALYSIS = 0.005; // $0.005 per full match analysis
const DAILY_FREE_TIER = 1000; // Free tier calls per day
const DEFAULT_BUDGET_LIMIT = 50; // Default monthly budget limit in dollars
const BUDGET_STORAGE_KEY = 'admin_ai_budget_limit';
const ALERT_HISTORY_KEY = 'admin_ai_alert_history';

interface BudgetAlert {
  id: string;
  type: 'warning' | 'critical';
  message: string;
  percentage: number;
  timestamp: Date;
}

interface AlertHistoryItem {
  id: string;
  type: 'warning' | 'critical';
  message: string;
  percentage: number;
  timestamp: string;
  projectedCost: number;
  budgetLimit: number;
}

type DatePreset = '7d' | '14d' | '30d' | '90d' | 'custom';

// Linear regression helper functions
const calculateLinearRegression = (data: { x: number; y: number }[]) => {
  const n = data.length;
  if (n === 0) return { slope: 0, intercept: 0, r2: 0 };

  const sumX = data.reduce((sum, p) => sum + p.x, 0);
  const sumY = data.reduce((sum, p) => sum + p.y, 0);
  const sumXY = data.reduce((sum, p) => sum + p.x * p.y, 0);
  const sumXX = data.reduce((sum, p) => sum + p.x * p.x, 0);
  const sumYY = data.reduce((sum, p) => sum + p.y * p.y, 0);

  const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
  const intercept = (sumY - slope * sumX) / n;

  // R-squared calculation
  const yMean = sumY / n;
  const ssTotal = data.reduce((sum, p) => sum + Math.pow(p.y - yMean, 2), 0);
  const ssResidual = data.reduce((sum, p) => sum + Math.pow(p.y - (slope * p.x + intercept), 2), 0);
  const r2 = ssTotal > 0 ? 1 - ssResidual / ssTotal : 0;

  return { slope, intercept, r2 };
};

const calculateConfidenceInterval = (data: { x: number; y: number }[], predictedX: number, slope: number, intercept: number) => {
  const n = data.length;
  if (n < 3) return { lower: 0, upper: 0 };

  const yMean = data.reduce((sum, p) => sum + p.y, 0) / n;
  const xMean = data.reduce((sum, p) => sum + p.x, 0) / n;
  const ssResidual = data.reduce((sum, p) => sum + Math.pow(p.y - (slope * p.x + intercept), 2), 0);
  const standardError = Math.sqrt(ssResidual / (n - 2));
  const ssX = data.reduce((sum, p) => sum + Math.pow(p.x - xMean, 2), 0);
  
  const tValue = 2.0; // Approximate t-value for 95% confidence
  const predictionError = standardError * Math.sqrt(1 + 1/n + Math.pow(predictedX - xMean, 2) / ssX);
  
  const predicted = slope * predictedX + intercept;
  return {
    lower: Math.max(0, predicted - tValue * predictionError),
    upper: predicted + tValue * predictionError
  };
};

export const AdminAICostsDashboard = () => {
  const [loading, setLoading] = useState(true);
  const [exportingPdf, setExportingPdf] = useState(false);
  const [exportingExecutivePdf, setExportingExecutivePdf] = useState(false);
  const [dailyUsage, setDailyUsage] = useState<DailyUsage[]>([]);
  const [monthlyData, setMonthlyData] = useState<MonthlyData[]>([]);
  const [forecastData, setForecastData] = useState<ForecastData[]>([]);
  const [budgetLimit, setBudgetLimit] = useState<number>(() => {
    const saved = localStorage.getItem(BUDGET_STORAGE_KEY);
    return saved ? parseFloat(saved) : DEFAULT_BUDGET_LIMIT;
  });
  const [showBudgetSettings, setShowBudgetSettings] = useState(false);
  const [tempBudgetLimit, setTempBudgetLimit] = useState(budgetLimit.toString());
  const [budgetAlerts, setBudgetAlerts] = useState<BudgetAlert[]>([]);
  const [alertsEnabled, setAlertsEnabled] = useState(true);
  const [showAlertHistory, setShowAlertHistory] = useState(false);
  const [alertHistory, setAlertHistory] = useState<AlertHistoryItem[]>(() => {
    const saved = localStorage.getItem(ALERT_HISTORY_KEY);
    return saved ? JSON.parse(saved) : [];
  });
  const [notificationHistory, setNotificationHistory] = useState<any[]>([]);
  const [modelValidation, setModelValidation] = useState<ModelValidation | null>(null);
  const [showModelValidation, setShowModelValidation] = useState(false);
  const [roiMetrics, setRoiMetrics] = useState<ROIMetrics | null>(null);
  const [showROIDashboard, setShowROIDashboard] = useState(false);
  const reportRef = useRef<HTMLDivElement>(null);
  const dailyChartRef = useRef<HTMLDivElement>(null);
  const monthlyChartRef = useRef<HTMLDivElement>(null);
  const forecastChartRef = useRef<HTMLDivElement>(null);
  const roiChartRef = useRef<HTMLDivElement>(null);
  
  // Date range filter states
  const [datePreset, setDatePreset] = useState<DatePreset>('30d');
  const [dateFrom, setDateFrom] = useState<Date | undefined>(subDays(new Date(), 29));
  const [dateTo, setDateTo] = useState<Date | undefined>(new Date());
  const [showDateFilter, setShowDateFilter] = useState(false);
  
  const [costMetrics, setCostMetrics] = useState<CostMetrics>({
    todayCalls: 0,
    todayCost: 0,
    weekCalls: 0,
    weekCost: 0,
    monthCalls: 0,
    monthCost: 0,
    projectedMonthCost: 0,
    dailyAverage: 0,
    peakDay: '',
    peakCalls: 0,
  });

  // Fetch notification history from database
  const fetchNotificationHistory = useCallback(async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from('user_notifications')
        .select('*')
        .eq('type', 'budget_alert')
        .order('created_at', { ascending: false })
        .limit(50);

      if (error) throw error;
      setNotificationHistory(data || []);
    } catch (error) {
      console.error('Error fetching notification history:', error);
    }
  }, []);

  // Save alert to history
  const saveAlertToHistory = useCallback((
    type: 'warning' | 'critical',
    message: string,
    percentage: number,
    projectedCost: number,
    limit: number
  ) => {
    const newAlert: AlertHistoryItem = {
      id: `alert-${Date.now()}`,
      type,
      message,
      percentage,
      timestamp: new Date().toISOString(),
      projectedCost,
      budgetLimit: limit,
    };

    setAlertHistory(prev => {
      const updated = [newAlert, ...prev].slice(0, 100); // Keep last 100 alerts
      localStorage.setItem(ALERT_HISTORY_KEY, JSON.stringify(updated));
      return updated;
    });
  }, []);

  // Clear alert history
  const clearAlertHistory = () => {
    setAlertHistory([]);
    localStorage.removeItem(ALERT_HISTORY_KEY);
    toast({
      title: "Histórico limpo",
      description: "O histórico de alertas foi removido",
    });
  };

  // Apply date preset
  const applyDatePreset = useCallback((preset: DatePreset) => {
    const today = new Date();
    setDatePreset(preset);
    
    switch (preset) {
      case '7d':
        setDateFrom(subDays(today, 6));
        setDateTo(today);
        break;
      case '14d':
        setDateFrom(subDays(today, 13));
        setDateTo(today);
        break;
      case '30d':
        setDateFrom(subDays(today, 29));
        setDateTo(today);
        break;
      case '90d':
        setDateFrom(subDays(today, 89));
        setDateTo(today);
        break;
      case 'custom':
        // Keep current dates
        break;
    }
  }, []);

  const fetchAICosts = useCallback(async () => {
    if (!dateFrom || !dateTo) return;
    
    setLoading(true);
    try {
      const today = new Date();
      const filterStart = startOfDay(dateFrom);
      const filterEnd = endOfDay(dateTo);
      const weekStart = subDays(today, 7);
      const days = eachDayOfInterval({ start: filterStart, end: filterEnd });

      // Fetch predictions data for selected period
      const { data: predictions, error } = await supabase
        .from('predictions')
        .select('created_at, is_premium')
        .gte('created_at', filterStart.toISOString())
        .lte('created_at', filterEnd.toISOString());

      if (error) throw error;

      // Fetch predictions for last 6 months for monthly comparison
      const sixMonthsAgo = subMonths(today, 5);
      const { data: allPredictions, error: allError } = await supabase
        .from('predictions')
        .select('created_at, is_premium')
        .gte('created_at', startOfMonth(sixMonthsAgo).toISOString());

      if (allError) throw allError;

      // Calculate monthly data for comparison chart
      const monthlyDataArray: MonthlyData[] = [];
      for (let i = 5; i >= 0; i--) {
        const monthDate = subMonths(today, i);
        const monthStartDate = startOfMonth(monthDate);
        const monthEndDate = endOfMonth(monthDate);

        const monthPredictions = (allPredictions || []).filter(p => {
          const pDate = new Date(p.created_at);
          return pDate >= monthStartDate && pDate <= monthEndDate;
        });

        const predCount = monthPredictions.length;
        const premiumCount = monthPredictions.filter(p => p.is_premium).length;
        const aiCalls = predCount + (premiumCount * 2);
        
        // Calculate estimated cost for the month
        const daysInThisMonth = monthEndDate.getDate();
        const dailyAvgCalls = aiCalls / daysInThisMonth;
        const billableCalls = Math.max(0, dailyAvgCalls - DAILY_FREE_TIER) * daysInThisMonth;
        const estimatedCost = billableCalls * COST_PER_PREDICTION;

        monthlyDataArray.push({
          month: format(monthDate, 'yyyy-MM'),
          monthLabel: format(monthDate, 'MMM/yy', { locale: ptBR }),
          calls: aiCalls,
          cost: Number(estimatedCost.toFixed(4)),
          predictions: predCount,
        });
      }
      setMonthlyData(monthlyDataArray);

      // Generate forecast using linear regression
      if (monthlyDataArray.length >= 3) {
        const regressionDataCalls = monthlyDataArray.map((m, i) => ({ x: i, y: m.calls }));
        const regressionDataCost = monthlyDataArray.map((m, i) => ({ x: i, y: m.cost }));
        
        const { slope: slopeCalls, intercept: interceptCalls, r2: r2Calls } = calculateLinearRegression(regressionDataCalls);
        const { slope: slopeCost, intercept: interceptCost } = calculateLinearRegression(regressionDataCost);

        // Create forecast data combining historical and predicted
        const forecastArray: ForecastData[] = [];
        
        // Add historical data
        monthlyDataArray.forEach((m, i) => {
          const predictedCalls = Math.max(0, slopeCalls * i + interceptCalls);
          const predictedCost = Math.max(0, slopeCost * i + interceptCost);
          
          forecastArray.push({
            month: m.month,
            monthLabel: m.monthLabel,
            calls: m.calls,
            cost: m.cost,
            predictedCalls: Math.round(predictedCalls),
            predictedCost: Number(predictedCost.toFixed(4)),
            isHistorical: true,
          });
        });

        // Add future predictions (3 months)
        const addMonths = (date: Date, months: number) => {
          const result = new Date(date);
          result.setMonth(result.getMonth() + months);
          return result;
        };

        for (let i = 1; i <= 3; i++) {
          const futureMonth = addMonths(today, i);
          const forecastIndex = monthlyDataArray.length - 1 + i;
          
          const predictedCalls = Math.max(0, slopeCalls * forecastIndex + interceptCalls);
          const predictedCost = Math.max(0, slopeCost * forecastIndex + interceptCost);
          const confidenceCalls = calculateConfidenceInterval(regressionDataCalls, forecastIndex, slopeCalls, interceptCalls);
          
          forecastArray.push({
            month: format(futureMonth, 'yyyy-MM'),
            monthLabel: format(futureMonth, 'MMM/yy', { locale: ptBR }),
            calls: null,
            cost: null,
            predictedCalls: Math.round(predictedCalls),
            predictedCost: Number(predictedCost.toFixed(4)),
            isHistorical: false,
            confidence: {
              lower: Math.round(confidenceCalls.lower),
              upper: Math.round(confidenceCalls.upper),
            },
          });
        }

        setForecastData(forecastArray);

        // Calculate model validation metrics
        const historicalWithPredictions = forecastArray.filter(f => f.isHistorical && f.calls !== null);
        
        if (historicalWithPredictions.length >= 3) {
          const monthlyComparison = historicalWithPredictions.map(f => {
            const actual = f.calls!;
            const predicted = f.predictedCalls;
            const error = predicted - actual;
            const percentError = actual > 0 ? ((predicted - actual) / actual) * 100 : 0;
            
            return {
              month: f.month,
              monthLabel: f.monthLabel,
              actual,
              predicted,
              error,
              percentError,
            };
          });

          // MAPE - Mean Absolute Percentage Error
          const mape = monthlyComparison.reduce((sum, c) => 
            sum + Math.abs(c.percentError), 0) / monthlyComparison.length;

          // MAE - Mean Absolute Error
          const mae = monthlyComparison.reduce((sum, c) => 
            sum + Math.abs(c.error), 0) / monthlyComparison.length;

          // RMSE - Root Mean Square Error
          const mse = monthlyComparison.reduce((sum, c) => 
            sum + Math.pow(c.error, 2), 0) / monthlyComparison.length;
          const rmse = Math.sqrt(mse);

          // Bias - systematic over/under prediction
          const bias = monthlyComparison.reduce((sum, c) => 
            sum + c.error, 0) / monthlyComparison.length;

          // Accuracy90 - % within 10% error
          const withinTenPercent = monthlyComparison.filter(c => 
            Math.abs(c.percentError) <= 10).length;
          const accuracy90 = (withinTenPercent / monthlyComparison.length) * 100;

          setModelValidation({
            mape,
            rmse,
            mae,
            r2: r2Calls,
            bias,
            accuracy90,
            lastCalibration: new Date(),
            monthlyComparison,
          });
        }
      }

      // Calculate ROI metrics
      if (monthlyDataArray.length >= 2) {
        const monthlyBreakdown = monthlyDataArray.map(m => {
          // Cost without free tier optimization (all calls at full price)
          const potentialCost = m.calls * COST_PER_PREDICTION;
          // Actual cost (with free tier)
          const actualCost = m.cost;
          // Savings from free tier
          const freeTierSavings = Math.min(m.calls, DAILY_FREE_TIER * 30) * COST_PER_PREDICTION;
          const savings = potentialCost - actualCost;
          
          return {
            month: m.month,
            monthLabel: m.monthLabel,
            potentialCost: Number(potentialCost.toFixed(4)),
            actualCost: Number(actualCost.toFixed(4)),
            savings: Number(savings.toFixed(4)),
            freeTierSavings: Number(freeTierSavings.toFixed(4)),
          };
        });

        const totalSavings = monthlyBreakdown.reduce((sum, m) => sum + m.savings, 0);
        const costWithoutOptimization = monthlyBreakdown.reduce((sum, m) => sum + m.potentialCost, 0);
        const actualCost = monthlyBreakdown.reduce((sum, m) => sum + m.actualCost, 0);
        const totalFreeTierSavings = monthlyBreakdown.reduce((sum, m) => sum + m.freeTierSavings, 0);
        
        // Calculate free tier utilization
        const totalCalls = monthlyDataArray.reduce((sum, m) => sum + m.calls, 0);
        const maxFreeTierCalls = DAILY_FREE_TIER * 30 * monthlyDataArray.length;
        const freeTierUtilization = (Math.min(totalCalls, maxFreeTierCalls) / maxFreeTierCalls) * 100;
        
        // Calculate ROI from alert system
        const alertsTriggered = alertHistory.length;
        const estimatedSavingsPerAlert = 5; // Estimated $5 saved per alert (user took action)
        const alertSavings = alertsTriggered * estimatedSavingsPerAlert;
        
        const roiPercentage = costWithoutOptimization > 0 
          ? ((totalSavings + alertSavings) / costWithoutOptimization) * 100 
          : 0;

        setRoiMetrics({
          totalSavings: Number((totalSavings + alertSavings).toFixed(2)),
          alertsTriggered,
          optimizationsApplied: monthlyDataArray.length * 2, // Free tier + budget monitoring
          averageSavingsPerAlert: alertsTriggered > 0 ? alertSavings / alertsTriggered : 0,
          freeTierUtilization,
          costWithoutOptimization: Number(costWithoutOptimization.toFixed(2)),
          actualCost: Number(actualCost.toFixed(2)),
          roiPercentage: Number(roiPercentage.toFixed(1)),
          monthlyBreakdown,
        });
      }

      const dailyData: DailyUsage[] = days.map(day => {
        const dayStart = startOfDay(day);
        const dayEnd = new Date(dayStart);
        dayEnd.setDate(dayEnd.getDate() + 1);

        const dayPredictions = (predictions || []).filter(p => {
          const pDate = new Date(p.created_at);
          return pDate >= dayStart && pDate < dayEnd;
        });

        const predCount = dayPredictions.length;
        const premiumCount = dayPredictions.filter(p => p.is_premium).length;
        
        // AI calls = predictions + premium analyses
        const aiCalls = predCount + (premiumCount * 2); // Premium has extra analysis
        const estimatedCost = Math.max(0, aiCalls - DAILY_FREE_TIER) * COST_PER_PREDICTION;

        return {
          date: format(day, 'yyyy-MM-dd'),
          dateLabel: format(day, 'dd/MM', { locale: ptBR }),
          predictions: predCount,
          aiCalls,
          estimatedCost: Number(estimatedCost.toFixed(4)),
        };
      });

      setDailyUsage(dailyData);

      // Calculate metrics based on filtered period
      const todayData = dailyData.find(d => d.date === format(today, 'yyyy-MM-dd'));
      const weekData = dailyData.filter(d => new Date(d.date) >= weekStart);
      const periodData = dailyData;

      const todayCalls = todayData?.aiCalls || 0;
      const todayCost = todayData?.estimatedCost || 0;
      const weekCalls = weekData.reduce((sum, d) => sum + d.aiCalls, 0);
      const weekCost = weekData.reduce((sum, d) => sum + d.estimatedCost, 0);
      const periodCalls = periodData.reduce((sum, d) => sum + d.aiCalls, 0);
      const periodCost = periodData.reduce((sum, d) => sum + d.estimatedCost, 0);

      const dailyAverage = periodData.length > 0 
        ? periodCalls / periodData.length 
        : 0;

      // Projection: remaining days * daily average
      const daysInMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
      const daysRemaining = daysInMonth - today.getDate();
      const projectedMonthCost = periodCost + (dailyAverage * daysRemaining * COST_PER_PREDICTION);

      // Find peak day
      const peakDayData = [...dailyData].sort((a, b) => b.aiCalls - a.aiCalls)[0];

      setCostMetrics({
        todayCalls,
        todayCost,
        weekCalls,
        weekCost,
        monthCalls: periodCalls,
        monthCost: periodCost,
        projectedMonthCost,
        dailyAverage: Math.round(dailyAverage),
        peakDay: peakDayData?.dateLabel || '',
        peakCalls: peakDayData?.aiCalls || 0,
      });

      setLoading(false);
    } catch (error) {
      console.error('Error fetching AI costs:', error);
      setLoading(false);
    }
  }, [dateFrom, dateTo]);

  // Check budget alerts
  const checkBudgetAlerts = useCallback((projectedCost: number) => {
    if (!alertsEnabled) return;

    const percentage = (projectedCost / budgetLimit) * 100;
    const newAlerts: BudgetAlert[] = [];

    if (percentage >= 100) {
      const message = `🚨 CRÍTICO: Projeção de custos ($${projectedCost.toFixed(2)}) ULTRAPASSOU o limite de $${budgetLimit}!`;
      newAlerts.push({
        id: 'critical-100',
        type: 'critical',
        message,
        percentage,
        timestamp: new Date()
      });
      
      // Save to history and send notification
      saveAlertToHistory('critical', message, percentage, projectedCost, budgetLimit);
      sendBudgetNotification('critical', projectedCost, percentage);
    } else if (percentage >= 90) {
      const message = `⚠️ Projeção de custos atingiu 90% do limite ($${projectedCost.toFixed(2)} de $${budgetLimit})`;
      newAlerts.push({
        id: 'critical-90',
        type: 'critical',
        message,
        percentage,
        timestamp: new Date()
      });
      saveAlertToHistory('critical', message, percentage, projectedCost, budgetLimit);
      sendBudgetNotification('warning-90', projectedCost, percentage);
    } else if (percentage >= 75) {
      const message = `Projeção de custos atingiu 75% do limite ($${projectedCost.toFixed(2)} de $${budgetLimit})`;
      newAlerts.push({
        id: 'warning-75',
        type: 'warning',
        message,
        percentage,
        timestamp: new Date()
      });
      saveAlertToHistory('warning', message, percentage, projectedCost, budgetLimit);
    }

    setBudgetAlerts(newAlerts);
  }, [budgetLimit, alertsEnabled, saveAlertToHistory]);

  // Send notification to admin users
  const sendBudgetNotification = async (type: string, projectedCost: number, percentage: number) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Check if we already sent this notification today
      const today = new Date().toISOString().split('T')[0];
      const notificationKey = `budget_alert_${type}_${today}`;
      const alreadySent = localStorage.getItem(notificationKey);
      
      if (alreadySent) return;

      // Create notification for admin
      await supabase.from('user_notifications').insert({
        user_id: user.id,
        title: type === 'critical' ? '🚨 Alerta Crítico de Orçamento IA' : '⚠️ Alerta de Orçamento IA',
        message: `Projeção de custos de IA: $${projectedCost.toFixed(2)} (${percentage.toFixed(0)}% do limite de $${budgetLimit})`,
        type: 'budget_alert',
      });

      // Mark as sent today
      localStorage.setItem(notificationKey, 'true');

      toast({
        title: type === 'critical' ? "🚨 Alerta Crítico" : "⚠️ Alerta de Orçamento",
        description: `Projeção de custos atingiu ${percentage.toFixed(0)}% do limite`,
        variant: type === 'critical' ? "destructive" : "default",
      });
    } catch (error) {
      console.error('Error sending budget notification:', error);
    }
  };

  // Save budget limit
  const saveBudgetLimit = () => {
    const newLimit = parseFloat(tempBudgetLimit);
    if (isNaN(newLimit) || newLimit <= 0) {
      toast({
        title: "Valor inválido",
        description: "Por favor, insira um valor válido para o limite",
        variant: "destructive",
      });
      return;
    }
    setBudgetLimit(newLimit);
    localStorage.setItem(BUDGET_STORAGE_KEY, newLimit.toString());
    setShowBudgetSettings(false);
    toast({
      title: "Limite atualizado",
      description: `Novo limite de orçamento: $${newLimit.toFixed(2)}`,
    });
  };

  const dismissAlert = (alertId: string) => {
    setBudgetAlerts(prev => prev.filter(a => a.id !== alertId));
  };

  // Export CSV utility function
  const downloadCsv = (data: string, filename: string) => {
    const blob = new Blob(['\ufeff' + data], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Export Monthly Comparison to CSV
  const exportMonthlyCsv = () => {
    if (monthlyData.length === 0) {
      toast({
        title: "Sem dados",
        description: "Não há dados mensais para exportar",
        variant: "destructive",
      });
      return;
    }

    const headers = ['Mês', 'Chamadas IA', 'Predições', 'Custo Estimado (USD)'];
    const rows = monthlyData.map(m => [
      m.monthLabel,
      m.calls.toString(),
      m.predictions.toString(),
      m.cost.toFixed(4)
    ]);

    // Add summary row
    const totalCalls = monthlyData.reduce((sum, m) => sum + m.calls, 0);
    const totalPredictions = monthlyData.reduce((sum, m) => sum + m.predictions, 0);
    const totalCost = monthlyData.reduce((sum, m) => sum + m.cost, 0);
    rows.push(['TOTAL', totalCalls.toString(), totalPredictions.toString(), totalCost.toFixed(4)]);
    rows.push(['MÉDIA', Math.round(totalCalls / monthlyData.length).toString(), Math.round(totalPredictions / monthlyData.length).toString(), (totalCost / monthlyData.length).toFixed(4)]);

    const csvContent = [headers.join(';'), ...rows.map(r => r.join(';'))].join('\n');
    const filename = `comparativo-mensal-ia-${format(new Date(), 'yyyy-MM-dd')}.csv`;
    
    downloadCsv(csvContent, filename);
    
    toast({
      title: "CSV exportado!",
      description: `Arquivo ${filename} baixado com sucesso`,
    });
  };

  // Export Alert History to CSV
  const exportAlertHistoryCsv = () => {
    const allAlerts = [
      ...alertHistory.map(a => ({
        source: 'Local',
        type: a.type,
        message: a.message,
        percentage: a.percentage.toFixed(1),
        projectedCost: a.projectedCost.toFixed(4),
        budgetLimit: a.budgetLimit.toFixed(2),
        timestamp: format(new Date(a.timestamp), 'dd/MM/yyyy HH:mm', { locale: ptBR }),
      })),
      ...notificationHistory.map(n => ({
        source: 'Banco de Dados',
        type: n.title?.includes('Crítico') ? 'critical' : 'warning',
        message: n.message,
        percentage: '-',
        projectedCost: '-',
        budgetLimit: '-',
        timestamp: format(new Date(n.created_at), 'dd/MM/yyyy HH:mm', { locale: ptBR }),
      }))
    ];

    if (allAlerts.length === 0) {
      toast({
        title: "Sem dados",
        description: "Não há alertas para exportar",
        variant: "destructive",
      });
      return;
    }

    const headers = ['Origem', 'Tipo', 'Mensagem', 'Porcentagem', 'Custo Projetado (USD)', 'Limite (USD)', 'Data/Hora'];
    const rows = allAlerts.map(a => [
      a.source,
      a.type === 'critical' ? 'Crítico' : 'Aviso',
      `"${a.message.replace(/"/g, '""')}"`,
      a.percentage,
      a.projectedCost,
      a.budgetLimit,
      a.timestamp
    ]);

    const csvContent = [headers.join(';'), ...rows.map(r => r.join(';'))].join('\n');
    const filename = `historico-alertas-ia-${format(new Date(), 'yyyy-MM-dd')}.csv`;
    
    downloadCsv(csvContent, filename);
    
    toast({
      title: "CSV exportado!",
      description: `Arquivo ${filename} baixado com sucesso`,
    });
  };

  // Export Daily Usage to CSV
  const exportDailyUsageCsv = () => {
    if (dailyUsage.length === 0) {
      toast({
        title: "Sem dados",
        description: "Não há dados diários para exportar",
        variant: "destructive",
      });
      return;
    }

    const headers = ['Data', 'Predições', 'Chamadas IA', 'Custo Estimado (USD)', '% Free Tier'];
    const rows = dailyUsage.map(d => [
      d.dateLabel,
      d.predictions.toString(),
      d.aiCalls.toString(),
      d.estimatedCost.toFixed(4),
      ((d.aiCalls / (DAILY_FREE_TIER * 10)) * 100).toFixed(1) + '%'
    ]);

    const csvContent = [headers.join(';'), ...rows.map(r => r.join(';'))].join('\n');
    const filename = `uso-diario-ia-${format(new Date(), 'yyyy-MM-dd')}.csv`;
    
    downloadCsv(csvContent, filename);
    
    toast({
      title: "CSV exportado!",
      description: `Arquivo ${filename} baixado com sucesso`,
    });
  };

  // Export Forecast to CSV
  const exportForecastCsv = () => {
    if (forecastData.length === 0) {
      toast({
        title: "Sem dados",
        description: "Não há dados de previsão para exportar",
        variant: "destructive",
      });
      return;
    }

    const headers = [
      'Mês',
      'Tipo',
      'Chamadas Reais',
      'Chamadas Previstas',
      'Custo Real (USD)',
      'Custo Previsto (USD)',
      'IC 95% Inferior',
      'IC 95% Superior'
    ];
    
    const rows = forecastData.map(f => [
      f.monthLabel,
      f.isHistorical ? 'Histórico' : 'Previsão',
      f.calls !== null ? f.calls.toString() : '-',
      f.predictedCalls.toString(),
      f.cost !== null ? f.cost.toFixed(4) : '-',
      f.predictedCost.toFixed(4),
      f.confidence ? f.confidence.lower.toString() : '-',
      f.confidence ? f.confidence.upper.toString() : '-'
    ]);

    // Add summary section
    rows.push([]);
    rows.push(['=== RESUMO DA PREVISÃO ===']);
    
    const historicalData = forecastData.filter(f => f.isHistorical);
    const predictions = forecastData.filter(f => !f.isHistorical);
    
    const avgHistorical = historicalData.reduce((sum, f) => sum + (f.calls || 0), 0) / historicalData.length;
    const avgPredicted = predictions.reduce((sum, f) => sum + f.predictedCalls, 0) / predictions.length;
    const totalPredictedCost = predictions.reduce((sum, f) => sum + f.predictedCost, 0);
    
    rows.push(['Média Histórica (chamadas)', '', avgHistorical.toFixed(0)]);
    rows.push(['Média Prevista (chamadas)', '', avgPredicted.toFixed(0)]);
    rows.push(['Custo Total Previsto (3 meses)', '', '', '', totalPredictedCost.toFixed(4)]);
    rows.push(['Tendência', avgPredicted > avgHistorical ? 'Crescente' : avgPredicted < avgHistorical ? 'Decrescente' : 'Estável']);
    rows.push(['Variação Prevista', `${(((avgPredicted - avgHistorical) / avgHistorical) * 100).toFixed(1)}%`]);
    rows.push([]);
    rows.push(['Gerado em', format(new Date(), 'dd/MM/yyyy HH:mm', { locale: ptBR })]);
    rows.push(['Modelo', 'Regressão Linear']);
    rows.push(['Intervalo de Confiança', '95%']);

    const csvContent = [headers.join(';'), ...rows.map(r => Array.isArray(r) ? r.join(';') : r)].join('\n');
    const filename = `previsao-custos-ia-${format(new Date(), 'yyyy-MM-dd')}.csv`;
    
    downloadCsv(csvContent, filename);
    
    toast({
      title: "CSV exportado!",
      description: `Arquivo ${filename} baixado com sucesso`,
    });
  };

  // Export PDF Report
  const exportPdfReport = async () => {
    if (!reportRef.current) return;
    
    setExportingPdf(true);
    toast({
      title: "Gerando relatório...",
      description: "Aguarde enquanto o PDF é criado",
    });

    try {
      const today = new Date();
      const reportDate = format(today, "dd/MM/yyyy HH:mm", { locale: ptBR });
      
      // Create PDF
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const margin = 15;
      let yPosition = margin;

      // Header
      pdf.setFillColor(99, 102, 241); // Primary color
      pdf.rect(0, 0, pageWidth, 35, 'F');
      
      pdf.setTextColor(255, 255, 255);
      pdf.setFontSize(22);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Relatório de Custos de IA', margin, 18);
      
      pdf.setFontSize(10);
      pdf.setFont('helvetica', 'normal');
      pdf.text(`Gerado em: ${reportDate}`, margin, 28);
      
      yPosition = 45;
      pdf.setTextColor(0, 0, 0);

      // Executive Summary
      pdf.setFontSize(14);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Resumo Executivo', margin, yPosition);
      yPosition += 8;

      pdf.setFontSize(10);
      pdf.setFont('helvetica', 'normal');
      
      const summaryData = [
        ['Período de Análise:', `Últimos 30 dias (até ${format(today, 'dd/MM/yyyy', { locale: ptBR })})`],
        ['Limite de Orçamento:', `$${budgetLimit.toFixed(2)}`],
        ['Projeção Mensal:', `$${costMetrics.projectedMonthCost.toFixed(4)}`],
        ['Status do Orçamento:', `${((costMetrics.projectedMonthCost / budgetLimit) * 100).toFixed(1)}% utilizado`],
      ];

      summaryData.forEach(([label, value]) => {
        pdf.setFont('helvetica', 'bold');
        pdf.text(label, margin, yPosition);
        pdf.setFont('helvetica', 'normal');
        pdf.text(value, margin + 45, yPosition);
        yPosition += 6;
      });

      yPosition += 8;

      // Metrics Table
      pdf.setFontSize(14);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Métricas de Uso', margin, yPosition);
      yPosition += 8;

      // Table header
      pdf.setFillColor(240, 240, 240);
      pdf.rect(margin, yPosition - 4, pageWidth - (margin * 2), 8, 'F');
      pdf.setFontSize(9);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Período', margin + 2, yPosition);
      pdf.text('Chamadas IA', margin + 45, yPosition);
      pdf.text('Custo Estimado', margin + 85, yPosition);
      pdf.text('Média Diária', margin + 125, yPosition);
      yPosition += 8;

      // Table rows
      pdf.setFont('helvetica', 'normal');
      const tableData = [
        ['Hoje', costMetrics.todayCalls.toLocaleString(), `$${costMetrics.todayCost.toFixed(4)}`, '-'],
        ['Esta Semana', costMetrics.weekCalls.toLocaleString(), `$${costMetrics.weekCost.toFixed(4)}`, `${Math.round(costMetrics.weekCalls / 7)}`],
        ['Este Mês', costMetrics.monthCalls.toLocaleString(), `$${costMetrics.monthCost.toFixed(4)}`, costMetrics.dailyAverage.toLocaleString()],
      ];

      tableData.forEach((row, index) => {
        if (index % 2 === 1) {
          pdf.setFillColor(250, 250, 250);
          pdf.rect(margin, yPosition - 4, pageWidth - (margin * 2), 7, 'F');
        }
        pdf.text(row[0], margin + 2, yPosition);
        pdf.text(row[1], margin + 45, yPosition);
        pdf.text(row[2], margin + 85, yPosition);
        pdf.text(row[3], margin + 125, yPosition);
        yPosition += 7;
      });

      yPosition += 10;

      // Statistics
      pdf.setFontSize(14);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Estatísticas Adicionais', margin, yPosition);
      yPosition += 8;

      pdf.setFontSize(10);
      pdf.setFont('helvetica', 'normal');
      
      const statsData = [
        ['Dia de Pico:', `${costMetrics.peakDay} (${costMetrics.peakCalls.toLocaleString()} chamadas)`],
        ['Custo por Predição:', `$${COST_PER_PREDICTION} (após free tier)`],
        ['Free Tier Diário:', `${(DAILY_FREE_TIER * 10).toLocaleString()} chamadas`],
        ['Uso Hoje vs Free Tier:', `${((costMetrics.todayCalls / (DAILY_FREE_TIER * 10)) * 100).toFixed(1)}%`],
      ];

      statsData.forEach(([label, value]) => {
        pdf.setFont('helvetica', 'bold');
        pdf.text(label, margin, yPosition);
        pdf.setFont('helvetica', 'normal');
        pdf.text(value, margin + 50, yPosition);
        yPosition += 6;
      });

      yPosition += 10;

      // Daily Usage Table
      pdf.setFontSize(14);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Uso Diário Detalhado (Últimos 14 dias)', margin, yPosition);
      yPosition += 8;

      // Table header
      pdf.setFillColor(240, 240, 240);
      pdf.rect(margin, yPosition - 4, pageWidth - (margin * 2), 8, 'F');
      pdf.setFontSize(8);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Data', margin + 2, yPosition);
      pdf.text('Predições', margin + 35, yPosition);
      pdf.text('Chamadas IA', margin + 65, yPosition);
      pdf.text('Custo', margin + 100, yPosition);
      pdf.text('% Free Tier', margin + 130, yPosition);
      yPosition += 7;

      pdf.setFont('helvetica', 'normal');
      const last14Days = dailyUsage.slice(-14);
      last14Days.forEach((day, index) => {
        if (yPosition > pageHeight - 30) {
          pdf.addPage();
          yPosition = margin;
        }
        
        if (index % 2 === 1) {
          pdf.setFillColor(250, 250, 250);
          pdf.rect(margin, yPosition - 4, pageWidth - (margin * 2), 6, 'F');
        }
        
        const freeTierUsage = ((day.aiCalls / (DAILY_FREE_TIER * 10)) * 100).toFixed(1);
        pdf.text(day.dateLabel, margin + 2, yPosition);
        pdf.text(day.predictions.toLocaleString(), margin + 35, yPosition);
        pdf.text(day.aiCalls.toLocaleString(), margin + 65, yPosition);
        pdf.text(`$${day.estimatedCost.toFixed(4)}`, margin + 100, yPosition);
        pdf.text(`${freeTierUsage}%`, margin + 130, yPosition);
        yPosition += 6;
      });

      yPosition += 10;

      // Projections & Recommendations
      if (yPosition > pageHeight - 60) {
        pdf.addPage();
        yPosition = margin;
      }

      pdf.setFontSize(14);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Projeções e Análise', margin, yPosition);
      yPosition += 8;

      pdf.setFontSize(10);
      pdf.setFont('helvetica', 'normal');
      
      const budgetPercentage = (costMetrics.projectedMonthCost / budgetLimit) * 100;
      let budgetStatus = 'Normal';
      let recommendation = 'O uso está dentro dos parâmetros esperados.';
      
      if (budgetPercentage >= 100) {
        budgetStatus = 'CRÍTICO';
        recommendation = 'A projeção ultrapassou o limite. Considere otimizar uso ou aumentar o orçamento.';
      } else if (budgetPercentage >= 90) {
        budgetStatus = 'Alto';
        recommendation = 'Projeção próxima do limite. Monitore de perto e considere ajustes.';
      } else if (budgetPercentage >= 75) {
        budgetStatus = 'Moderado';
        recommendation = 'Uso moderado. Continue monitorando a tendência.';
      }

      pdf.text(`Status do Orçamento: ${budgetStatus}`, margin, yPosition);
      yPosition += 6;
      
      const splitRecommendation = pdf.splitTextToSize(recommendation, pageWidth - (margin * 2));
      pdf.text(splitRecommendation, margin, yPosition);
      yPosition += splitRecommendation.length * 5 + 5;

      // Trend analysis
      const recentDays = dailyUsage.slice(-7);
      const olderDays = dailyUsage.slice(-14, -7);
      const recentAvg = recentDays.reduce((sum, d) => sum + d.aiCalls, 0) / 7;
      const olderAvg = olderDays.reduce((sum, d) => sum + d.aiCalls, 0) / 7;
      const trendPercentage = olderAvg > 0 ? ((recentAvg - olderAvg) / olderAvg) * 100 : 0;
      
      let trendText = 'Estável';
      if (trendPercentage > 10) trendText = `Crescente (+${trendPercentage.toFixed(1)}%)`;
      else if (trendPercentage < -10) trendText = `Decrescente (${trendPercentage.toFixed(1)}%)`;

      pdf.text(`Tendência de Uso (7 dias): ${trendText}`, margin, yPosition);
      yPosition += 10;

      // Footer
      pdf.setFontSize(8);
      pdf.setTextColor(128, 128, 128);
      pdf.text('Relatório gerado automaticamente pelo TipsterMax - Sistema de Análise de Custos de IA', margin, pageHeight - 10);
      pdf.text(`Página 1 de ${pdf.getNumberOfPages()}`, pageWidth - margin - 20, pageHeight - 10);

      // Save PDF
      const fileName = `relatorio-custos-ia-${format(today, 'yyyy-MM-dd')}.pdf`;
      pdf.save(fileName);

      toast({
        title: "Relatório exportado!",
        description: `Arquivo ${fileName} baixado com sucesso`,
      });
    } catch (error) {
      console.error('Error exporting PDF:', error);
      toast({
        title: "Erro ao exportar",
        description: "Não foi possível gerar o relatório PDF",
        variant: "destructive",
      });
    } finally {
      setExportingPdf(false);
    }
  };

  // Export Executive PDF Report for Stakeholders
  // Capture chart as image using html2canvas
  const captureChartAsImage = async (chartRef: React.RefObject<HTMLDivElement>): Promise<string | null> => {
    if (!chartRef.current) return null;
    
    try {
      const canvas = await html2canvas(chartRef.current, {
        backgroundColor: '#ffffff',
        scale: 2,
        logging: false,
        useCORS: true,
      });
      return canvas.toDataURL('image/png');
    } catch (error) {
      console.error('Error capturing chart:', error);
      return null;
    }
  };

  const exportExecutivePdfReport = async (language: 'pt' | 'en' = 'pt') => {
    setExportingExecutivePdf(true);
    
    const isEnglish = language === 'en';
    
    toast({
      title: isEnglish ? "Generating executive report..." : "Gerando relatório executivo...",
      description: isEnglish ? "Capturing charts and creating PDF..." : "Capturando gráficos e criando PDF...",
    });

    // Capture all charts as images
    const [dailyChartImage, monthlyChartImage, forecastChartImage, roiChartImage] = await Promise.all([
      captureChartAsImage(dailyChartRef),
      captureChartAsImage(monthlyChartRef),
      captureChartAsImage(forecastChartRef),
      captureChartAsImage(roiChartRef),
    ]);

    // Translations
    const t = {
      title: isEnglish ? 'Executive Report' : 'Relatório Executivo',
      subtitle: isEnglish ? 'ROI & AI Metrics' : 'ROI & Métricas de IA',
      generatedOn: isEnglish ? 'Generated on' : 'Gerado em',
      systemName: isEnglish ? 'TipsterMax - Sports Prediction System' : 'TipsterMax - Sistema de Previsões Esportivas',
      executiveSummary: isEnglish ? 'EXECUTIVE SUMMARY' : 'RESUMO EXECUTIVO',
      summaryLines: isEnglish ? [
        'This report presents a consolidated view of Artificial Intelligence usage',
        'in the TipsterMax system, including cost analysis, ROI and performance metrics.',
        `Analysis period: Last 6 months | Status: ${roiMetrics ? 'Optimized' : 'Under analysis'}`,
      ] : [
        'Este relatório apresenta uma visão consolidada do uso de Inteligência Artificial',
        'no sistema TipsterMax, incluindo análise de custos, ROI e métricas de performance.',
        `Período de análise: Últimos 6 meses | Status: ${roiMetrics ? 'Otimizado' : 'Em análise'}`,
      ],
      highlights: isEnglish ? 'Highlights:' : 'Destaques:',
      totalSavings: isEnglish ? 'Total Savings' : 'Economia Total',
      freeTier: isEnglish ? 'Free Tier' : 'Free Tier',
      kpiTitle: isEnglish ? 'Key Performance Indicators (KPIs)' : 'Indicadores-Chave de Performance (KPIs)',
      last6Months: isEnglish ? 'last 6 months' : 'últimos 6 meses',
      roi: 'ROI',
      returnOnInvestment: isEnglish ? 'return on investment' : 'retorno sobre investimento',
      actualCost: isEnglish ? 'Actual Cost' : 'Custo Real',
      optimized: isEnglish ? 'optimized' : 'otimizado',
      costWithoutOptimization: isEnglish ? 'Cost Without Optimization' : 'Custo Sem Otimização',
      potential: isEnglish ? 'potential' : 'potencial',
      monthlyRoiAnalysis: isEnglish ? 'Monthly ROI Analysis' : 'Análise de ROI Mensal',
      month: isEnglish ? 'Month' : 'Mês',
      potentialCost: isEnglish ? 'Potential Cost' : 'Custo Potencial',
      realCost: isEnglish ? 'Real Cost' : 'Custo Real',
      savings: isEnglish ? 'Savings' : 'Economia',
      savingsPercent: isEnglish ? '% Savings' : '% Economia',
      total: 'TOTAL',
      mlValidationTitle: isEnglish ? 'Machine Learning Model Validation & Forecasts' : 'Validação do Modelo de Machine Learning & Previsões',
      modelValidationMetrics: isEnglish ? 'Model Validation Metrics' : 'Métricas de Validação do Modelo',
      mapeDesc: isEnglish ? 'Mean Absolute Percentage Error' : 'Erro Percentual Médio Absoluto',
      rmseDesc: isEnglish ? 'Root Mean Square Error' : 'Raiz do Erro Quadrático Médio',
      maeDesc: isEnglish ? 'Mean Absolute Error' : 'Erro Médio Absoluto',
      r2Desc: isEnglish ? 'Coefficient of Determination' : 'Coeficiente de Determinação',
      biasLabel: isEnglish ? 'Bias' : 'Viés',
      biasDesc: isEnglish ? 'Systematic Bias' : 'Viés Sistemático',
      accuracy10: isEnglish ? 'Accuracy (±10%)' : 'Precisão (±10%)',
      accuracy10Desc: isEnglish ? 'Predictions within 10%' : 'Previsões dentro de 10%',
      modelQualityAssessment: isEnglish ? 'Model Quality Assessment' : 'Avaliação da Qualidade do Modelo',
      qualityExcellent: isEnglish ? 'EXCELLENT' : 'EXCELENTE',
      qualityExcellentDesc: isEnglish ? 'The model shows high accuracy and can be used with confidence for decision-making.' : 'O modelo apresenta alta precisão e pode ser usado com confiança para tomada de decisões.',
      qualityGood: isEnglish ? 'GOOD' : 'BOM',
      qualityGoodDesc: isEnglish ? 'The model has good accuracy. Continuous monitoring and periodic adjustments are recommended.' : 'O modelo tem boa precisão. Recomenda-se monitoramento contínuo e ajustes periódicos.',
      qualityAcceptable: isEnglish ? 'ACCEPTABLE' : 'ACEITÁVEL',
      qualityAcceptableDesc: isEnglish ? 'The model needs improvements. Consider adding more data or adjusting parameters.' : 'O modelo necessita melhorias. Considere adicionar mais dados ou ajustar parâmetros.',
      qualityAttention: isEnglish ? 'NEEDS ATTENTION' : 'REQUER ATENÇÃO',
      qualityAttentionDesc: isEnglish ? 'The model needs recalibration. Review input data and consider alternative models.' : 'O modelo precisa de recalibração. Revise os dados de entrada e considere modelos alternativos.',
      status: 'Status',
      costForecast: isEnglish ? 'Cost Forecast - Next 3 Months' : 'Previsão de Custos - Próximos 3 Meses',
      predictedCalls: isEnglish ? 'Predicted Calls' : 'Chamadas Previstas',
      predictedCost: isEnglish ? 'Predicted Cost' : 'Custo Previsto',
      ci95Lower: isEnglish ? '95% CI (Lower)' : 'IC 95% (Inferior)',
      ci95Upper: isEnglish ? '95% CI (Upper)' : 'IC 95% (Superior)',
      strategicRecommendations: isEnglish ? 'Strategic Recommendations' : 'Recomendações Estratégicas',
      recHighRoi: isEnglish ? '✓ High ROI - continue with current optimization strategy.' : '✓ ROI elevado - continue com a estratégia atual de otimização.',
      recFreeTier: isEnglish ? '✓ Free Tier underutilized - there is room to increase usage without costs.' : '✓ Free Tier subutilizado - há espaço para aumentar uso sem custos.',
      recMape: isEnglish ? '⚠ High MAPE - consider recalibrating the prediction model.' : '⚠ MAPE elevado - considere recalibrar o modelo de previsão.',
      recBudget: isEnglish ? '⚠ Projection near limit - monitor closely in the coming days.' : '⚠ Projeção próxima do limite - monitore de perto os próximos dias.',
      recAlerts: isEnglish ? '✓ Alert system active - contributing to savings.' : '✓ Sistema de alertas ativo - contribuindo para economia.',
      recDefault: isEnglish ? '✓ System operating within expected parameters.' : '✓ Sistema funcionando dentro dos parâmetros esperados.',
      usageMetricsSummary: isEnglish ? 'Usage Metrics Summary' : 'Resumo de Métricas de Uso',
      callsToday: isEnglish ? 'Calls Today' : 'Chamadas Hoje',
      costToday: isEnglish ? 'Cost Today' : 'Custo Hoje',
      callsWeek: isEnglish ? 'Calls Week' : 'Chamadas Semana',
      costWeek: isEnglish ? 'Cost Week' : 'Custo Semana',
      callsMonth: isEnglish ? 'Calls Month' : 'Chamadas Mês',
      costMonth: isEnglish ? 'Cost Month' : 'Custo Mês',
      dailyAverage: isEnglish ? 'Daily Average' : 'Média Diária',
      calls: isEnglish ? 'calls' : 'chamadas',
      monthlyProjection: isEnglish ? 'Monthly Projection' : 'Projeção Mensal',
      peakDay: isEnglish ? 'Peak Day' : 'Dia de Pico',
      budgetLimit: isEnglish ? 'Budget Limit' : 'Limite Orçamento',
      footer: isEnglish ? 'Executive Report - TipsterMax | Confidential' : 'Relatório Executivo - TipsterMax | Confidencial',
      page: isEnglish ? 'Page' : 'Página',
      of: isEnglish ? 'of' : 'de',
      exportSuccess: isEnglish ? 'Executive report exported!' : 'Relatório executivo exportado!',
      fileDownloaded: isEnglish ? 'File downloaded successfully' : 'Arquivo baixado com sucesso',
      exportError: isEnglish ? 'Export error' : 'Erro ao exportar',
      exportErrorDesc: isEnglish ? 'Could not generate executive PDF report' : 'Não foi possível gerar o relatório executivo PDF',
    };

    try {
      const today = new Date();
      const reportDate = isEnglish 
        ? format(today, "MM/dd/yyyy HH:mm")
        : format(today, "dd/MM/yyyy HH:mm", { locale: ptBR });
      
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const margin = 15;
      let yPosition = margin;

      // ============ PAGE 1: Cover & Executive Summary ============
      
      // Header with gradient effect simulation
      pdf.setFillColor(99, 102, 241); // Primary color
      pdf.rect(0, 0, pageWidth, 50, 'F');
      
      // Secondary gradient bar
      pdf.setFillColor(79, 70, 229); 
      pdf.rect(0, 45, pageWidth, 5, 'F');
      
      pdf.setTextColor(255, 255, 255);
      pdf.setFontSize(26);
      pdf.setFont('helvetica', 'bold');
      pdf.text(t.title, margin, 22);
      
      pdf.setFontSize(16);
      pdf.text(t.subtitle, margin, 32);
      
      pdf.setFontSize(10);
      pdf.setFont('helvetica', 'normal');
      pdf.text(`${t.generatedOn}: ${reportDate}`, margin, 42);
      pdf.text(t.systemName, pageWidth - margin - 70, 42);
      
      yPosition = 65;
      pdf.setTextColor(0, 0, 0);

      // Executive Summary Box
      pdf.setFillColor(248, 250, 252);
      pdf.roundedRect(margin, yPosition, pageWidth - (margin * 2), 45, 3, 3, 'F');
      pdf.setDrawColor(99, 102, 241);
      pdf.setLineWidth(0.5);
      pdf.roundedRect(margin, yPosition, pageWidth - (margin * 2), 45, 3, 3, 'S');
      
      pdf.setFontSize(12);
      pdf.setFont('helvetica', 'bold');
      pdf.setTextColor(99, 102, 241);
      pdf.text(t.executiveSummary, margin + 5, yPosition + 8);
      
      pdf.setTextColor(0, 0, 0);
      pdf.setFontSize(10);
      pdf.setFont('helvetica', 'normal');
      
      t.summaryLines.forEach((line, i) => {
        pdf.text(line, margin + 5, yPosition + 18 + (i * 6));
      });
      
      // Key Highlights
      pdf.setFont('helvetica', 'bold');
      pdf.text(t.highlights, margin + 5, yPosition + 38);
      pdf.setFont('helvetica', 'normal');
      
      const savingsVal = roiMetrics?.totalSavings ?? 0;
      const roiVal = roiMetrics?.roiPercentage ?? 0;
      const highlightText = isEnglish 
        ? `✓ Total Savings: $${savingsVal.toFixed(2)}  |  ✓ ROI: ${roiVal.toFixed(1)}%  |  ✓ Free Tier: ${(roiMetrics?.freeTierUtilization ?? 0).toFixed(1)}%`
        : `✓ Economia Total: $${savingsVal.toFixed(2)}  |  ✓ ROI: ${roiVal.toFixed(1)}%  |  ✓ Free Tier: ${(roiMetrics?.freeTierUtilization ?? 0).toFixed(1)}%`;
      pdf.text(highlightText, margin + 25, yPosition + 38);
      
      yPosition += 55;

      // ============ KPI Cards Section ============
      pdf.setFontSize(14);
      pdf.setFont('helvetica', 'bold');
      pdf.setTextColor(31, 41, 55);
      pdf.text(t.kpiTitle, margin, yPosition);
      yPosition += 10;

      // KPI Cards Grid (2x2)
      const cardWidth = (pageWidth - (margin * 2) - 10) / 2;
      const cardHeight = 30;
      
      const kpiData = [
        {
          title: t.totalSavings,
          value: `$${savingsVal.toFixed(2)}`,
          subtitle: t.last6Months,
          color: [34, 197, 94] as [number, number, number], // green
        },
        {
          title: t.roi,
          value: `${roiVal.toFixed(1)}%`,
          subtitle: t.returnOnInvestment,
          color: [99, 102, 241] as [number, number, number], // primary
        },
        {
          title: t.actualCost,
          value: `$${(roiMetrics?.actualCost ?? costMetrics.monthCost).toFixed(2)}`,
          subtitle: t.optimized,
          color: [59, 130, 246] as [number, number, number], // blue
        },
        {
          title: t.costWithoutOptimization,
          value: `$${(roiMetrics?.costWithoutOptimization ?? 0).toFixed(2)}`,
          subtitle: t.potential,
          color: [239, 68, 68] as [number, number, number], // red
        },
      ];

      kpiData.forEach((kpi, index) => {
        const x = margin + (index % 2) * (cardWidth + 10);
        const y = yPosition + Math.floor(index / 2) * (cardHeight + 8);
        
        // Card background
        pdf.setFillColor(255, 255, 255);
        pdf.roundedRect(x, y, cardWidth, cardHeight, 2, 2, 'F');
        
        // Left border accent
        pdf.setFillColor(kpi.color[0], kpi.color[1], kpi.color[2]);
        pdf.rect(x, y, 3, cardHeight, 'F');
        
        // Border
        pdf.setDrawColor(229, 231, 235);
        pdf.setLineWidth(0.3);
        pdf.roundedRect(x, y, cardWidth, cardHeight, 2, 2, 'S');
        
        // Title
        pdf.setFontSize(9);
        pdf.setFont('helvetica', 'normal');
        pdf.setTextColor(107, 114, 128);
        pdf.text(kpi.title, x + 8, y + 8);
        
        // Value
        pdf.setFontSize(16);
        pdf.setFont('helvetica', 'bold');
        pdf.setTextColor(kpi.color[0], kpi.color[1], kpi.color[2]);
        pdf.text(kpi.value, x + 8, y + 20);
        
        // Subtitle
        pdf.setFontSize(8);
        pdf.setFont('helvetica', 'normal');
        pdf.setTextColor(156, 163, 175);
        pdf.text(kpi.subtitle, x + 8, y + 26);
      });

      yPosition += (cardHeight * 2) + 25;

      // ============ ROI Analysis Section ============
      pdf.setFontSize(14);
      pdf.setFont('helvetica', 'bold');
      pdf.setTextColor(31, 41, 55);
      pdf.text(t.monthlyRoiAnalysis, margin, yPosition);
      yPosition += 8;

      // ROI Table Header
      pdf.setFillColor(99, 102, 241);
      pdf.rect(margin, yPosition, pageWidth - (margin * 2), 8, 'F');
      pdf.setFontSize(8);
      pdf.setFont('helvetica', 'bold');
      pdf.setTextColor(255, 255, 255);
      pdf.text(t.month, margin + 3, yPosition + 5.5);
      pdf.text(t.potentialCost, margin + 30, yPosition + 5.5);
      pdf.text(t.realCost, margin + 60, yPosition + 5.5);
      pdf.text(t.savings, margin + 90, yPosition + 5.5);
      pdf.text(t.freeTier, margin + 120, yPosition + 5.5);
      pdf.text(t.savingsPercent, margin + 150, yPosition + 5.5);
      yPosition += 8;

      // ROI Table Rows
      pdf.setTextColor(0, 0, 0);
      pdf.setFont('helvetica', 'normal');
      
      const roiBreakdown = roiMetrics?.monthlyBreakdown || [];
      roiBreakdown.forEach((m, index) => {
        if (index % 2 === 0) {
          pdf.setFillColor(248, 250, 252);
          pdf.rect(margin, yPosition, pageWidth - (margin * 2), 7, 'F');
        }
        
        const savingsPercent = m.potentialCost > 0 ? ((m.savings / m.potentialCost) * 100).toFixed(1) : '0.0';
        
        pdf.text(m.monthLabel, margin + 3, yPosition + 5);
        pdf.text(`$${m.potentialCost.toFixed(4)}`, margin + 30, yPosition + 5);
        pdf.text(`$${m.actualCost.toFixed(4)}`, margin + 60, yPosition + 5);
        
        pdf.setTextColor(34, 197, 94);
        pdf.text(`$${m.savings.toFixed(4)}`, margin + 90, yPosition + 5);
        pdf.setTextColor(0, 0, 0);
        
        pdf.text(`$${m.freeTierSavings.toFixed(4)}`, margin + 120, yPosition + 5);
        pdf.text(`${savingsPercent}%`, margin + 150, yPosition + 5);
        yPosition += 7;
      });

      // Total Row
      if (roiBreakdown.length > 0) {
        pdf.setFillColor(99, 102, 241);
        pdf.rect(margin, yPosition, pageWidth - (margin * 2), 8, 'F');
        pdf.setFont('helvetica', 'bold');
        pdf.setTextColor(255, 255, 255);
        
        const totalPotential = roiBreakdown.reduce((s, m) => s + m.potentialCost, 0);
        const totalActual = roiBreakdown.reduce((s, m) => s + m.actualCost, 0);
        const totalSavingsVal = roiBreakdown.reduce((s, m) => s + m.savings, 0);
        const totalFreeTier = roiBreakdown.reduce((s, m) => s + m.freeTierSavings, 0);
        const totalSavingsPercent = totalPotential > 0 ? ((totalSavingsVal / totalPotential) * 100).toFixed(1) : '0.0';
        
        pdf.text(t.total, margin + 3, yPosition + 5.5);
        pdf.text(`$${totalPotential.toFixed(4)}`, margin + 30, yPosition + 5.5);
        pdf.text(`$${totalActual.toFixed(4)}`, margin + 60, yPosition + 5.5);
        pdf.text(`$${totalSavingsVal.toFixed(4)}`, margin + 90, yPosition + 5.5);
        pdf.text(`$${totalFreeTier.toFixed(4)}`, margin + 120, yPosition + 5.5);
        pdf.text(`${totalSavingsPercent}%`, margin + 150, yPosition + 5.5);
        yPosition += 12;
      }

      // ============ PAGE 2: ML Model & Forecast ============
      pdf.addPage();
      yPosition = margin;
      
      // Header bar
      pdf.setFillColor(99, 102, 241);
      pdf.rect(0, 0, pageWidth, 20, 'F');
      pdf.setTextColor(255, 255, 255);
      pdf.setFontSize(14);
      pdf.setFont('helvetica', 'bold');
      pdf.text(t.mlValidationTitle, margin, 13);
      yPosition = 30;

      // Model Validation Metrics
      if (modelValidation) {
        pdf.setTextColor(31, 41, 55);
        pdf.setFontSize(12);
        pdf.setFont('helvetica', 'bold');
        pdf.text(t.modelValidationMetrics, margin, yPosition);
        yPosition += 8;

        // Metrics Grid
        const metricsData = [
          { label: 'MAPE', value: `${modelValidation.mape.toFixed(2)}%`, desc: t.mapeDesc },
          { label: 'RMSE', value: modelValidation.rmse.toFixed(2), desc: t.rmseDesc },
          { label: 'MAE', value: modelValidation.mae.toFixed(2), desc: t.maeDesc },
          { label: 'R²', value: modelValidation.r2.toFixed(4), desc: t.r2Desc },
          { label: t.biasLabel, value: modelValidation.bias.toFixed(2), desc: t.biasDesc },
          { label: t.accuracy10, value: `${modelValidation.accuracy90.toFixed(1)}%`, desc: t.accuracy10Desc },
        ];

        const metricCardWidth = (pageWidth - (margin * 2) - 20) / 3;
        const metricCardHeight = 22;

        metricsData.forEach((metric, index) => {
          const x = margin + (index % 3) * (metricCardWidth + 10);
          const y = yPosition + Math.floor(index / 3) * (metricCardHeight + 5);
          
          pdf.setFillColor(248, 250, 252);
          pdf.roundedRect(x, y, metricCardWidth, metricCardHeight, 2, 2, 'F');
          pdf.setDrawColor(229, 231, 235);
          pdf.setLineWidth(0.3);
          pdf.roundedRect(x, y, metricCardWidth, metricCardHeight, 2, 2, 'S');
          
          pdf.setFontSize(8);
          pdf.setFont('helvetica', 'normal');
          pdf.setTextColor(107, 114, 128);
          pdf.text(metric.label, x + 4, y + 6);
          
          pdf.setFontSize(14);
          pdf.setFont('helvetica', 'bold');
          pdf.setTextColor(99, 102, 241);
          pdf.text(metric.value, x + 4, y + 15);
          
          pdf.setFontSize(6);
          pdf.setFont('helvetica', 'normal');
          pdf.setTextColor(156, 163, 175);
          pdf.text(metric.desc, x + 4, y + 20);
        });

        yPosition += (metricCardHeight * 2) + 20;

        // Model Quality Assessment
        pdf.setFontSize(12);
        pdf.setFont('helvetica', 'bold');
        pdf.setTextColor(31, 41, 55);
        pdf.text(t.modelQualityAssessment, margin, yPosition);
        yPosition += 8;

        let qualityColor: [number, number, number];
        let qualityText: string;
        let qualityDescription: string;

        if (modelValidation.mape <= 10 && modelValidation.r2 >= 0.8) {
          qualityColor = [34, 197, 94];
          qualityText = t.qualityExcellent;
          qualityDescription = t.qualityExcellentDesc;
        } else if (modelValidation.mape <= 20 && modelValidation.r2 >= 0.6) {
          qualityColor = [99, 102, 241];
          qualityText = t.qualityGood;
          qualityDescription = t.qualityGoodDesc;
        } else if (modelValidation.mape <= 30 && modelValidation.r2 >= 0.4) {
          qualityColor = [245, 158, 11];
          qualityText = t.qualityAcceptable;
          qualityDescription = t.qualityAcceptableDesc;
        } else {
          qualityColor = [239, 68, 68];
          qualityText = t.qualityAttention;
          qualityDescription = t.qualityAttentionDesc;
        }

        pdf.setFillColor(qualityColor[0], qualityColor[1], qualityColor[2]);
        pdf.roundedRect(margin, yPosition, pageWidth - (margin * 2), 18, 3, 3, 'F');
        
        pdf.setTextColor(255, 255, 255);
        pdf.setFontSize(12);
        pdf.setFont('helvetica', 'bold');
        pdf.text(`${t.status}: ${qualityText}`, margin + 5, yPosition + 7);
        
        pdf.setFontSize(9);
        pdf.setFont('helvetica', 'normal');
        const splitDesc = pdf.splitTextToSize(qualityDescription, pageWidth - (margin * 2) - 10);
        pdf.text(splitDesc, margin + 5, yPosition + 14);
        
        yPosition += 25;
      }

      // Forecast Section
      pdf.setTextColor(31, 41, 55);
      pdf.setFontSize(12);
      pdf.setFont('helvetica', 'bold');
      pdf.text(t.costForecast, margin, yPosition);
      yPosition += 8;

      // Forecast Table
      pdf.setFillColor(99, 102, 241);
      pdf.rect(margin, yPosition, pageWidth - (margin * 2), 8, 'F');
      pdf.setFontSize(8);
      pdf.setFont('helvetica', 'bold');
      pdf.setTextColor(255, 255, 255);
      pdf.text(t.month, margin + 3, yPosition + 5.5);
      pdf.text(t.predictedCalls, margin + 35, yPosition + 5.5);
      pdf.text(t.predictedCost, margin + 75, yPosition + 5.5);
      pdf.text(t.ci95Lower, margin + 110, yPosition + 5.5);
      pdf.text(t.ci95Upper, margin + 145, yPosition + 5.5);
      yPosition += 8;

      pdf.setTextColor(0, 0, 0);
      pdf.setFont('helvetica', 'normal');

      const futureForecasts = forecastData.filter(f => !f.isHistorical);
      futureForecasts.forEach((f, index) => {
        if (index % 2 === 0) {
          pdf.setFillColor(248, 250, 252);
          pdf.rect(margin, yPosition, pageWidth - (margin * 2), 7, 'F');
        }
        
        pdf.text(f.monthLabel, margin + 3, yPosition + 5);
        pdf.text(f.predictedCalls.toLocaleString(), margin + 35, yPosition + 5);
        pdf.text(`$${f.predictedCost.toFixed(4)}`, margin + 75, yPosition + 5);
        pdf.text(f.confidence ? f.confidence.lower.toLocaleString() : '-', margin + 110, yPosition + 5);
        pdf.text(f.confidence ? f.confidence.upper.toLocaleString() : '-', margin + 145, yPosition + 5);
        yPosition += 7;
      });

      yPosition += 10;

      // ============ Strategic Recommendations ============
      pdf.setFontSize(12);
      pdf.setFont('helvetica', 'bold');
      pdf.setTextColor(31, 41, 55);
      pdf.text(t.strategicRecommendations, margin, yPosition);
      yPosition += 8;

      const recommendations = [];
      
      if (roiMetrics && roiMetrics.roiPercentage > 50) {
        recommendations.push(t.recHighRoi);
      }
      if (roiMetrics && roiMetrics.freeTierUtilization < 70) {
        recommendations.push(t.recFreeTier);
      }
      if (modelValidation && modelValidation.mape > 20) {
        recommendations.push(t.recMape);
      }
      if (costMetrics.projectedMonthCost > budgetLimit * 0.8) {
        recommendations.push(t.recBudget);
      }
      if (roiMetrics && roiMetrics.alertsTriggered > 5) {
        recommendations.push(t.recAlerts);
      }
      
      if (recommendations.length === 0) {
        recommendations.push(t.recDefault);
      }

      pdf.setFontSize(9);
      pdf.setFont('helvetica', 'normal');
      recommendations.forEach(rec => {
        pdf.text(rec, margin + 5, yPosition);
        yPosition += 6;
      });

      yPosition += 10;

      // ============ Usage Metrics Summary ============
      pdf.setFontSize(12);
      pdf.setFont('helvetica', 'bold');
      pdf.setTextColor(31, 41, 55);
      pdf.text(t.usageMetricsSummary, margin, yPosition);
      yPosition += 8;

      pdf.setFillColor(248, 250, 252);
      pdf.roundedRect(margin, yPosition, pageWidth - (margin * 2), 35, 3, 3, 'F');

      pdf.setFontSize(9);
      pdf.setFont('helvetica', 'normal');
      pdf.setTextColor(0, 0, 0);
      
      const usageMetricsData = [
        [`${t.callsToday}: ${costMetrics.todayCalls.toLocaleString()}`, `${t.costToday}: $${costMetrics.todayCost.toFixed(4)}`],
        [`${t.callsWeek}: ${costMetrics.weekCalls.toLocaleString()}`, `${t.costWeek}: $${costMetrics.weekCost.toFixed(4)}`],
        [`${t.callsMonth}: ${costMetrics.monthCalls.toLocaleString()}`, `${t.costMonth}: $${costMetrics.monthCost.toFixed(4)}`],
        [`${t.dailyAverage}: ${costMetrics.dailyAverage.toLocaleString()} ${t.calls}`, `${t.monthlyProjection}: $${costMetrics.projectedMonthCost.toFixed(4)}`],
        [`${t.peakDay}: ${costMetrics.peakDay} (${costMetrics.peakCalls.toLocaleString()} ${t.calls})`, `${t.budgetLimit}: $${budgetLimit.toFixed(2)}`],
      ];

      usageMetricsData.forEach((row, i) => {
        pdf.text(row[0], margin + 5, yPosition + 6 + (i * 6));
        pdf.text(row[1], margin + 95, yPosition + 6 + (i * 6));
      });

      yPosition += 45;

      // ============ PAGE 3: Visual Charts ============
      if (dailyChartImage || monthlyChartImage || forecastChartImage || roiChartImage) {
        pdf.addPage();
        yPosition = margin;
        
        // Header bar
        pdf.setFillColor(99, 102, 241);
        pdf.rect(0, 0, pageWidth, 20, 'F');
        pdf.setTextColor(255, 255, 255);
        pdf.setFontSize(14);
        pdf.setFont('helvetica', 'bold');
        pdf.text(isEnglish ? 'Visual Analytics & Charts' : 'Análise Visual & Gráficos', margin, 13);
        yPosition = 30;
        
        const chartWidth = pageWidth - (margin * 2);
        const chartHeight = 55;
        
        // Daily Usage Chart
        if (dailyChartImage) {
          pdf.setTextColor(31, 41, 55);
          pdf.setFontSize(11);
          pdf.setFont('helvetica', 'bold');
          pdf.text(isEnglish ? 'Daily AI Usage (last 30 days)' : 'Uso Diário de IA (últimos 30 dias)', margin, yPosition);
          yPosition += 5;
          
          pdf.addImage(dailyChartImage, 'PNG', margin, yPosition, chartWidth, chartHeight);
          yPosition += chartHeight + 12;
        }
        
        // Monthly Comparison Chart
        if (monthlyChartImage) {
          pdf.setTextColor(31, 41, 55);
          pdf.setFontSize(11);
          pdf.setFont('helvetica', 'bold');
          pdf.text(isEnglish ? 'Monthly Comparison (last 6 months)' : 'Comparativo Mensal (últimos 6 meses)', margin, yPosition);
          yPosition += 5;
          
          pdf.addImage(monthlyChartImage, 'PNG', margin, yPosition, chartWidth, chartHeight);
          yPosition += chartHeight + 12;
        }
        
        // Check if need new page
        if (yPosition > pageHeight - 80) {
          pdf.addPage();
          yPosition = margin;
          
          pdf.setFillColor(99, 102, 241);
          pdf.rect(0, 0, pageWidth, 20, 'F');
          pdf.setTextColor(255, 255, 255);
          pdf.setFontSize(14);
          pdf.setFont('helvetica', 'bold');
          pdf.text(isEnglish ? 'Visual Analytics & Charts (cont.)' : 'Análise Visual & Gráficos (cont.)', margin, 13);
          yPosition = 30;
        }
        
        // Forecast Chart
        if (forecastChartImage) {
          pdf.setTextColor(31, 41, 55);
          pdf.setFontSize(11);
          pdf.setFont('helvetica', 'bold');
          pdf.text(isEnglish ? 'Cost Forecast with Confidence Interval' : 'Previsão de Custos com Intervalo de Confiança', margin, yPosition);
          yPosition += 5;
          
          pdf.addImage(forecastChartImage, 'PNG', margin, yPosition, chartWidth, chartHeight);
          yPosition += chartHeight + 12;
        }
        
        // ROI Chart
        if (roiChartImage) {
          // Check if need new page
          if (yPosition > pageHeight - 80) {
            pdf.addPage();
            yPosition = margin;
            
            pdf.setFillColor(99, 102, 241);
            pdf.rect(0, 0, pageWidth, 20, 'F');
            pdf.setTextColor(255, 255, 255);
            pdf.setFontSize(14);
            pdf.setFont('helvetica', 'bold');
            pdf.text(isEnglish ? 'Visual Analytics & Charts (cont.)' : 'Análise Visual & Gráficos (cont.)', margin, 13);
            yPosition = 30;
          }
          
          pdf.setTextColor(31, 41, 55);
          pdf.setFontSize(11);
          pdf.setFont('helvetica', 'bold');
          pdf.text(isEnglish ? 'Monthly ROI & Savings' : 'ROI & Economia Mensal', margin, yPosition);
          yPosition += 5;
          
          pdf.addImage(roiChartImage, 'PNG', margin, yPosition, chartWidth, chartHeight);
          yPosition += chartHeight + 12;
        }
        
        // Chart Legend/Notes
        pdf.setFontSize(8);
        pdf.setFont('helvetica', 'italic');
        pdf.setTextColor(128, 128, 128);
        const chartNote = isEnglish 
          ? 'Note: Charts captured from real-time dashboard. Data reflects the current state at the time of report generation.'
          : 'Nota: Gráficos capturados do dashboard em tempo real. Os dados refletem o estado atual no momento da geração do relatório.';
        pdf.text(chartNote, margin, yPosition);
      }

      // Footer on all pages
      const totalPages = pdf.getNumberOfPages();
      for (let i = 1; i <= totalPages; i++) {
        pdf.setPage(i);
        pdf.setFontSize(8);
        pdf.setTextColor(128, 128, 128);
        pdf.text(t.footer, margin, pageHeight - 10);
        pdf.text(`${t.page} ${i} ${t.of} ${totalPages}`, pageWidth - margin - 25, pageHeight - 10);
      }

      // Save PDF
      const fileName = isEnglish 
        ? `executive-report-roi-ai-${format(today, 'yyyy-MM-dd')}.pdf`
        : `relatorio-executivo-roi-ia-${format(today, 'yyyy-MM-dd')}.pdf`;
      pdf.save(fileName);

      toast({
        title: t.exportSuccess,
        description: `${t.fileDownloaded}: ${fileName}`,
      });
    } catch (error) {
      console.error('Error exporting executive PDF:', error);
      toast({
        title: t.exportError,
        description: t.exportErrorDesc,
        variant: "destructive",
      });
    } finally {
      setExportingExecutivePdf(false);
    }
  };

  useEffect(() => {
    fetchAICosts();
    fetchNotificationHistory();
  }, [fetchAICosts, fetchNotificationHistory]);

  // Check alerts when metrics change
  useEffect(() => {
    if (costMetrics.projectedMonthCost > 0) {
      checkBudgetAlerts(costMetrics.projectedMonthCost);
    }
  }, [costMetrics.projectedMonthCost, checkBudgetAlerts]);

  const formatCurrency = (value: number) => {
    return `$${value.toFixed(4)}`;
  };

  const getUsageStatus = (calls: number, limit: number) => {
    const percentage = (calls / limit) * 100;
    if (percentage < 50) return { color: 'text-green-500', status: 'Normal' };
    if (percentage < 80) return { color: 'text-yellow-500', status: 'Moderado' };
    return { color: 'text-red-500', status: 'Alto' };
  };

  if (loading) {
    return (
      <Card className="p-6 border-border">
        <div className="space-y-4">
          <Skeleton className="h-6 w-48" />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map(i => (
              <Skeleton key={i} className="h-24 w-full" />
            ))}
          </div>
          <Skeleton className="h-64 w-full" />
        </div>
      </Card>
    );
  }

  const usageStatus = getUsageStatus(costMetrics.todayCalls, DAILY_FREE_TIER * 10);
  const budgetPercentage = (costMetrics.projectedMonthCost / budgetLimit) * 100;

  return (
    <Card className="p-6 border-border">
      {/* Budget Alerts */}
      {budgetAlerts.length > 0 && (
        <div className="mb-6 space-y-2">
          {budgetAlerts.map(alert => (
            <div 
              key={alert.id}
              className={`p-4 rounded-lg border flex items-start justify-between gap-3 ${
                alert.type === 'critical' 
                  ? 'bg-destructive/10 border-destructive/30 text-destructive' 
                  : 'bg-yellow-500/10 border-yellow-500/30 text-yellow-600'
              }`}
            >
              <div className="flex items-start gap-3">
                <AlertTriangle className={`h-5 w-5 mt-0.5 ${
                  alert.type === 'critical' ? 'text-destructive' : 'text-yellow-500'
                }`} />
                <div>
                  <p className="font-medium text-sm">{alert.message}</p>
                  <p className="text-xs opacity-70 mt-1">
                    {format(alert.timestamp, "dd/MM/yyyy HH:mm", { locale: ptBR })}
                  </p>
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => dismissAlert(alert.id)}
                className="h-6 w-6 p-0"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </div>
      )}

      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-primary/10 rounded-lg">
            <Brain className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h3 className="font-semibold text-lg">Análise de Custos de IA</h3>
            <p className="text-sm text-muted-foreground">
              Monitoramento e projeção de gastos
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="default"
                size="sm"
                disabled={exportingExecutivePdf}
                className="bg-primary hover:bg-primary/90"
              >
                {exportingExecutivePdf ? (
                  <Loader2 className="h-4 w-4 mr-1 animate-spin" />
                ) : (
                  <Briefcase className="h-4 w-4 mr-1" />
                )}
                Relatório Executivo
                <ChevronDown className="h-3 w-3 ml-1" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => exportExecutivePdfReport('pt')}>
                <Globe className="h-4 w-4 mr-2" />
                Português (PT-BR)
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => exportExecutivePdfReport('en')}>
                <Globe className="h-4 w-4 mr-2" />
                English (EN)
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Button
            variant="outline"
            size="sm"
            onClick={exportPdfReport}
            disabled={exportingPdf}
          >
            {exportingPdf ? (
              <Loader2 className="h-4 w-4 mr-1 animate-spin" />
            ) : (
              <FileDown className="h-4 w-4 mr-1" />
            )}
            PDF Detalhado
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setAlertsEnabled(!alertsEnabled)}
            className={alertsEnabled ? 'text-primary' : 'text-muted-foreground'}
          >
            {alertsEnabled ? <Bell className="h-4 w-4" /> : <BellOff className="h-4 w-4" />}
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setTempBudgetLimit(budgetLimit.toString());
              setShowBudgetSettings(!showBudgetSettings);
            }}
          >
            <Settings className="h-4 w-4 mr-1" />
            Limite: ${budgetLimit}
          </Button>
          <Badge variant="outline" className={`flex items-center gap-1 ${usageStatus.color}`}>
            <Sparkles className="h-3 w-3" />
            {usageStatus.status}
          </Badge>
        </div>
      </div>

      {/* Budget Settings Panel */}
      {showBudgetSettings && (
        <div className="mb-6 p-4 bg-muted/30 rounded-lg border border-border">
          <h4 className="font-medium mb-3 flex items-center gap-2">
            <Settings className="h-4 w-4" />
            Configurar Limite de Orçamento
          </h4>
          <div className="flex items-center gap-3">
            <div className="flex-1">
              <label className="text-sm text-muted-foreground mb-1 block">
                Limite mensal de gastos (USD)
              </label>
              <div className="flex items-center gap-2">
                <span className="text-muted-foreground">$</span>
                <Input
                  type="number"
                  value={tempBudgetLimit}
                  onChange={(e) => setTempBudgetLimit(e.target.value)}
                  placeholder="50.00"
                  className="w-32"
                  min="1"
                  step="1"
                />
              </div>
            </div>
            <div className="flex gap-2 mt-5">
              <Button variant="outline" size="sm" onClick={() => setShowBudgetSettings(false)}>
                Cancelar
              </Button>
              <Button size="sm" onClick={saveBudgetLimit}>
                Salvar
              </Button>
            </div>
          </div>
          <p className="text-xs text-muted-foreground mt-3">
            Você receberá alertas quando a projeção atingir 75%, 90% e 100% do limite.
          </p>
        </div>
      )}

      {/* Date Range Filter */}
      <div className="mb-6 p-4 bg-muted/20 rounded-lg border border-border">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-primary" />
            <span className="text-sm font-medium">Filtrar por Período</span>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowDateFilter(!showDateFilter)}
            className="h-7 px-2"
          >
            {showDateFilter ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </Button>
        </div>

        {/* Date Presets */}
        <div className="flex flex-wrap items-center gap-2">
          {[
            { value: '7d' as DatePreset, label: '7 dias' },
            { value: '14d' as DatePreset, label: '14 dias' },
            { value: '30d' as DatePreset, label: '30 dias' },
            { value: '90d' as DatePreset, label: '90 dias' },
            { value: 'custom' as DatePreset, label: 'Personalizado' },
          ].map((preset) => (
            <Button
              key={preset.value}
              variant={datePreset === preset.value ? 'default' : 'outline'}
              size="sm"
              onClick={() => {
                applyDatePreset(preset.value);
                if (preset.value !== 'custom') {
                  setShowDateFilter(false);
                }
              }}
              className="h-7 text-xs"
            >
              {preset.label}
            </Button>
          ))}
          
          {dateFrom && dateTo && (
            <Badge variant="secondary" className="ml-2 text-xs">
              {format(dateFrom, 'dd/MM/yy', { locale: ptBR })} - {format(dateTo, 'dd/MM/yy', { locale: ptBR })}
            </Badge>
          )}
        </div>

        {/* Custom Date Range Picker */}
        {showDateFilter && (
          <div className="mt-4 pt-4 border-t border-border">
            <div className="flex flex-wrap items-end gap-4">
              <div className="flex-1 min-w-[150px]">
                <label className="text-sm text-muted-foreground mb-2 block">Data Início</label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full justify-start text-left font-normal",
                        !dateFrom && "text-muted-foreground"
                      )}
                    >
                      <Calendar className="mr-2 h-4 w-4" />
                      {dateFrom ? format(dateFrom, "dd/MM/yyyy", { locale: ptBR }) : <span>Selecione</span>}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <CalendarComponent
                      mode="single"
                      selected={dateFrom}
                      onSelect={(date) => {
                        setDateFrom(date);
                        setDatePreset('custom');
                      }}
                      disabled={(date) => 
                        isAfter(date, new Date()) || 
                        (dateTo ? isAfter(date, dateTo) : false)
                      }
                      initialFocus
                      className="p-3 pointer-events-auto"
                    />
                  </PopoverContent>
                </Popover>
              </div>

              <div className="flex-1 min-w-[150px]">
                <label className="text-sm text-muted-foreground mb-2 block">Data Fim</label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full justify-start text-left font-normal",
                        !dateTo && "text-muted-foreground"
                      )}
                    >
                      <Calendar className="mr-2 h-4 w-4" />
                      {dateTo ? format(dateTo, "dd/MM/yyyy", { locale: ptBR }) : <span>Selecione</span>}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <CalendarComponent
                      mode="single"
                      selected={dateTo}
                      onSelect={(date) => {
                        setDateTo(date);
                        setDatePreset('custom');
                      }}
                      disabled={(date) => 
                        isAfter(date, new Date()) || 
                        (dateFrom ? isBefore(date, dateFrom) : false)
                      }
                      initialFocus
                      className="p-3 pointer-events-auto"
                    />
                  </PopoverContent>
                </Popover>
              </div>

              <Button
                size="sm"
                onClick={() => {
                  fetchAICosts();
                  setShowDateFilter(false);
                  toast({
                    title: "Filtro aplicado",
                    description: `Exibindo dados de ${format(dateFrom!, 'dd/MM/yy', { locale: ptBR })} a ${format(dateTo!, 'dd/MM/yy', { locale: ptBR })}`,
                  });
                }}
                disabled={!dateFrom || !dateTo}
              >
                Aplicar Filtro
              </Button>
            </div>

            <div className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
              <Calendar className="h-3 w-3" />
              <span>
                Período selecionado: {dateFrom && dateTo ? 
                  `${Math.ceil((dateTo.getTime() - dateFrom.getTime()) / (1000 * 60 * 60 * 24)) + 1} dias` : 
                  'Selecione as datas'}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Budget Progress Bar */}
      <div className="mb-6 p-4 bg-muted/20 rounded-lg border border-border">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium flex items-center gap-2">
            <DollarSign className="h-4 w-4 text-primary" />
            Projeção vs Limite de Orçamento
          </span>
          <span className={`text-sm font-medium ${
            budgetPercentage >= 100 ? 'text-destructive' :
            budgetPercentage >= 90 ? 'text-red-500' :
            budgetPercentage >= 75 ? 'text-yellow-500' : 'text-green-500'
          }`}>
            {budgetPercentage.toFixed(0)}%
          </span>
        </div>
        <div className="relative">
          <Progress 
            value={Math.min(budgetPercentage, 100)} 
            className={`h-3 ${
              budgetPercentage >= 100 ? '[&>div]:bg-destructive' :
              budgetPercentage >= 90 ? '[&>div]:bg-red-500' :
              budgetPercentage >= 75 ? '[&>div]:bg-yellow-500' : ''
            }`}
          />
          {/* Threshold markers */}
          <div className="absolute top-0 left-[75%] w-px h-3 bg-yellow-500/50" />
          <div className="absolute top-0 left-[90%] w-px h-3 bg-red-500/50" />
        </div>
        <div className="flex justify-between mt-2">
          <span className="text-xs text-muted-foreground">
            Projeção: ${costMetrics.projectedMonthCost.toFixed(4)}
          </span>
          <span className="text-xs text-muted-foreground">
            Limite: ${budgetLimit.toFixed(2)}
          </span>
        </div>
      </div>

      {/* Cost Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-muted/30 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <Clock className="h-4 w-4 text-blue-500" />
            <span className="text-sm text-muted-foreground">Hoje</span>
          </div>
          <div className="text-2xl font-bold">{costMetrics.todayCalls.toLocaleString()}</div>
          <div className="text-xs text-muted-foreground">
            chamadas IA
          </div>
          <div className="text-sm font-medium text-green-500 mt-1">
            {formatCurrency(costMetrics.todayCost)}
          </div>
        </div>

        <div className="bg-muted/30 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <Calendar className="h-4 w-4 text-purple-500" />
            <span className="text-sm text-muted-foreground">Esta Semana</span>
          </div>
          <div className="text-2xl font-bold">{costMetrics.weekCalls.toLocaleString()}</div>
          <div className="text-xs text-muted-foreground">
            chamadas IA
          </div>
          <div className="text-sm font-medium text-green-500 mt-1">
            {formatCurrency(costMetrics.weekCost)}
          </div>
        </div>

        <div className="bg-muted/30 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <BarChart3 className="h-4 w-4 text-orange-500" />
            <span className="text-sm text-muted-foreground">Este Mês</span>
          </div>
          <div className="text-2xl font-bold">{costMetrics.monthCalls.toLocaleString()}</div>
          <div className="text-xs text-muted-foreground">
            chamadas IA
          </div>
          <div className="text-sm font-medium text-green-500 mt-1">
            {formatCurrency(costMetrics.monthCost)}
          </div>
        </div>

        <div className="bg-gradient-to-br from-primary/20 to-accent/20 rounded-lg p-4 border border-primary/30">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp className="h-4 w-4 text-primary" />
            <span className="text-sm text-muted-foreground">Projeção Mensal</span>
          </div>
          <div className="text-2xl font-bold text-primary">
            {formatCurrency(costMetrics.projectedMonthCost)}
          </div>
          <div className="text-xs text-muted-foreground">
            estimado até fim do mês
          </div>
        </div>
      </div>

      {/* Daily Free Tier Usage */}
      <div className="mb-6 p-4 bg-muted/20 rounded-lg">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-primary" />
            Uso do Free Tier Hoje
          </span>
          <span className={`text-sm ${usageStatus.color}`}>
            {costMetrics.todayCalls.toLocaleString()} / {(DAILY_FREE_TIER * 10).toLocaleString()}
          </span>
        </div>
        <Progress 
          value={(costMetrics.todayCalls / (DAILY_FREE_TIER * 10)) * 100} 
          className="h-2"
        />
        <p className="text-xs text-muted-foreground mt-2">
          Lovable AI oferece tier generoso. Custos só aplicam após limite.
        </p>
      </div>

      {/* Usage Chart */}
      <div className="mb-6" ref={dailyChartRef}>
        <h4 className="font-medium mb-4 flex items-center gap-2">
          <BarChart3 className="h-4 w-4" />
          Uso Diário de IA (últimos 30 dias)
        </h4>
        <div className="h-64 bg-card rounded-lg p-2">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={dailyUsage}>
              <defs>
                <linearGradient id="aiCallsGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis 
                dataKey="dateLabel" 
                stroke="hsl(var(--muted-foreground))" 
                fontSize={10}
                interval="preserveStartEnd"
              />
              <YAxis 
                stroke="hsl(var(--muted-foreground))" 
                fontSize={10}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'hsl(var(--card))', 
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '8px'
                }}
                formatter={(value: number, name: string) => [
                  name === 'aiCalls' ? `${value} chamadas` : `${value} predições`,
                  name === 'aiCalls' ? 'Chamadas IA' : 'Predições'
                ]}
              />
              <Area 
                type="monotone" 
                dataKey="aiCalls" 
                stroke="hsl(var(--primary))" 
                fill="url(#aiCallsGradient)"
                strokeWidth={2}
              />
              <Line 
                type="monotone" 
                dataKey="predictions" 
                stroke="hsl(var(--accent))" 
                strokeWidth={2}
                dot={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Cost Breakdown Chart */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <h4 className="font-medium flex items-center gap-2">
            <DollarSign className="h-4 w-4" />
            Custo Estimado Diário
          </h4>
          <Button
            variant="outline"
            size="sm"
            onClick={exportDailyUsageCsv}
            className="h-8"
          >
            <FileSpreadsheet className="h-3.5 w-3.5 mr-1" />
            Exportar CSV
          </Button>
        </div>
        <div className="h-48">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={dailyUsage.slice(-14)}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis 
                dataKey="dateLabel" 
                stroke="hsl(var(--muted-foreground))" 
                fontSize={10}
              />
              <YAxis 
                stroke="hsl(var(--muted-foreground))" 
                fontSize={10}
                tickFormatter={(value) => `$${value}`}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'hsl(var(--card))', 
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '8px'
                }}
                formatter={(value: number) => [`$${value.toFixed(4)}`, 'Custo']}
              />
              <Bar 
                dataKey="estimatedCost" 
                fill="hsl(var(--primary))" 
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Statistics Summary */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <div className="bg-muted/20 rounded-lg p-3">
          <div className="text-xs text-muted-foreground mb-1">Média Diária</div>
          <div className="text-lg font-bold">{costMetrics.dailyAverage.toLocaleString()}</div>
          <div className="text-xs text-muted-foreground">chamadas/dia</div>
        </div>

        <div className="bg-muted/20 rounded-lg p-3">
          <div className="text-xs text-muted-foreground mb-1">Dia de Pico</div>
          <div className="text-lg font-bold">{costMetrics.peakDay}</div>
          <div className="text-xs text-muted-foreground">{costMetrics.peakCalls.toLocaleString()} chamadas</div>
        </div>

        <div className="bg-muted/20 rounded-lg p-3">
          <div className="text-xs text-muted-foreground mb-1">Custo por Predição</div>
          <div className="text-lg font-bold">${COST_PER_PREDICTION}</div>
          <div className="text-xs text-muted-foreground">após free tier</div>
        </div>
      </div>

      {/* Monthly Comparison Chart */}
      <div className="mt-6" ref={monthlyChartRef}>
        <div className="flex items-center justify-between mb-4">
          <h4 className="font-medium flex items-center gap-2">
            <Calendar className="h-4 w-4" />
            Comparativo Mensal (últimos 6 meses)
          </h4>
          <Button
            variant="outline"
            size="sm"
            onClick={exportMonthlyCsv}
            className="h-8"
          >
            <FileSpreadsheet className="h-3.5 w-3.5 mr-1" />
            Exportar CSV
          </Button>
        </div>
        <div className="h-64 bg-card rounded-lg p-2">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={monthlyData} barGap={0}>
              <defs>
                <linearGradient id="callsGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.9}/>
                  <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0.6}/>
                </linearGradient>
                <linearGradient id="costGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f97316" stopOpacity={0.9}/>
                  <stop offset="95%" stopColor="#f97316" stopOpacity={0.6}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis 
                dataKey="monthLabel" 
                stroke="hsl(var(--muted-foreground))" 
                fontSize={11}
              />
              <YAxis 
                yAxisId="left"
                stroke="hsl(var(--muted-foreground))" 
                fontSize={10}
                tickFormatter={(value) => value.toLocaleString()}
              />
              <YAxis 
                yAxisId="right"
                orientation="right"
                stroke="hsl(var(--muted-foreground))" 
                fontSize={10}
                tickFormatter={(value) => `$${value}`}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'hsl(var(--card))', 
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '8px'
                }}
                formatter={(value: number, name: string) => {
                  if (name === 'calls') return [value.toLocaleString(), 'Chamadas IA'];
                  if (name === 'cost') return [`$${value.toFixed(4)}`, 'Custo'];
                  if (name === 'predictions') return [value.toLocaleString(), 'Predições'];
                  return [value, name];
                }}
              />
              <Legend 
                formatter={(value) => {
                  if (value === 'calls') return 'Chamadas IA';
                  if (value === 'cost') return 'Custo Estimado';
                  if (value === 'predictions') return 'Predições';
                  return value;
                }}
              />
              <Bar 
                yAxisId="left"
                dataKey="calls" 
                fill="url(#callsGradient)"
                radius={[4, 4, 0, 0]}
                name="calls"
              />
              <Bar 
                yAxisId="right"
                dataKey="cost" 
                fill="url(#costGradient)"
                radius={[4, 4, 0, 0]}
                name="cost"
              />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Monthly Stats Summary */}
        {monthlyData.length >= 2 && (
          <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-3">
            <div className="bg-muted/20 rounded-lg p-3">
              <div className="text-xs text-muted-foreground mb-1">Mês Atual</div>
              <div className="text-lg font-bold">
                {monthlyData[monthlyData.length - 1]?.calls.toLocaleString()}
              </div>
              <div className="text-xs text-muted-foreground">chamadas</div>
            </div>
            <div className="bg-muted/20 rounded-lg p-3">
              <div className="text-xs text-muted-foreground mb-1">Mês Anterior</div>
              <div className="text-lg font-bold">
                {monthlyData[monthlyData.length - 2]?.calls.toLocaleString()}
              </div>
              <div className="text-xs text-muted-foreground">chamadas</div>
            </div>
            <div className="bg-muted/20 rounded-lg p-3">
              <div className="text-xs text-muted-foreground mb-1">Variação</div>
              {(() => {
                const current = monthlyData[monthlyData.length - 1]?.calls || 0;
                const previous = monthlyData[monthlyData.length - 2]?.calls || 1;
                const variation = ((current - previous) / previous) * 100;
                const isPositive = variation >= 0;
                return (
                  <>
                    <div className={`text-lg font-bold ${isPositive ? 'text-red-500' : 'text-green-500'}`}>
                      {isPositive ? '+' : ''}{variation.toFixed(1)}%
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {isPositive ? 'aumento' : 'redução'}
                    </div>
                  </>
                );
              })()}
            </div>
            <div className="bg-muted/20 rounded-lg p-3">
              <div className="text-xs text-muted-foreground mb-1">Média 6 Meses</div>
              <div className="text-lg font-bold">
                {Math.round(monthlyData.reduce((sum, m) => sum + m.calls, 0) / monthlyData.length).toLocaleString()}
              </div>
              <div className="text-xs text-muted-foreground">chamadas/mês</div>
            </div>
          </div>
        )}
      </div>

      {/* AI Cost Forecast Section - Machine Learning Prediction */}
      {forecastData.length > 0 && (
        <div className="mt-6" ref={forecastChartRef}>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h4 className="font-medium flex items-center gap-2">
                <Brain className="h-4 w-4 text-primary" />
                Previsão de Custos com Machine Learning
              </h4>
              <p className="text-xs text-muted-foreground mt-1">
                Regressão linear baseada nos últimos 6 meses
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={exportForecastCsv}
                className="h-8"
              >
                <FileSpreadsheet className="h-3.5 w-3.5 mr-1" />
                Exportar CSV
              </Button>
              <Badge variant="outline" className="text-xs">
                <Sparkles className="h-3 w-3 mr-1" />
                Previsão 3 meses
              </Badge>
            </div>
          </div>
          
          <div className="h-72 bg-card rounded-lg p-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={forecastData}>
                <defs>
                  <linearGradient id="historicalGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0.05}/>
                  </linearGradient>
                  <linearGradient id="forecastGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22c55e" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#22c55e" stopOpacity={0.05}/>
                  </linearGradient>
                  <linearGradient id="confidenceGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22c55e" stopOpacity={0.15}/>
                    <stop offset="95%" stopColor="#22c55e" stopOpacity={0.02}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis 
                  dataKey="monthLabel" 
                  stroke="hsl(var(--muted-foreground))" 
                  fontSize={11}
                />
                <YAxis 
                  stroke="hsl(var(--muted-foreground))" 
                  fontSize={10}
                  tickFormatter={(value) => value.toLocaleString()}
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'hsl(var(--card))', 
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px'
                  }}
                  formatter={(value: number | null, name: string, props: any) => {
                    if (value === null) return ['-', name];
                    if (name === 'calls') return [value.toLocaleString(), 'Chamadas (Real)'];
                    if (name === 'predictedCalls') {
                      const confidence = props.payload?.confidence;
                      if (confidence) {
                        return [
                          `${value.toLocaleString()} (${confidence.lower.toLocaleString()} - ${confidence.upper.toLocaleString()})`,
                          'Previsão (95% IC)'
                        ];
                      }
                      return [value.toLocaleString(), 'Previsão'];
                    }
                    return [value, name];
                  }}
                />
                <Legend 
                  formatter={(value) => {
                    if (value === 'calls') return 'Chamadas Reais';
                    if (value === 'predictedCalls') return 'Previsão ML';
                    return value;
                  }}
                />
                {/* Historical data area */}
                <Area 
                  type="monotone" 
                  dataKey="calls" 
                  stroke="hsl(var(--primary))" 
                  fill="url(#historicalGradient)"
                  strokeWidth={2}
                  dot={{ r: 4, fill: 'hsl(var(--primary))' }}
                  name="calls"
                  connectNulls={false}
                />
                {/* Prediction line */}
                <Line 
                  type="monotone" 
                  dataKey="predictedCalls" 
                  stroke="#22c55e" 
                  strokeWidth={2}
                  strokeDasharray="5 5"
                  dot={(props: any) => {
                    const { cx, cy, payload } = props;
                    if (payload?.isHistorical) {
                      return <circle cx={cx} cy={cy} r={3} fill="#22c55e" opacity={0.5} />;
                    }
                    return (
                      <circle cx={cx} cy={cy} r={5} fill="#22c55e" stroke="white" strokeWidth={2} />
                    );
                  }}
                  name="predictedCalls"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Forecast Summary Cards */}
          <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-3">
            {forecastData.filter(f => !f.isHistorical).map((forecast, index) => (
              <div 
                key={forecast.month}
                className={`rounded-lg p-3 border ${
                  index === 0 
                    ? 'bg-green-500/10 border-green-500/30' 
                    : 'bg-muted/20 border-border'
                }`}
              >
                <div className="flex items-center gap-2 mb-1">
                  <TrendingUp className={`h-3 w-3 ${index === 0 ? 'text-green-500' : 'text-muted-foreground'}`} />
                  <span className="text-xs text-muted-foreground">{forecast.monthLabel}</span>
                </div>
                <div className={`text-lg font-bold ${index === 0 ? 'text-green-600' : ''}`}>
                  {forecast.predictedCalls.toLocaleString()}
                </div>
                <div className="text-xs text-muted-foreground">
                  chamadas previstas
                </div>
                {forecast.confidence && (
                  <div className="text-xs text-muted-foreground mt-1">
                    IC 95%: {forecast.confidence.lower.toLocaleString()} - {forecast.confidence.upper.toLocaleString()}
                  </div>
                )}
                <div className="mt-2 pt-2 border-t border-border/50">
                  <div className="text-xs font-medium text-orange-500">
                    ~${forecast.predictedCost.toFixed(4)}
                  </div>
                  <div className="text-xs text-muted-foreground">custo estimado</div>
                </div>
              </div>
            ))}
            
            {/* Model Accuracy Card */}
            <div className="bg-gradient-to-br from-primary/10 to-accent/10 rounded-lg p-3 border border-primary/20">
              <div className="flex items-center gap-2 mb-1">
                <Brain className="h-3 w-3 text-primary" />
                <span className="text-xs text-muted-foreground">Modelo ML</span>
              </div>
              <div className="text-lg font-bold text-primary">
                Regressão Linear
              </div>
              <div className="text-xs text-muted-foreground">
                Baseado em 6 meses
              </div>
              <div className="mt-2 pt-2 border-t border-primary/20">
                <div className="text-xs text-muted-foreground">
                  Intervalo de confiança: 95%
                </div>
              </div>
            </div>
          </div>

          {/* Trend Analysis */}
          <div className="mt-4 p-4 bg-muted/20 rounded-lg border border-border">
            <h5 className="text-sm font-medium mb-3 flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              Análise de Tendência
            </h5>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {(() => {
                const lastMonth = monthlyData[monthlyData.length - 1];
                const nextMonthForecast = forecastData.find(f => !f.isHistorical);
                const threeMonthForecast = forecastData[forecastData.length - 1];
                
                const monthlyGrowth = lastMonth && nextMonthForecast 
                  ? ((nextMonthForecast.predictedCalls - lastMonth.calls) / lastMonth.calls) * 100
                  : 0;
                
                const threeMonthGrowth = lastMonth && threeMonthForecast
                  ? ((threeMonthForecast.predictedCalls - lastMonth.calls) / lastMonth.calls) * 100
                  : 0;

                const avgHistorical = monthlyData.reduce((sum, m) => sum + m.calls, 0) / monthlyData.length;
                const avgForecast = forecastData.filter(f => !f.isHistorical).reduce((sum, f) => sum + f.predictedCalls, 0) / 3;
                const trendDirection = avgForecast > avgHistorical ? 'crescente' : avgForecast < avgHistorical ? 'decrescente' : 'estável';

                return (
                  <>
                    <div className="text-center">
                      <div className="text-xs text-muted-foreground mb-1">Próximo Mês</div>
                      <div className={`text-xl font-bold ${monthlyGrowth >= 0 ? 'text-red-500' : 'text-green-500'}`}>
                        {monthlyGrowth >= 0 ? '+' : ''}{monthlyGrowth.toFixed(1)}%
                      </div>
                      <div className="text-xs text-muted-foreground">vs mês atual</div>
                    </div>
                    <div className="text-center">
                      <div className="text-xs text-muted-foreground mb-1">Em 3 Meses</div>
                      <div className={`text-xl font-bold ${threeMonthGrowth >= 0 ? 'text-red-500' : 'text-green-500'}`}>
                        {threeMonthGrowth >= 0 ? '+' : ''}{threeMonthGrowth.toFixed(1)}%
                      </div>
                      <div className="text-xs text-muted-foreground">crescimento total</div>
                    </div>
                    <div className="text-center">
                      <div className="text-xs text-muted-foreground mb-1">Tendência</div>
                      <div className={`text-xl font-bold capitalize ${
                        trendDirection === 'crescente' ? 'text-red-500' : 
                        trendDirection === 'decrescente' ? 'text-green-500' : 'text-yellow-500'
                      }`}>
                        {trendDirection}
                      </div>
                      <div className="text-xs text-muted-foreground">padrão identificado</div>
                    </div>
                  </>
                );
              })()}
            </div>
          </div>
        </div>
      )}

      {/* Model Validation Section */}
      {modelValidation && (
        <div className="mt-6">
          <div 
            className="flex items-center justify-between cursor-pointer p-3 bg-gradient-to-r from-primary/5 to-accent/5 rounded-lg hover:from-primary/10 hover:to-accent/10 transition-colors border border-primary/20"
            onClick={() => setShowModelValidation(!showModelValidation)}
          >
            <div className="flex items-center gap-2">
              <Target className="h-4 w-4 text-primary" />
              <span className="font-medium text-sm">Validação do Modelo ML</span>
              <Badge 
                variant={modelValidation.mape <= 15 ? "default" : modelValidation.mape <= 30 ? "secondary" : "destructive"}
                className="text-xs"
              >
                MAPE: {modelValidation.mape.toFixed(1)}%
              </Badge>
              {modelValidation.r2 >= 0.7 && (
                <Badge variant="outline" className="text-xs bg-green-500/10 text-green-600 border-green-500/30">
                  <CheckCircle2 className="h-3 w-3 mr-1" />
                  Bom Ajuste
                </Badge>
              )}
            </div>
            {showModelValidation ? (
              <ChevronUp className="h-4 w-4 text-muted-foreground" />
            ) : (
              <ChevronDown className="h-4 w-4 text-muted-foreground" />
            )}
          </div>

          {showModelValidation && (
            <div className="mt-3 space-y-4">
              {/* Metrics Overview */}
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
                <div className="bg-muted/20 rounded-lg p-3 text-center border border-border">
                  <div className="text-xs text-muted-foreground mb-1">MAPE</div>
                  <div className={`text-lg font-bold ${
                    modelValidation.mape <= 15 ? 'text-green-500' : 
                    modelValidation.mape <= 30 ? 'text-yellow-500' : 'text-red-500'
                  }`}>
                    {modelValidation.mape.toFixed(1)}%
                  </div>
                  <div className="text-xs text-muted-foreground">Erro Médio %</div>
                </div>

                <div className="bg-muted/20 rounded-lg p-3 text-center border border-border">
                  <div className="text-xs text-muted-foreground mb-1">MAE</div>
                  <div className="text-lg font-bold">
                    {modelValidation.mae.toFixed(0)}
                  </div>
                  <div className="text-xs text-muted-foreground">Erro Absoluto</div>
                </div>

                <div className="bg-muted/20 rounded-lg p-3 text-center border border-border">
                  <div className="text-xs text-muted-foreground mb-1">RMSE</div>
                  <div className="text-lg font-bold">
                    {modelValidation.rmse.toFixed(0)}
                  </div>
                  <div className="text-xs text-muted-foreground">Raiz Erro Quad.</div>
                </div>

                <div className="bg-muted/20 rounded-lg p-3 text-center border border-border">
                  <div className="text-xs text-muted-foreground mb-1">R²</div>
                  <div className={`text-lg font-bold ${
                    modelValidation.r2 >= 0.7 ? 'text-green-500' : 
                    modelValidation.r2 >= 0.4 ? 'text-yellow-500' : 'text-red-500'
                  }`}>
                    {(modelValidation.r2 * 100).toFixed(1)}%
                  </div>
                  <div className="text-xs text-muted-foreground">Variância Explicada</div>
                </div>

                <div className="bg-muted/20 rounded-lg p-3 text-center border border-border">
                  <div className="text-xs text-muted-foreground mb-1">Viés</div>
                  <div className={`text-lg font-bold ${
                    modelValidation.bias > 0 ? 'text-red-500' : 'text-green-500'
                  }`}>
                    {modelValidation.bias > 0 ? '+' : ''}{modelValidation.bias.toFixed(0)}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {modelValidation.bias > 0 ? 'Super-estima' : 'Sub-estima'}
                  </div>
                </div>

                <div className="bg-muted/20 rounded-lg p-3 text-center border border-border">
                  <div className="text-xs text-muted-foreground mb-1">Precisão ±10%</div>
                  <div className={`text-lg font-bold ${
                    modelValidation.accuracy90 >= 70 ? 'text-green-500' : 
                    modelValidation.accuracy90 >= 50 ? 'text-yellow-500' : 'text-red-500'
                  }`}>
                    {modelValidation.accuracy90.toFixed(0)}%
                  </div>
                  <div className="text-xs text-muted-foreground">Dentro ±10%</div>
                </div>
              </div>

              {/* Comparison Chart */}
              <div className="p-4 bg-muted/10 rounded-lg border border-border">
                <h5 className="text-sm font-medium mb-3 flex items-center gap-2">
                  <Activity className="h-4 w-4" />
                  Previsto vs Real (Últimos 6 Meses)
                </h5>
                <div className="h-48">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={modelValidation.monthlyComparison}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                      <XAxis 
                        dataKey="monthLabel" 
                        stroke="hsl(var(--muted-foreground))" 
                        fontSize={11}
                      />
                      <YAxis 
                        stroke="hsl(var(--muted-foreground))" 
                        fontSize={10}
                        tickFormatter={(value) => value.toLocaleString()}
                      />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: 'hsl(var(--card))', 
                          border: '1px solid hsl(var(--border))',
                          borderRadius: '8px'
                        }}
                        formatter={(value: number, name: string) => [
                          value.toLocaleString(),
                          name === 'actual' ? 'Real' : 'Previsto'
                        ]}
                      />
                      <Legend 
                        formatter={(value) => value === 'actual' ? 'Real' : 'Previsto'}
                      />
                      <Bar dataKey="actual" fill="hsl(var(--primary))" name="actual" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="predicted" fill="#22c55e" name="predicted" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Monthly Comparison Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="py-2 px-3 text-left text-muted-foreground font-medium">Mês</th>
                      <th className="py-2 px-3 text-right text-muted-foreground font-medium">Real</th>
                      <th className="py-2 px-3 text-right text-muted-foreground font-medium">Previsto</th>
                      <th className="py-2 px-3 text-right text-muted-foreground font-medium">Erro</th>
                      <th className="py-2 px-3 text-right text-muted-foreground font-medium">Erro %</th>
                      <th className="py-2 px-3 text-center text-muted-foreground font-medium">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {modelValidation.monthlyComparison.map((row) => (
                      <tr key={row.month} className="border-b border-border/50 hover:bg-muted/20">
                        <td className="py-2 px-3 font-medium">{row.monthLabel}</td>
                        <td className="py-2 px-3 text-right">{row.actual.toLocaleString()}</td>
                        <td className="py-2 px-3 text-right">{row.predicted.toLocaleString()}</td>
                        <td className={`py-2 px-3 text-right ${row.error > 0 ? 'text-red-500' : 'text-green-500'}`}>
                          {row.error > 0 ? '+' : ''}{row.error.toLocaleString()}
                        </td>
                        <td className={`py-2 px-3 text-right ${Math.abs(row.percentError) <= 10 ? 'text-green-500' : Math.abs(row.percentError) <= 20 ? 'text-yellow-500' : 'text-red-500'}`}>
                          {row.percentError > 0 ? '+' : ''}{row.percentError.toFixed(1)}%
                        </td>
                        <td className="py-2 px-3 text-center">
                          {Math.abs(row.percentError) <= 10 ? (
                            <CheckCircle2 className="h-4 w-4 text-green-500 mx-auto" />
                          ) : (
                            <XCircle className="h-4 w-4 text-red-500 mx-auto" />
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Model Quality Interpretation */}
              <div className={`p-4 rounded-lg border ${
                modelValidation.mape <= 15 && modelValidation.r2 >= 0.7 
                  ? 'bg-green-500/5 border-green-500/20' 
                  : modelValidation.mape <= 30 
                    ? 'bg-yellow-500/5 border-yellow-500/20' 
                    : 'bg-red-500/5 border-red-500/20'
              }`}>
                <h5 className="text-sm font-medium mb-2 flex items-center gap-2">
                  <Brain className="h-4 w-4" />
                  Interpretação da Qualidade do Modelo
                </h5>
                <div className="text-xs text-muted-foreground space-y-1">
                  {modelValidation.mape <= 15 && modelValidation.r2 >= 0.7 ? (
                    <>
                      <p className="text-green-600 font-medium">✅ Modelo com excelente precisão</p>
                      <p>O modelo está calibrado adequadamente com erro médio abaixo de 15% e R² acima de 70%. As previsões são confiáveis para planejamento de orçamento.</p>
                    </>
                  ) : modelValidation.mape <= 30 ? (
                    <>
                      <p className="text-yellow-600 font-medium">⚠️ Modelo com precisão moderada</p>
                      <p>O modelo apresenta variabilidade moderada. Considere usar as previsões com margem de segurança adicional. Recomendado coletar mais dados históricos.</p>
                    </>
                  ) : (
                    <>
                      <p className="text-red-600 font-medium">❌ Modelo necessita calibração</p>
                      <p>O erro médio está acima de 30%. Isso pode indicar padrões não-lineares nos dados ou eventos atípicos. As previsões devem ser usadas apenas como referência.</p>
                    </>
                  )}
                  <p className="mt-2 pt-2 border-t border-border/50">
                    <span className="font-medium">Última calibração:</span> {format(modelValidation.lastCalibration, "dd/MM/yyyy HH:mm", { locale: ptBR })}
                  </p>
                </div>
              </div>

              {/* Export Button */}
              <div className="flex justify-end">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    const headers = ['Mês', 'Real', 'Previsto', 'Erro', 'Erro %'];
                    const rows = modelValidation.monthlyComparison.map(r => [
                      r.monthLabel,
                      r.actual.toString(),
                      r.predicted.toString(),
                      r.error.toString(),
                      r.percentError.toFixed(2) + '%'
                    ]);
                    
                    rows.push([]);
                    rows.push(['=== MÉTRICAS DO MODELO ===']);
                    rows.push(['MAPE', modelValidation.mape.toFixed(2) + '%']);
                    rows.push(['MAE', modelValidation.mae.toFixed(2)]);
                    rows.push(['RMSE', modelValidation.rmse.toFixed(2)]);
                    rows.push(['R²', (modelValidation.r2 * 100).toFixed(2) + '%']);
                    rows.push(['Viés', modelValidation.bias.toFixed(2)]);
                    rows.push(['Precisão ±10%', modelValidation.accuracy90.toFixed(0) + '%']);
                    rows.push(['Calibrado em', format(modelValidation.lastCalibration, 'dd/MM/yyyy HH:mm', { locale: ptBR })]);
                    
                    const csvContent = [headers.join(';'), ...rows.map(r => r.join(';'))].join('\n');
                    const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' });
                    const link = document.createElement('a');
                    link.href = URL.createObjectURL(blob);
                    link.download = `validacao-modelo-ia-${format(new Date(), 'yyyy-MM-dd')}.csv`;
                    link.click();
                    
                    toast({
                      title: "CSV exportado!",
                      description: "Métricas de validação do modelo exportadas",
                    });
                  }}
                  className="h-8"
                >
                  <FileSpreadsheet className="h-3.5 w-3.5 mr-1" />
                  Exportar Validação CSV
                </Button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ROI Dashboard Section */}
      {roiMetrics && (
        <div className="mt-6">
          <div 
            className="flex items-center justify-between cursor-pointer p-3 bg-gradient-to-r from-green-500/10 to-emerald-500/10 rounded-lg hover:from-green-500/15 hover:to-emerald-500/15 transition-colors border border-green-500/20"
            onClick={() => setShowROIDashboard(!showROIDashboard)}
          >
            <div className="flex items-center gap-2">
              <PiggyBank className="h-4 w-4 text-green-600" />
              <span className="font-medium text-sm">Dashboard de ROI & Economia</span>
              <Badge variant="outline" className="text-xs bg-green-500/10 text-green-600 border-green-500/30">
                ${roiMetrics.totalSavings.toFixed(2)} economizados
              </Badge>
              {roiMetrics.roiPercentage > 0 && (
                <Badge variant="outline" className="text-xs">
                  <TrendingDown className="h-3 w-3 mr-1 text-green-500" />
                  {roiMetrics.roiPercentage}% ROI
                </Badge>
              )}
            </div>
            {showROIDashboard ? (
              <ChevronUp className="h-4 w-4 text-muted-foreground" />
            ) : (
              <ChevronDown className="h-4 w-4 text-muted-foreground" />
            )}
          </div>

          {showROIDashboard && (
            <div className="mt-3 space-y-4">
              {/* ROI Summary Cards */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div className="bg-gradient-to-br from-green-500/10 to-emerald-500/10 rounded-lg p-4 border border-green-500/20">
                  <div className="flex items-center gap-2 mb-2">
                    <DollarSign className="h-4 w-4 text-green-600" />
                    <span className="text-xs text-muted-foreground">Economia Total</span>
                  </div>
                  <div className="text-2xl font-bold text-green-600">
                    ${roiMetrics.totalSavings.toFixed(2)}
                  </div>
                  <div className="text-xs text-muted-foreground mt-1">
                    últimos {roiMetrics.monthlyBreakdown.length} meses
                  </div>
                </div>

                <div className="bg-muted/20 rounded-lg p-4 border border-border">
                  <div className="flex items-center gap-2 mb-2">
                    <Percent className="h-4 w-4 text-primary" />
                    <span className="text-xs text-muted-foreground">ROI</span>
                  </div>
                  <div className="text-2xl font-bold text-primary">
                    {roiMetrics.roiPercentage}%
                  </div>
                  <div className="text-xs text-muted-foreground mt-1">
                    retorno sobre custo
                  </div>
                </div>

                <div className="bg-muted/20 rounded-lg p-4 border border-border">
                  <div className="flex items-center gap-2 mb-2">
                    <Bell className="h-4 w-4 text-yellow-500" />
                    <span className="text-xs text-muted-foreground">Alertas Acionados</span>
                  </div>
                  <div className="text-2xl font-bold">
                    {roiMetrics.alertsTriggered}
                  </div>
                  <div className="text-xs text-muted-foreground mt-1">
                    economia estimada: ${(roiMetrics.alertsTriggered * 5).toFixed(2)}
                  </div>
                </div>

                <div className="bg-muted/20 rounded-lg p-4 border border-border">
                  <div className="flex items-center gap-2 mb-2">
                    <Sparkles className="h-4 w-4 text-blue-500" />
                    <span className="text-xs text-muted-foreground">Free Tier</span>
                  </div>
                  <div className="text-2xl font-bold">
                    {roiMetrics.freeTierUtilization.toFixed(0)}%
                  </div>
                  <div className="text-xs text-muted-foreground mt-1">
                    utilização aproveitada
                  </div>
                </div>
              </div>

              {/* Cost Comparison */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 bg-muted/10 rounded-lg border border-border">
                  <h5 className="text-sm font-medium mb-3 flex items-center gap-2">
                    <Wallet className="h-4 w-4" />
                    Comparativo de Custos
                  </h5>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Custo sem otimização</span>
                      <span className="font-medium text-red-500">${roiMetrics.costWithoutOptimization.toFixed(2)}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Custo real</span>
                      <span className="font-medium text-green-500">${roiMetrics.actualCost.toFixed(2)}</span>
                    </div>
                    <div className="border-t border-border pt-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">Economia</span>
                        <span className="font-bold text-green-600">
                          ${(roiMetrics.costWithoutOptimization - roiMetrics.actualCost).toFixed(2)}
                        </span>
                      </div>
                    </div>
                    <Progress 
                      value={100 - ((roiMetrics.actualCost / roiMetrics.costWithoutOptimization) * 100)} 
                      className="h-2 bg-red-200"
                    />
                    <div className="text-xs text-muted-foreground text-center">
                      {((1 - (roiMetrics.actualCost / roiMetrics.costWithoutOptimization)) * 100).toFixed(0)}% de economia
                    </div>
                  </div>
                </div>

                <div className="p-4 bg-muted/10 rounded-lg border border-border" ref={roiChartRef}>
                  <h5 className="text-sm font-medium mb-3 flex items-center gap-2">
                    <BarChart3 className="h-4 w-4" />
                    Economia por Mês
                  </h5>
                  <div className="h-32 bg-card rounded-lg p-2">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={roiMetrics.monthlyBreakdown}>
                        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                        <XAxis 
                          dataKey="monthLabel" 
                          stroke="hsl(var(--muted-foreground))" 
                          fontSize={10}
                        />
                        <YAxis 
                          stroke="hsl(var(--muted-foreground))" 
                          fontSize={10}
                          tickFormatter={(v) => `$${v}`}
                        />
                        <Tooltip 
                          contentStyle={{ 
                            backgroundColor: 'hsl(var(--card))', 
                            border: '1px solid hsl(var(--border))',
                            borderRadius: '8px',
                            fontSize: '12px'
                          }}
                          formatter={(value: number) => [`$${value.toFixed(4)}`, '']}
                        />
                        <Bar dataKey="savings" fill="#22c55e" name="Economia" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>

              {/* Monthly Breakdown Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="py-2 px-3 text-left text-muted-foreground font-medium">Mês</th>
                      <th className="py-2 px-3 text-right text-muted-foreground font-medium">Custo Potencial</th>
                      <th className="py-2 px-3 text-right text-muted-foreground font-medium">Custo Real</th>
                      <th className="py-2 px-3 text-right text-muted-foreground font-medium">Economia</th>
                      <th className="py-2 px-3 text-right text-muted-foreground font-medium">Free Tier</th>
                    </tr>
                  </thead>
                  <tbody>
                    {roiMetrics.monthlyBreakdown.map((row) => (
                      <tr key={row.month} className="border-b border-border/50 hover:bg-muted/20">
                        <td className="py-2 px-3 font-medium">{row.monthLabel}</td>
                        <td className="py-2 px-3 text-right text-red-500">${row.potentialCost.toFixed(4)}</td>
                        <td className="py-2 px-3 text-right">${row.actualCost.toFixed(4)}</td>
                        <td className="py-2 px-3 text-right text-green-500 font-medium">${row.savings.toFixed(4)}</td>
                        <td className="py-2 px-3 text-right text-blue-500">${row.freeTierSavings.toFixed(4)}</td>
                      </tr>
                    ))}
                    <tr className="bg-muted/20 font-medium">
                      <td className="py-2 px-3">TOTAL</td>
                      <td className="py-2 px-3 text-right text-red-500">
                        ${roiMetrics.costWithoutOptimization.toFixed(4)}
                      </td>
                      <td className="py-2 px-3 text-right">
                        ${roiMetrics.actualCost.toFixed(4)}
                      </td>
                      <td className="py-2 px-3 text-right text-green-500">
                        ${roiMetrics.totalSavings.toFixed(4)}
                      </td>
                      <td className="py-2 px-3 text-right text-blue-500">
                        ${roiMetrics.monthlyBreakdown.reduce((sum, m) => sum + m.freeTierSavings, 0).toFixed(4)}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Optimization Tips */}
              <div className="p-4 bg-primary/5 border border-primary/20 rounded-lg">
                <h5 className="text-sm font-medium mb-3 flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-primary" />
                  Otimizações Aplicadas
                </h5>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5" />
                    <div>
                      <div className="text-xs font-medium">Free Tier Lovable AI</div>
                      <div className="text-xs text-muted-foreground">
                        {DAILY_FREE_TIER.toLocaleString()} chamadas/dia gratuitas
                      </div>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5" />
                    <div>
                      <div className="text-xs font-medium">Sistema de Alertas</div>
                      <div className="text-xs text-muted-foreground">
                        {roiMetrics.alertsTriggered} alertas preveniram gastos extras
                      </div>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5" />
                    <div>
                      <div className="text-xs font-medium">Monitoramento ML</div>
                      <div className="text-xs text-muted-foreground">
                        Previsões ajudam no planejamento de budget
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Export Button */}
              <div className="flex justify-end">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    const headers = ['Mês', 'Custo Potencial (USD)', 'Custo Real (USD)', 'Economia (USD)', 'Free Tier (USD)'];
                    const rows = roiMetrics.monthlyBreakdown.map(r => [
                      r.monthLabel,
                      r.potentialCost.toFixed(4),
                      r.actualCost.toFixed(4),
                      r.savings.toFixed(4),
                      r.freeTierSavings.toFixed(4)
                    ]);
                    
                    rows.push([]);
                    rows.push(['=== RESUMO DE ROI ===']);
                    rows.push(['Economia Total', `$${roiMetrics.totalSavings.toFixed(2)}`]);
                    rows.push(['ROI', `${roiMetrics.roiPercentage}%`]);
                    rows.push(['Alertas Acionados', roiMetrics.alertsTriggered.toString()]);
                    rows.push(['Utilização Free Tier', `${roiMetrics.freeTierUtilization.toFixed(0)}%`]);
                    rows.push(['Custo sem Otimização', `$${roiMetrics.costWithoutOptimization.toFixed(2)}`]);
                    rows.push(['Custo Real', `$${roiMetrics.actualCost.toFixed(2)}`]);
                    rows.push(['Gerado em', format(new Date(), 'dd/MM/yyyy HH:mm', { locale: ptBR })]);
                    
                    const csvContent = [headers.join(';'), ...rows.map(r => r.join(';'))].join('\n');
                    const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' });
                    const link = document.createElement('a');
                    link.href = URL.createObjectURL(blob);
                    link.download = `roi-custos-ia-${format(new Date(), 'yyyy-MM-dd')}.csv`;
                    link.click();
                    
                    toast({
                      title: "CSV exportado!",
                      description: "Dashboard de ROI exportado com sucesso",
                    });
                  }}
                  className="h-8"
                >
                  <FileSpreadsheet className="h-3.5 w-3.5 mr-1" />
                  Exportar ROI CSV
                </Button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Alert History Section */}
      <div className="mt-6">
        <div 
          className="flex items-center justify-between cursor-pointer p-3 bg-muted/20 rounded-lg hover:bg-muted/30 transition-colors"
          onClick={() => setShowAlertHistory(!showAlertHistory)}
        >
          <div className="flex items-center gap-2">
            <History className="h-4 w-4 text-muted-foreground" />
            <span className="font-medium text-sm">Histórico de Alertas</span>
            <Badge variant="secondary" className="text-xs">
              {alertHistory.length + notificationHistory.length}
            </Badge>
          </div>
          {showAlertHistory ? (
            <ChevronUp className="h-4 w-4 text-muted-foreground" />
          ) : (
            <ChevronDown className="h-4 w-4 text-muted-foreground" />
          )}
        </div>

        {showAlertHistory && (
          <div className="mt-3 space-y-3">
            {/* Controls */}
            <div className="flex items-center justify-between flex-wrap gap-2">
              <p className="text-xs text-muted-foreground">
                Últimos alertas de orçamento e notificações enviadas
              </p>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={exportAlertHistoryCsv}
                  className="h-7"
                  disabled={alertHistory.length === 0 && notificationHistory.length === 0}
                >
                  <FileSpreadsheet className="h-3 w-3 mr-1" />
                  CSV
                </Button>
                {alertHistory.length > 0 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={clearAlertHistory}
                    className="text-destructive hover:text-destructive h-7"
                  >
                    <Trash2 className="h-3 w-3 mr-1" />
                    Limpar
                  </Button>
                )}
              </div>
            </div>

            {/* Alert History from localStorage */}
            {alertHistory.length > 0 && (
              <div className="space-y-2">
                <h5 className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Alertas Locais
                </h5>
                <div className="max-h-48 overflow-y-auto space-y-2">
                  {alertHistory.slice(0, 20).map((alert) => (
                    <div 
                      key={alert.id}
                      className={`p-3 rounded-lg border text-sm ${
                        alert.type === 'critical' 
                          ? 'bg-destructive/5 border-destructive/20' 
                          : 'bg-yellow-500/5 border-yellow-500/20'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-start gap-2">
                          <AlertTriangle className={`h-4 w-4 mt-0.5 ${
                            alert.type === 'critical' ? 'text-destructive' : 'text-yellow-500'
                          }`} />
                          <div>
                            <p className="text-xs">{alert.message}</p>
                            <div className="flex items-center gap-3 mt-1">
                              <span className="text-xs text-muted-foreground">
                                {format(new Date(alert.timestamp), "dd/MM/yyyy HH:mm", { locale: ptBR })}
                              </span>
                              <Badge variant="outline" className="text-xs">
                                {alert.percentage.toFixed(0)}%
                              </Badge>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Notification History from Database */}
            {notificationHistory.length > 0 && (
              <div className="space-y-2">
                <h5 className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Notificações Enviadas (Banco de Dados)
                </h5>
                <div className="max-h-48 overflow-y-auto space-y-2">
                  {notificationHistory.slice(0, 20).map((notification) => (
                    <div 
                      key={notification.id}
                      className="p-3 rounded-lg border bg-muted/10 border-border"
                    >
                      <div className="flex items-start gap-2">
                        <Bell className="h-4 w-4 mt-0.5 text-primary" />
                        <div className="flex-1">
                          <p className="text-xs font-medium">{notification.title}</p>
                          <p className="text-xs text-muted-foreground mt-0.5">
                            {notification.message}
                          </p>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-xs text-muted-foreground">
                              {format(new Date(notification.created_at), "dd/MM/yyyy HH:mm", { locale: ptBR })}
                            </span>
                            {notification.is_read && (
                              <Badge variant="outline" className="text-xs">Lida</Badge>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Empty State */}
            {alertHistory.length === 0 && notificationHistory.length === 0 && (
              <div className="text-center py-8 text-muted-foreground">
                <History className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p className="text-sm">Nenhum alerta registrado ainda</p>
                <p className="text-xs">Os alertas aparecerão aqui quando o orçamento atingir os limites definidos</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Info Box */}
      <div className="mt-6 p-4 bg-primary/5 border border-primary/20 rounded-lg">
        <div className="flex items-start gap-3">
          <Sparkles className="h-5 w-5 text-primary mt-0.5" />
          <div>
            <h5 className="font-medium text-sm mb-1">Lovable AI - Tier Generoso</h5>
            <p className="text-xs text-muted-foreground">
              O sistema utiliza Lovable AI com limites generosos. Os custos mostrados são estimativas 
              conservadoras baseadas em uso acima do free tier. Na prática, a maioria do uso está 
              coberta pelo tier gratuito.
            </p>
          </div>
        </div>
      </div>
    </Card>
  );
};
