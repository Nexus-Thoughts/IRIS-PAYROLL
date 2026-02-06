
from flask import Flask, jsonify, request
from flask_cors import CORS
import datetime
import random
import math

app = Flask(__name__)
CORS(app) # Allow React to fetch data

# --- Data Store (In-Memory for Demo) ---
users = [
    {'id': 'ADM-001', 'username': 'admin', 'password': 'admin123', 'role': 'admin', 'name': 'System Admin'},
    {'id': 'HR-001', 'username': 'hr', 'password': 'hr123', 'role': 'hr', 'name': 'HR Manager'},
    {'id': 'EMP-001', 'username': 'sarah', 'password': 'password', 'role': 'employee', 'employeeId': 1, 'name': 'Sarah Jenkins'},
    {'id': 'SUP-001', 'username': 'super', 'password': 'super123', 'role': 'super_admin', 'name': 'Root Admin'}
]

employees = []

def generate_employees():
    roles = ["Software Engineer", "Product Manager", "HR Specialist", "Sales", "DevOps"]
    depts = ["Engineering", "Product", "Human Resources", "Sales", "Infrastructure"]
    
    # Ensure Sarah Exists
    employees.append({
        'id': 'EMP-001', 'index': 1, 'name': 'Sarah Jenkins', 'role': 'Senior Engineer',
        'department': 'Engineering', 'salary': 125000, 'status': 'Active', 
        'joinDate': '2022-03-15', 'email': 'sarah@iris.com'
    })

    for i in range(2, 100):
        employees.append({
            'id': f'EMP-{1000+i}',
            'index': i,
            'name': f'Employee {i}',
            'role': random.choice(roles),
            'department': random.choice(depts),
            'salary': random.randint(50000, 150000),
            'status': 'Active' if i % 10 != 0 else 'On Leave',
            'joinDate': f'2023-01-{random.randint(1,28):02d}',
            'email': f'user{i}@iris.com'
        })

generate_employees()

# --- Payroll Engine (Python Version) ---
DEFAULT_POLICY = {
    "basic": "ctc * 0.50",
    "hra": "basic * 0.40",
    "allowances": "ctc - basic - hra",
    "pf": "basic * 0.12",
    "tax": "(gross - pf) * 0.10"
}

def calculate_salary(salary_ctc):
    ctc = salary_ctc / 12
    # Safe eval context
    ctx = {'ctc': ctc}
    
    basic = eval(DEFAULT_POLICY['basic'], {}, ctx)
    ctx['basic'] = basic
    
    hra = eval(DEFAULT_POLICY['hra'], {}, ctx)
    ctx['hra'] = hra
    
    allowances = eval(DEFAULT_POLICY['allowances'], {}, ctx)
    ctx['allowances'] = allowances
    
    gross = basic + hra + allowances
    ctx['gross'] = gross
    
    pf = eval(DEFAULT_POLICY['pf'], {}, ctx)
    ctx['pf'] = pf
    
    tax = eval(DEFAULT_POLICY['tax'], {}, ctx)
    
    net = gross - pf - tax
    
    return {
        'basic': round(basic),
        'hra': round(hra),
        'allowances': round(allowances),
        'gross': round(gross),
        'pf': round(pf),
        'tax': round(tax),
        'net': round(net)
    }

# --- Routes ---

@app.route('/api/login', methods=['POST'])
def login():
    data = request.json
    user = next((u for u in users if u['username'] == data['username'] and u['password'] == data['password']), None)
    if user:
        return jsonify({'success': True, 'user': user})
    return jsonify({'success': False, 'message': 'Invalid credentials'}), 401

@app.route('/api/employees', methods=['GET'])
def get_employees():
    page = int(request.args.get('page', 1))
    limit = int(request.args.get('limit', 50))
    start = (page - 1) * limit
    end = start + limit
    return jsonify(employees[start:end])

@app.route('/api/stats', methods=['GET'])
def get_stats():
    total_payroll = sum(e['salary'] for e in employees)
    return jsonify({
        'totalPayroll': total_payroll,
        'activeCount': len([e for e in employees if e['status'] == 'Active']),
        'complianceScore': 99.4
    })

@app.route('/api/payroll/run', methods=['POST'])
def run_payroll():
    # Simulate processing
    results = []
    total_payout = 0
    
    for emp in employees[:50]: # Process first 50 for demo
        slip = calculate_salary(emp['salary'])
        total_payout += slip['net']
        results.append({**emp, 'slip': slip})
        
    return jsonify({
        'status': 'Completed',
        'processed': len(results),
        'totalPayout': total_payout
    })

if __name__ == '__main__':
    print("Starting IRIS Python Backend on Port 5000...")
    app.run(debug=True, port=5000)
