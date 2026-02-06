import { Employee, PayrollRun, ComplianceUpdate } from './types';

export const MOCK_EMPLOYEES: Employee[] = [
  { id: 'EMP-001', index: 1, name: 'Sarah Jenkins', role: 'Senior Engineer', department: 'Engineering', salary: 125000, status: 'Active', joinDate: '2022-03-15', email: 'sarah.jenkins@iris.com', dob: '1990-05-12' },
  { id: 'EMP-002', index: 2, name: 'Michael Chen', role: 'Product Manager', department: 'Product', salary: 115000, status: 'Active', joinDate: '2021-11-01', email: 'michael.chen@iris.com', dob: '1988-08-23' },
  { id: 'EMP-003', index: 3, name: 'Jessica Dubrow', role: 'HR Specialist', department: 'Human Resources', salary: 75000, status: 'On Leave', joinDate: '2023-01-10', email: 'jessica.dubrow@iris.com', dob: '1995-02-14' },
  { id: 'EMP-004', index: 4, name: 'David Kim', role: 'Frontend Dev', department: 'Engineering', salary: 95000, status: 'Active', joinDate: '2023-06-20', email: 'david.kim@iris.com', dob: '1992-11-30' },
  { id: 'EMP-005', index: 5, name: 'Amanda Lo', role: 'Marketing Lead', department: 'Marketing', salary: 105000, status: 'Active', joinDate: '2020-05-15', email: 'amanda.lo@iris.com', dob: '1985-07-07' },
];

export const RECENT_PAYROLLS: PayrollRun[] = [
  { id: 'PR-2023-10', month: 'October 2023', totalPayout: 515000, employeesCount: 5, status: 'Completed', complianceScore: 100 },
  { id: 'PR-2023-09', month: 'September 2023', totalPayout: 515000, employeesCount: 5, status: 'Completed', complianceScore: 98 },
  { id: 'PR-2023-08', month: 'August 2023', totalPayout: 490000, employeesCount: 4, status: 'Completed', complianceScore: 100 },
];

export const MOCK_HISTORICAL_DATA = [
  { month: 'Nov 2022', amount: 420000, employees: 120 },
  { month: 'Dec 2022', amount: 425000, employees: 121 },
  { month: 'Jan 2023', amount: 430000, employees: 122 },
  { month: 'Feb 2023', amount: 435000, employees: 125 },
  { month: 'Mar 2023', amount: 440000, employees: 128 },
  { month: 'Apr 2023', amount: 450000, employees: 130 },
  { month: 'May 2023', amount: 455000, employees: 132 },
  { month: 'Jun 2023', amount: 460000, employees: 135 },
  { month: 'Jul 2023', amount: 475000, employees: 138 },
  { month: 'Aug 2023', amount: 490000, employees: 140 },
  { month: 'Sep 2023', amount: 505000, employees: 141 },
  { month: 'Oct 2023', amount: 515000, employees: 142 },
];

export const MOCK_COMPLIANCE_ALERTS: ComplianceUpdate[] = [
  {
    title: 'New Tax Bracket Adjustment',
    description: 'Fiscal year 2024 introduces new slabs for income above $100k.',
    severity: 'medium',
    date: '2023-10-01'
  },
  {
    title: 'PF Contribution Rate Change',
    description: 'Provident Fund mandatory contribution remains steady but reporting format has changed.',
    severity: 'low',
    date: '2023-09-15'
  }
];

// Recharts colors mapping to our CSS variables
export const CHART_COLORS = {
  primary: '#2F5BFF',
  secondary: '#4C7DFF',
  accent: '#2ED3B7',
  grid: '#1C2442',
  text: '#9AA4C7'
};