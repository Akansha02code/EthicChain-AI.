import React, { useState } from 'react';
import { analysisService } from './services/api';
import { Search, ShieldAlert, ShieldCheck, FileText, Download, Loader2, Factory, Globe, AlertCircle, RefreshCcw, ArrowLeft } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function App() {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [result, setResult] = useState(null);
    const [query, setQuery] = useState({ company: '', country: '', industry: 'Technology' });

    const handleSearch = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        try {
            const data = await analysisService.analyzeCompany(query);
            setResult(data);
        } catch (err) {
            console.error(err);
            setError(err.toString());
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#F8FAFC] text-slate-900 selection:bg-green-100">
            <AnimatePresence mode="wait">
                {loading ? (
                    <LoadingScreen key="loading" company={query.company} />
                ) : result ? (
                    <ResultsView key="results" result={result} onReset={() => setResult(null)} />
                ) : (
                    <HomeView key="home" query={query} setQuery={setQuery} onSearch={handleSearch} error={error} />
                )}
            </AnimatePresence>
        </div>
    );
}

function HomeView({ query, setQuery, onSearch, error }) {
    return (
        <div className="min-h-screen gradient-bg flex flex-col items-center justify-center p-6 sm:p-12 transition-all">
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.05 }}
                className="max-w-2xl w-full text-center space-y-10"
            >
                <div className="space-y-4">
                    <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ type: "spring", stiffness: 260, damping: 20 }}
                        className="inline-flex items-center justify-center w-20 h-20 bg-white rounded-[2.5rem] shadow-2xl shadow-green-100 border border-white mb-4"
                    >
                        <ShieldCheck className="w-10 h-10 text-green-600" />
                    </motion.div>
                    <h1 className="text-5xl font-black tracking-tight text-slate-900 sm:text-7xl leading-none">
                        EthicChain<span className="text-green-600">.ai</span>
                    </h1>
                    <p className="text-xl text-slate-500 font-medium max-w-lg mx-auto leading-relaxed">
                        The global standard for supply chain transparency. Real-time ethical audits powered by AI.
                    </p>
                </div>

                <form onSubmit={onSearch} className="glass-card p-10 rounded-[3rem] shadow-2xl space-y-8 text-left border-white relative overflow-hidden group">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-green-500/5 blur-3xl rounded-full -mr-16 -mt-16 group-hover:bg-green-500/10 transition-colors"></div>

                    {error && (
                        <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            className="bg-red-50 border border-red-100 text-red-600 px-5 py-4 rounded-2xl flex items-start gap-4 text-sm"
                        >
                            <AlertCircle className="w-6 h-6 shrink-0" />
                            <div>
                                <p className="font-extrabold pb-0.5">Integration Fault</p>
                                <p className="opacity-80 font-medium">{error}</p>
                            </div>
                        </motion.div>
                    )}

                    <div className="space-y-6">
                        <div className="space-y-2">
                            <label className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Entity Identification</label>
                            <div className="relative">
                                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-6 h-6 text-slate-300" />
                                <input
                                    required
                                    type="text"
                                    placeholder="Enter company name..."
                                    className="w-full pl-14 pr-6 py-5 bg-[#F1F5F9] border-2 border-transparent focus:border-green-500/30 focus:bg-white rounded-[1.5rem] text-lg font-bold transition-all outline-none placeholder:text-slate-300 shadow-inner"
                                    value={query.company}
                                    onChange={(e) => setQuery({ ...query, company: e.target.value })}
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Jurisdiction</label>
                                <div className="relative">
                                    <Globe className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300" />
                                    <input
                                        type="text"
                                        placeholder="e.g. Netherlands"
                                        className="w-full pl-12 pr-6 py-4 bg-[#F1F5F9] border-2 border-transparent focus:border-green-500/30 focus:bg-white rounded-[1.5rem] font-bold transition-all outline-none"
                                        value={query.country}
                                        onChange={(e) => setQuery({ ...query, country: e.target.value })}
                                    />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Market Sector</label>
                                <div className="relative">
                                    <Factory className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300" />
                                    <select
                                        className="w-full pl-12 pr-6 py-4 bg-[#F1F5F9] border-2 border-transparent focus:border-green-500/30 focus:bg-white rounded-[1.5rem] font-bold transition-all outline-none appearance-none cursor-pointer"
                                        value={query.industry}
                                        onChange={(e) => setQuery({ ...query, industry: e.target.value })}
                                    >
                                        <option>Technology</option>
                                        <option>Manufacturing</option>
                                        <option>Fashion & Textiles</option>
                                        <option>Pharmaceuticals</option>
                                        <option>Energy</option>
                                    </select>
                                </div>
                            </div>
                        </div>
                    </div>

                    <button
                        type="submit"
                        className="w-full bg-slate-900 text-white font-black py-6 rounded-[1.5rem] hover:bg-slate-800 transition-all border-b-4 border-slate-950 shadow-2xl shadow-green-200/50 flex items-center justify-center gap-3 text-lg group"
                    >
                        <span>Initiate Analysis</span>
                        <motion.div
                            animate={{ x: [0, 5, 0] }}
                            transition={{ repeat: Infinity, duration: 1.5 }}
                        >
                            <RefreshCcw className="w-5 h-5 group-hover:rotate-180 transition-transform duration-500" />
                        </motion.div>
                    </button>
                </form>

                <div className="flex flex-wrap items-center justify-center gap-8 py-4">
                    {['Labor Rights', 'Eco Impact', 'Legal Code'].map((item) => (
                        <span key={item} className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-slate-400">
                            <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
                            {item}
                        </span>
                    ))}
                </div>
            </motion.div>
        </div>
    );
}

