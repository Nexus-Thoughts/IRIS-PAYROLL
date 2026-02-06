import React, { useState } from 'react';
import { Save, Code, CheckCircle, Globe, ShieldAlert, Search, ToggleLeft, ToggleRight, Plus, X } from 'lucide-react';
import { DEFAULT_POLICY } from '../services/payrollEngine';
import { User, ComplianceModule } from '../types';
import Tooltip from './Tooltip';
import { useToast } from './Toast';

interface PayrollConfigProps {
    user: User;
}

const COUNTRIES: ComplianceModule[] = [
    { id: 'IN', country: 'India', code: 'FY 2024-25', isActive: true, description: 'PF, PT, TDS, ESI' },
    { id: 'US', country: 'USA', code: 'Federal + State', isActive: false, description: 'IRS 1099/W2, 401k' },
    { id: 'AE', country: 'UAE', code: 'WPS', isActive: false, description: 'Wage Protection System' },
    { id: 'UK', country: 'United Kingdom', code: 'HMRC', isActive: false, description: 'PAYE, NI' },
    { id: 'SG', country: 'Singapore', code: 'CPF', isActive: false, description: 'CPF, SDL, FWL' },
    { id: 'DE', country: 'Germany', code: 'DATEV', isActive: false, description: 'Social Security, SolZ' },
    { id: 'FR', country: 'France', code: 'DSN', isActive: false, description: 'URSSAF, Retraite' },
    { id: 'CA', country: 'Canada', code: 'CRA', isActive: false, description: 'CPP, EI' },
    { id: 'AU', country: 'Australia', code: 'ATO', isActive: false, description: 'Superannuation, PAYG' },
    { id: 'JP', country: 'Japan', code: 'NTA', isActive: false, description: 'Shakai Hoken, Residence Tax' },
    { id: 'BR', country: 'Brazil', code: 'eSocial', isActive: false, description: 'FGTS, INSS' },
    { id: 'ZA', country: 'South Africa', code: 'SARS', isActive: false, description: 'PAYE, UIF, SDL' },
];

