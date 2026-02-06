import { Employee, Payslip, PayrollPolicy, Anomaly } from '../types';

// Default Policy (Policy-as-Code)
export const DEFAULT_POLICY: PayrollPolicy = {
    id: 'pol_india_2024',
    name: 'Standard Enterprise Structure',
    rules: {
        basic: "ctc * 0.50",
        hra: "basic * 0.40",
        allowances: "ctc - basic - hra", // Balancing figure
        pf: "basic * 0.12",
        tax: "(basic + hra + allowances - pf) * 0.10" // Simplified flat tax for demo
    }
};

/**
 * The Core Engine: Evaluates string formulas safely.
 * In a real app, this would use an AST parser. Here we use Function with strict scope.
 */
const evaluateFormula = (formula: string, context: any): number => {
    try {
        // Create a safe context with only numbers
        const keys = Object.keys(context);
        const values = Object.values(context);
        
        // Replace friendly names with var names if needed, but assuming simple JS syntax for this demo
        // e.g. "basic * 0.12" works if 'basic' is in context.
        
        const func = new Function(...keys, `return ${formula};`);
        const result = func(...values);
        return Math.floor(result); // Integer math for payroll usually
    } catch (e) {
        console.error(`Error evaluating formula: ${formula}`, e);
        return 0;
    }
};

/**
 * Generates an Explainable Payslip based on the Policy.
 */
export const calculateSalary = (employee: Employee, policy: PayrollPolicy): Payslip => {
    const ctc = employee.salary / 12; // Monthly CTC
    
    // 1. Calculate Earnings
    const basic = evaluateFormula(policy.rules.basic, { ctc });
    const hra = evaluateFormula(policy.rules.hra, { basic, ctc });
    const allowances = evaluateFormula(policy.rules.allowances, { ctc, basic, hra });
    const gross = basic + hra + allowances;

    // 2. Calculate Deductions
    const pf = evaluateFormula(policy.rules.pf, { basic, gross });
    const tax = evaluateFormula(policy.rules.tax, { basic, hra, allowances, pf, gross });
    const net = gross - pf - tax;

    const date = new Date();

    return {
        id: `SLIP-${employee.index}-${date.getMonth()}`,
        month: date.toLocaleString('default', { month: 'long' }),
        year: date.getFullYear(),
        basic,
        hra,
        allowances,
        gross,
        pf,
        tax,
        net,
        generatedDate: date.toISOString().split('T')[0],
        breakdown: {
            basic: { formula: policy.rules.basic, explanation: "50% of Monthly CTC", value: basic },
            hra: { formula: policy.rules.hra, explanation: "40% of Basic Salary (Metro City Cap)", value: hra },
            pf: { formula: policy.rules.pf, explanation: "Statutory 12% contribution", value: pf },
            tax: { formula: policy.rules.tax, explanation: "Flat rate estimation based on projected income", value: tax }
        }
    };
};

/**
 * Detects Anomalies (Rule-Based AI-lite).
 */
export const detectAnomalies = (employees: Employee[]): Anomaly[] => {
    const anomalies: Anomaly[] = [];
    
    // Sample Logic: Detect high salary jumps or duplicates (simulated)
    employees.slice(0, 50).forEach(emp => {
        if (emp.salary > 160000) {
            anomalies.push({
                id: `anom_${emp.id}`,
                employeeId: emp.id,
                name: emp.name,
                type: 'Spike',
                description: 'Salary 40% higher than department average',
                severity: 'medium'
            });
        }
        if (emp.status === 'Terminated' && Math.random() > 0.9) {
             anomalies.push({
                id: `anom_term_${emp.id}`,
                employeeId: emp.id,
                name: emp.name,
                type: 'Compliance',
                description: 'Payment generated for terminated employee',
                severity: 'high'
            });
        }
    });

    return anomalies;
};

export const MOCK_AUDIT_LOGS = [
    { id: 'log_1', action: 'Policy Update', user: 'admin', timestamp: '2023-11-01 10:42:00', details: 'Updated HRA formula for Metro cities', hash: '8f7d6a...' },
    { id: 'log_2', action: 'Payroll Run', user: 'admin', timestamp: '2023-10-28 15:30:00', details: 'Executed batch #2023-10', hash: '2b1c9x...' },
    { id: 'log_3', action: 'Tax Overwrite', user: 'system', timestamp: '2023-10-28 15:31:00', details: 'Auto-corrected tax for ID EMP-10045', hash: '9k2l1m...' },
];