function LoadingScreen({ company }) {
    return (
        <div className="min-h-screen bg-[#F8FAFC] flex flex-col items-center justify-center p-6 overflow-hidden">
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center relative"
            >
                <div className="absolute inset-0 flex items-center justify-center">
                    <motion.div
                        animate={{ scale: [1, 1.5, 1], opacity: [0.1, 0.3, 0.1] }}
                        transition={{ duration: 3, repeat: Infinity }}
                        className="w-64 h-64 bg-green-500 rounded-full blur-3xl"
                    />
                </div>

                <div className="relative z-10 space-y-12">
                    <div className="flex justify-center flex-wrap gap-4 items-end h-8">
                        {[0, 1, 2].map(i => (
                            <motion.div
                                key={i}
                                animate={{ height: [8, 32, 8] }}
                                transition={{ duration: 1, repeat: Infinity, delay: i * 0.2 }}
                                className="w-2 bg-green-600 rounded-full"
                            />
                        ))}
                    </div>

                    <div className="space-y-4">
                        <h2 className="text-4xl font-black text-slate-900 tracking-tight">Vetting {company}</h2>
                        <div className="flex flex-col gap-3 max-w-sm mx-auto">
                            <div className="h-2 w-full bg-slate-200 rounded-full overflow-hidden p-0.5">
                                <motion.div
                                    initial={{ width: "0%" }}
                                    animate={{ width: "100%" }}
                                    transition={{ duration: 4, ease: "easeInOut" }}
                                    className="h-full bg-green-600 rounded-full shadow-[0_0_10px_rgba(22,163,74,0.5)]"
                                />
                            </div>
                            <p className="text-slate-400 text-xs font-black uppercase tracking-[0.3em] animate-pulse">Scanning Global Incident Database</p>
                        </div>
                    </div>
                </div>
            </motion.div>
        </div>
    );
}

