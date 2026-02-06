
export interface User {
  username: string;
  role: 'super_admin' | 'admin' | 'hr' | 'employee';
  employeeId?: number; // Only for employees
  name?: string;
}

export interface SystemUser {
  id: string;
  name: string;
  username: string; // Used for login
  email: string;
  role: 'admin' | 'hr';
  status: 'Active' | 'Inactive';
  addedBy?: string; // ID of the user who created this account
  joinedDate: string;
  department?: string;
}

export interface Employee {
  id: string; // Display ID e.g., EMP-10023
  index: number; // Numerical index for generation
  name: string;
  role: string;
  department: string;
  salary: number;
  status: 'Active' | 'On Leave' | 'Terminated';
  joinDate: string;
  dob: string; // Date of Birth YYYY-MM-DD
  email: string;
}

export interface Payslip {
  id: string;
  month: string;
  year: number;
  basic: number;
  hra: number;
  allowances: number;
  gross: number;
  pf: number;
  tax: number;
  net: number;
  generatedDate: string;
  breakdown?: { [key: string]: { formula: string; explanation: string; value: number } }; // For Explainable Payslips
}

export interface PayrollRun {
  id: string;
  month: string;
  totalPayout: number;
  employeesCount: number;
  status: 'Draft' | 'Processing' | 'Completed' | 'Failed' | 'Locked';
  complianceScore: number;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
  isThinking?: boolean;
}

export enum ComplianceStatus {
  COMPLIANT = 'Compliant',
  WARNING = 'Warning',
  VIOLATION = 'Violation'
}

export interface ComplianceUpdate {
  title: string;
  description: string;
  sourceUrl?: string;
  severity: 'low' | 'medium' | 'high';
  date: string;
}

export interface ForecastData {
  month: string;
  amount: number;
  isProjected: boolean;
  lowerBound?: number;
  upperBound?: number;
}

export interface ForecastResult {
  timeline: ForecastData[];
  insights: string[];
  riskScore: number; // 0-100
  projectedGrowth: number; // percentage
  totalProjectedSpend: number;
}

// New Types for Policy-as-Code
export interface PayrollPolicy {
  id: string;
  name: string; // e.g. "India Structure 2024"
  rules: {
    basic: string; // "50% of ctc"
    hra: string;   // "40% of basic"
    allowances: string; // "ctc - basic - hra"
    pf: string;    // "12% of basic"
    tax: string;   // "20% of (gross - pf)"
  };
}

export interface AuditLog {
  id: string;
  action: string;
  user: string;
  timestamp: string;
  details: string;
  hash: string; // Immutable hash
}

export interface Anomaly {
  id: string;
  employeeId: string;
  name: string;
  type: 'Spike' | 'Duplicate' | 'Compliance';
  description: string;
  severity: 'high' | 'medium';
}

export interface LeaveRequest {
  id: string;
  employeeId?: string; // Link to employee
  employeeName?: string;
  department?: string;
  type: 'Sick' | 'Casual' | 'Privilege';
  startDate: string;
  endDate: string;
  reason: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  appliedOn: string;
}

export interface TaxDeclaration {
  id: string;
  year: string;
  regime: 'Old' | 'New';
  totalDeclared: number;
  status: 'Verified' | 'Pending' | 'Action Required';
  documents: { name: string; date: string }[];
}

export interface ExpenseClaim {
  id: string;
  employeeId?: string;
  employeeName?: string; // For Admin View
  department?: string;
  category: 'Travel' | 'Internet' | 'Meal' | 'Equipment';
  amount: number;
  date: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  description: string;
}

export type AttendanceStatus = 'Present' | 'Leave' | 'Half Day' | 'LOP' | 'Holiday' | 'Weekend' | 'WFH' | 'Absent';
export type ShiftType = 'Morning (9-6)' | 'Evening (2-11)' | 'Night (10-7)' | 'Custom';

export interface DailySchedule {
  date: string;
  employeeId: string;
  status: AttendanceStatus;
  shift: ShiftType;
  notes?: string;
}

export interface ComplianceModule {
    id: string;
    country: string;
    code: string;
    isActive: boolean;
    description: string;
}

export type ViewState = 
  | 'dashboard' 
  | 'employees' 
  | 'user-management' // New view
  | 'payroll' 
  | 'compliance' 
  | 'forecast' 
  | 'portal' 
  | 'config' 
  | 'approvals' 
  | 'calendar'
  // Portal Sub-views
  | 'portal-overview'
  | 'portal-attendance'
  | 'portal-salary'
  | 'portal-tax'
  | 'portal-expenses'
  | 'portal-leave';