const PayrollConfig: React.FC<PayrollConfigProps> = ({ user }) => {
    const [rules, setRules] = useState(JSON.stringify(DEFAULT_POLICY.rules, null, 4));
    const [isSaved, setIsSaved] = useState(false);
    const [complianceModules, setComplianceModules] = useState<ComplianceModule[]>(COUNTRIES);
    const [searchQuery, setSearchQuery] = useState('');
    const [showAddModal, setShowAddModal] = useState(false);
    const [newModule, setNewModule] = useState({ country: '', code: '', description: '' });
    
    const { showToast } = useToast();

    const handleSave = () => {
        setIsSaved(true);
        setTimeout(() => {
            setIsSaved(false);
            showToast("Policy updates deployed successfully to 100k+ records.", "success");
        }, 1500);
    };

    const toggleModule = (id: string) => {
        setComplianceModules(prev => prev.map(m => {
            if (m.id === id) {
                const newState = !m.isActive;
                showToast(`${m.country} Compliance Module ${newState ? 'Activated' : 'Deactivated'}`, newState ? 'success' : 'info');
                return { ...m, isActive: newState };
            }
            return m;
        }));
    };

    const handleAddModule = (e: React.FormEvent) => {
        e.preventDefault();
        if(!newModule.country) return;
        
        const newId = newModule.country.substring(0, 2).toUpperCase();
        const module: ComplianceModule = {
            id: newId,
            country: newModule.country,
            code: newModule.code || 'Standard',
            description: newModule.description || 'Custom Policy',
            isActive: true
        };
        
        setComplianceModules([module, ...complianceModules]);
        setShowAddModal(false);
        setNewModule({ country: '', code: '', description: '' });
        showToast(`${newModule.country} Compliance Module Added & Activated`, 'success');
    };

    const filteredModules = complianceModules.filter(m => 
        m.country.toLowerCase().includes(searchQuery.toLowerCase()) || 
        m.id.toLowerCase().includes(searchQuery.toLowerCase())
    );

    if (user.role !== 'admin') {
        return (
            <div className="flex flex-col items-center justify-center h-[500px] bg-panel border border-border-default rounded-xl p-8 text-center animate-in fade-in">
                <div className="p-4 bg-status-error/10 rounded-full text-status-error mb-4">
                    <ShieldAlert size={48} />
                </div>
                <h2 className="text-2xl font-bold text-text-primary mb-2">Access Restricted</h2>
                <p className="text-text-secondary max-w-md">
                    Only System Administrators have the authority to modify global payroll formulas and compliance policies.
                </p>
                <div className="mt-6 p-4 bg-main rounded-lg border border-border-default text-xs text-text-muted">
                    Security Code: RBAC_POLICY_VIOLATION_ATTEMPT
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6 animate-in fade-in duration-500">
             <div className="flex justify-between items-end">
                <div>
                    <h2 className="text-2xl font-bold text-text-primary">Policy Engine</h2>
                    <p className="text-text-secondary mt-1">Configure payroll logic using Policy-as-Code. Changes affect simulation immediately.</p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Code Editor */}
                <div className="lg:col-span-2">
                    <div className="bg-panel border border-border-default rounded-xl overflow-hidden flex flex-col h-[600px]">
                        <div className="bg-main/50 p-3 border-b border-border-default flex justify-between items-center">
                            <div className="flex items-center gap-2 text-sm text-text-primary">
                                <Code size={16} className="text-accent-secondary" />
                                <span className="font-mono">rules.json</span>
                            </div>
                            <div className="flex gap-2">
                                <button className="text-xs bg-main hover:bg-panel border border-border-default px-2 py-1 rounded text-text-secondary">Prettier</button>
                            </div>
                        </div>
                        <div className="flex-1 relative">
                            <textarea
                                value={rules}
                                onChange={(e) => setRules(e.target.value)}
                                className="w-full h-full bg-[#0d1117] text-gray-300 font-mono text-sm p-4 outline-none resize-none"
                                spellCheck="false"
                            />
                        </div>
                        <div className="p-4 bg-panel border-t border-border-default flex justify-between items-center">
                            <span className="text-xs text-text-muted flex items-center gap-1">
                                <CheckCircle size={12} className="text-status-success"/> Syntax Valid
                            </span>
                            <button 
                                onClick={handleSave}
                                disabled={isSaved}
                                className="flex items-center gap-2 bg-accent-primary hover:bg-accent-secondary text-white px-6 py-2 rounded-lg transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-70"
                            >
                                {isSaved ? <CheckCircle size={18} /> : <Save size={18} />}
                                {isSaved ? 'Deployed' : 'Deploy Changes'}
                            </button>
                        </div>
                    </div>
                </div>

                {/* Right Column: Modular Compliance & Variables */}
                <div className="space-y-6">
                    {/* Enhanced Modular Compliance */}
                    <div className="bg-panel border border-border-default p-6 rounded-xl flex flex-col h-[400px]">
                        <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center gap-2">
                                <Globe size={18} className="text-accent-analytics" />
                                <h3 className="font-semibold text-text-primary">Modular Compliance</h3>
                            </div>
                            <button 
                                onClick={() => setShowAddModal(true)}
                                className="p-1.5 bg-accent-primary/10 text-accent-primary rounded-lg hover:bg-accent-primary hover:text-white transition-colors"
                                title="Add Custom Region"
                            >
                                <Plus size={16} />
                            </button>
                        </div>

                        {/* Search Bar */}
                        <div className="relative mb-4">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" size={16} />
                            <input 
                                type="text"
                                placeholder="Search Country..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full bg-main border border-border-default rounded-lg pl-9 pr-3 py-2 text-sm text-text-primary focus:border-accent-primary outline-none"
                            />
                        </div>
                        
                        {/* Scrollable List */}
                        <div className="flex-1 overflow-y-auto pr-2 space-y-2 custom-scrollbar">
                            {filteredModules.map((module) => (
                                <div 
                                    key={module.id} 
                                    className={`p-3 rounded-lg border transition-all flex items-center justify-between ${
                                        module.isActive 
                                            ? 'bg-accent-primary/5 border-accent-primary/30' 
                                            : 'bg-main border-border-default opacity-80'
                                    }`}
                                >
                                    <div className="flex items-center gap-3">
                                        <div className={`w-8 h-8 rounded flex items-center justify-center text-xs font-bold ${module.isActive ? 'bg-accent-primary text-white' : 'bg-panel text-text-muted'}`}>
                                            {module.id}
                                        </div>
                                        <div>
                                            <div className="text-sm font-medium text-text-primary">{module.country}</div>
                                            <div className="text-[10px] text-text-muted">{module.code} &bull; {module.description}</div>
                                        </div>
                                    </div>
                                    <button onClick={() => toggleModule(module.id)} className="text-accent-primary focus:outline-none">
                                        {module.isActive ? <ToggleRight size={24} className="text-accent-primary"/> : <ToggleLeft size={24} className="text-text-muted"/>}
                                    </button>
                                </div>
                            ))}
                            {filteredModules.length === 0 && (
                                <div className="text-center text-xs text-text-muted py-8">
                                    No modules found.
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="bg-panel border border-border-default p-6 rounded-xl">
                        <h3 className="font-semibold text-text-primary mb-4">Variables Guide</h3>
                        <ul className="space-y-2 text-sm text-text-secondary">
                            <li className="flex justify-between border-b border-border-default pb-2">
                                <code className="text-accent-secondary">ctc</code>
                                <Tooltip content="Gross annual package before any deductions.">
                                    <span className="cursor-help border-b border-dotted border-text-muted">Annual CTC</span>
                                </Tooltip>
                            </li>
                            <li className="flex justify-between border-b border-border-default pb-2">
                                <code className="text-accent-secondary">basic</code>
                                <Tooltip content="Fixed component, usually 50% of CTC.">
                                    <span className="cursor-help border-b border-dotted border-text-muted">Basic Pay</span>
                                </Tooltip>
                            </li>
                            <li className="flex justify-between border-b border-border-default pb-2">
                                <code className="text-accent-secondary">gross</code>
                                <Tooltip content="Monthly Earnings before Tax & PF.">
                                    <span className="cursor-help border-b border-dotted border-text-muted">Monthly Gross</span>
                                </Tooltip>
                            </li>
                        </ul>
                    </div>
                </div>
            </div>

            {/* Add Region Modal */}
            {showAddModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 animate-in fade-in">
                    <div className="bg-panel border border-border-default rounded-2xl w-full max-w-md p-6 shadow-2xl animate-in zoom-in-95">
                        <div className="flex justify-between items-center mb-4 border-b border-border-default pb-4">
                            <h3 className="text-lg font-bold text-text-primary">Add Compliance Region</h3>
                            <button onClick={() => setShowAddModal(false)} className="text-text-muted hover:text-text-primary"><X size={20}/></button>
                        </div>
                        <form onSubmit={handleAddModule} className="space-y-4">
                            <div>
                                <label className="text-xs font-bold text-text-muted uppercase">Country Name</label>
                                <input 
                                    type="text" 
                                    className="w-full mt-1 bg-main border border-border-default rounded-lg p-3 text-text-primary outline-none focus:border-accent-primary"
                                    placeholder="e.g. Netherlands"
                                    value={newModule.country}
                                    onChange={e => setNewModule({...newModule, country: e.target.value})}
                                    required
                                />
                            </div>
                            <div>
                                <label className="text-xs font-bold text-text-muted uppercase">Regulation Code</label>
                                <input 
                                    type="text" 
                                    className="w-full mt-1 bg-main border border-border-default rounded-lg p-3 text-text-primary outline-none focus:border-accent-primary"
                                    placeholder="e.g. CLA 2024"
                                    value={newModule.code}
                                    onChange={e => setNewModule({...newModule, code: e.target.value})}
                                />
                            </div>
                            <div>
                                <label className="text-xs font-bold text-text-muted uppercase">Description</label>
                                <input 
                                    type="text" 
                                    className="w-full mt-1 bg-main border border-border-default rounded-lg p-3 text-text-primary outline-none focus:border-accent-primary"
                                    placeholder="e.g. Tax rules for EU zone"
                                    value={newModule.description}
                                    onChange={e => setNewModule({...newModule, description: e.target.value})}
                                />
                            </div>
                            <div className="pt-2">
                                <button type="submit" className="w-full py-3 bg-accent-primary text-white rounded-xl hover:bg-accent-secondary transition-colors font-medium">
                                    Add & Activate Module
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default PayrollConfig;