function ResultsView({ result, onReset }) {
    const isHealthy = result.ethical_score.score > 75;
    const isCritical = result.ethical_score.score < 50;
    const colorClass = isHealthy ? 'text-green-600' : isCritical ? 'text-red-600' : 'text-amber-500';
    const bgClass = isHealthy ? 'bg-green-600' : isCritical ? 'bg-red-600' : 'bg-amber-500';

    return (
        <div className="min-h-screen bg-[#F8FAFC] py-8 sm:py-16 px-4 sm:px-12">
            <div className="max-w-6xl mx-auto space-y-12">
                {/* Header Section */}
                <header className="flex flex-col md:flex-row md:items-end justify-between gap-8 pb-10 border-b-2 border-slate-100">
                    <div className="space-y-4">
                        <motion.button
                            initial={{ x: -10, opacity: 0 }}
                            animate={{ x: 0, opacity: 1 }}
                            onClick={onReset}
                            className="group flex items-center gap-2 text-slate-400 hover:text-slate-900 font-black text-xs uppercase tracking-widest transition-all"
                        >
                            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                            Abandon Session
                        </motion.button>
                        <div className="space-y-1">
                            <div className="flex items-center gap-3">
                                <h1 className="text-5xl sm:text-7xl font-black tracking-tighter text-slate-900">{result.company}</h1>
                                <div className="w-3 h-3 bg-green-500 rounded-full mt-2 animate-ping" />
                            </div>
                            <p className="text-xl text-slate-400 font-bold uppercase tracking-tight">Industry Focus: {result.industry}</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-4 h-fit">
                        <button className="flex-1 sm:flex-none px-8 py-5 bg-slate-900 text-white rounded-3xl font-black text-sm flex items-center justify-center gap-3 hover:bg-slate-800 transition-all shadow-xl hover:shadow-slate-200">
                            <Download className="w-5 h-5" /> EXPORT REPORT
                        </button>
                    </div>
                </header>

                {/* Core Metrics Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                    {/* Circular Score Meter */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="bg-white p-10 rounded-[3rem] shadow-sm border border-slate-100 flex flex-col items-center justify-center text-center space-y-8 relative overflow-hidden group"
                    >
                        <div className="absolute inset-0 bg-slate-50 opacity-0 group-hover:opacity-100 transition-opacity" />
                        <div className="relative w-48 h-48 flex items-center justify-center transition-transform group-hover:scale-110 duration-500">
                            <svg className="w-full h-full transform -rotate-90">
                                <circle cx="96" cy="96" r="86" stroke="#F1F5F9" strokeWidth="20" fill="transparent" />
                                <motion.circle
                                    cx="96" cy="96" r="86"
                                    stroke="currentColor"
                                    strokeWidth="20"
                                    fill="transparent"
                                    strokeDasharray={540}
                                    initial={{ strokeDashoffset: 540 }}
                                    animate={{ strokeDashoffset: 540 - (540 * result.ethical_score.score) / 100 }}
                                    transition={{ duration: 1.5, ease: "easeOut" }}
                                    className={`${colorClass}`}
                                    strokeLinecap="round"
                                />
                            </svg>
                            <div className="absolute flex flex-col items-center">
                                <span className={`text-6xl font-black tracking-tighter ${colorClass}`}>{result.ethical_score.score}</span>
                                <span className="text-xs font-black text-slate-400 uppercase tracking-widest">Global Pts</span>
                            </div>
                        </div>
                        <div className="relative z-10 w-full">
                            <div className={`w-full py-3 rounded-2xl text-white text-xs font-black uppercase tracking-[0.2em] mb-4 ${bgClass} shadow-lg shadow-current/20`}>
                                {result.ethical_score.risk_level} Risk Class
                            </div>
                            <p className="text-slate-400 font-bold text-[10px] uppercase tracking-widest">Health Index Certification</p>
                        </div>
                    </motion.div>

                    {/* AI Summary Block */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="bg-white p-10 sm:p-14 rounded-[3rem] shadow-sm border border-slate-100 lg:col-span-3 space-y-10 relative overflow-hidden"
                    >
                        <div className="absolute top-0 right-10 flex gap-1">
                            {[1, 2, 3].map(i => <div key={i} className="w-1.5 h-12 bg-slate-50" />)}
                        </div>

                        <div className="space-y-6">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3 text-slate-900 font-black text-xs uppercase tracking-[0.3em]">
                                    <FileText className="w-5 h-5 text-green-600" /> Executive Digest
                                </div>
                                <div className="px-4 py-1.5 bg-green-50 border border-green-100 rounded-full flex items-center gap-2">
                                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                                    <span className="text-green-700 text-[10px] font-black uppercase tracking-tighter">AI Verification Engine {result.report.generated_by}</span>
                                </div>
                            </div>
                            <p className="text-3xl sm:text-4xl font-serif text-slate-800 leading-[1.3] font-medium tracking-tight">
                                "{result.report.summary}"
                            </p>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 pt-6 border-t border-slate-50">
                            {result.report.bullet_insights.map((insight, idx) => (
                                <div key={idx} className="bg-[#F8FAFC] p-6 rounded-3xl border border-white text-xs font-black text-slate-600 flex items-start gap-4 hover:shadow-md transition-shadow">
                                    <div className="bg-white p-2 rounded-xl shadow-sm"><ShieldAlert className="w-5 h-5 text-red-500" /></div>
                                    <span className="leading-relaxed tracking-tight uppercase">{insight}</span>
                                </div>
                            ))}
                        </div>
                    </motion.div>
                </div>

                {/* Detailed Feed */}
                <section className="space-y-8 pt-8">
                    <div className="flex items-center justify-between px-4">
                        <h2 className="text-4xl font-black text-slate-900 tracking-tighter">Intelligence Records</h2>
                        <div className="flex items-center gap-3 text-xs font-black text-slate-400 uppercase tracking-[0.2em] bg-white px-5 py-2.5 rounded-2xl border border-slate-100 italic">
                            <RefreshCcw className="w-4 h-4 text-green-600" /> Real-time Nodes Linked
                        </div>
                    </div>

                    <div className="grid grid-cols-1 gap-6">
                        {result.incidents.length > 0 ? (
                            result.incidents.map((inc, i) => (
                                <motion.div
                                    initial={{ opacity: 0, scale: 0.98 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    transition={{ delay: i * 0.1 }}
                                    key={i}
                                    className="bg-white group p-8 sm:p-10 rounded-[2.5rem] border border-slate-100 shadow-sm hover:shadow-2xl hover:-translate-y-2 transition-all duration-500"
                                >
                                    <div className="flex flex-col lg:flex-row lg:items-center gap-10">
                                        <div className={`w-20 h-20 rounded-[1.5rem] flex items-center justify-center shrink-0 shadow-inner group-hover:scale-110 transition-transform duration-500 ${inc.type === 'Legal Case' ? 'bg-purple-100 text-purple-600' :
                                            inc.type === 'NGO Report' ? 'bg-orange-100 text-orange-600' :
                                                'bg-blue-100 text-blue-600'
                                            }`}>
                                            {inc.type === 'Legal Case' ? <ShieldAlert className="w-10 h-10" /> : <Globe className="w-10 h-10" />}
                                        </div>

                                        <div className="flex-1 space-y-6">
                                            <div className="flex flex-wrap items-center justify-between gap-4">
                                                <div className="flex items-center gap-6">
                                                    <span className="text-xs font-black uppercase tracking-[0.2em] text-slate-400">{inc.type}</span>
                                                    <div className="w-1.5 h-1.5 bg-slate-200 rounded-full" />
                                                    <span className="text-xs font-black uppercase tracking-[0.2em] text-slate-400">{inc.date}</span>
                                                </div>
                                                <div className={`px-5 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border ${inc.severity === 'High' || inc.severity === 'Critical' ? 'bg-red-50 text-red-600 border-red-100' : 'bg-slate-50 text-slate-400 border-slate-100'
                                                    }`}>
                                                    {inc.severity} Priority
                                                </div>
                                            </div>

                                            <div className="space-y-3">
                                                <h4 className="text-3xl font-black text-slate-900 tracking-tight group-hover:text-green-600 transition-colors leading-tight">{inc.title}</h4>
                                                <p className="text-slate-500 text-lg leading-relaxed font-medium max-w-4xl opacity-80">
                                                    {inc.ai_summary || inc.description}
                                                </p>
                                            </div>

                                            <div className="pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                                                <div className="flex items-center gap-3 bg-[#F8FAFC] px-4 py-2 rounded-2xl border border-slate-50">
                                                    <div className="w-8 h-8 rounded-full bg-white shadow-sm flex items-center justify-center text-[10px] font-black text-slate-900 border border-slate-100">
                                                        {inc.source.charAt(0)}
                                                    </div>
                                                    <span className="text-xs font-black text-slate-900 uppercase tracking-widest">{inc.source}</span>
                                                </div>
                                                {inc.url && (
                                                    <a href={inc.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-xs text-green-600 font-extrabold uppercase tracking-widest hover:translate-x-2 transition-all">
                                                        Read Full Investigation <Search className="w-4 h-4 stroke-[3]" />
                                                    </a>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </motion.div>
                            ))
                        ) : (
                            <div className="bg-white p-20 rounded-[3rem] border-2 border-dashed border-slate-100 text-center space-y-4">
                                <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto">
                                    <Globe className="w-8 h-8 text-slate-200" />
                                </div>
                                <div className="space-y-1">
                                    <h3 className="text-xl font-bold text-slate-900">No Incidents Detected</h3>
                                    <p className="text-slate-400 text-sm font-medium">No verified ethical violations or legal cases found for this entity.</p>
                                </div>
                            </div>
                        )}
                    </div>
                </section>

                <footer className="text-center py-12 border-t border-slate-100 space-y-4">
                    <p className="text-[10px] font-black text-slate-300 uppercase tracking-[0.5em]">End of Intelligence Package</p>
                    <div className="flex justify-center gap-4 grayscale opacity-30">
                        <ShieldCheck className="w-8 h-8" />
                        <Globe className="w-8 h-8" />
                        <Factory className="w-8 h-8" />
                    </div>
                </footer>
            </div>
        </div>
    );
}
