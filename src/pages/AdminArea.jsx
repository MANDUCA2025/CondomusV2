import React, { useState, useEffect } from 'react';
import { 
  LogOut, LayoutDashboard, Building2, Users, Briefcase, Shield, 
  Trash2, CheckCircle, Plus, Search, X, Loader2, MapPin, 
  BarChart3, Radio, FileText, AlertTriangle, Clock, Activity, User, Phone, Edit3, Send, TrendingUp, Calendar
} from 'lucide-react';

// --- IMPORTAÇÕES DO FIREBASE ---
import { auth, db } from '../services/firebase';
import { collection, getDocs, doc, updateDoc, deleteDoc, addDoc, setDoc, query, orderBy, limit, startAfter } from 'firebase/firestore';
import { getFunctions, httpsCallable } from 'firebase/functions'; // Importação das Cloud Functions

import { Card, ButtonPrimary, Badge } from '../components/UiKit';
import { sendNotification } from '../services/emailService';
import toast, { Toaster } from 'react-hot-toast';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';

// --- HELPER: MODAL DE CONFIRMAÇÃO PREMIUM (Substitui window.confirm) ---
const confirmDialog = (title, message, onConfirm, type = 'danger') => {
    toast.custom((t) => (
        <div className="bg-[#0f172a] border border-slate-700 p-6 rounded-[2rem] shadow-2xl max-w-md w-full animate-in fade-in zoom-in-95 pointer-events-auto">
            <div className="flex items-center gap-3 mb-2">
                {type === 'danger' ? <AlertTriangle className="text-red-500" size={24}/> : <Shield className="text-blue-500" size={24}/>}
                <h4 className="text-white font-black text-xl tracking-tighter">{title}</h4>
            </div>
            <p className="text-slate-400 text-sm mb-6 leading-relaxed">{message}</p>
            <div className="flex gap-3">
                <button onClick={() => toast.dismiss(t.id)} className="flex-1 py-3 rounded-xl border border-slate-700 text-slate-400 font-bold hover:bg-slate-800 hover:text-white transition-all text-xs uppercase tracking-widest">
                    Cancelar
                </button>
                <button onClick={() => { toast.dismiss(t.id); onConfirm(); }} className={`flex-1 py-3 rounded-xl text-white font-bold transition-all shadow-lg text-xs uppercase tracking-widest ${type === 'danger' ? 'bg-red-600 hover:bg-red-500 shadow-red-900/20' : 'bg-blue-600 hover:bg-blue-500 shadow-blue-900/20'}`}>
                    Confirmar
                </button>
            </div>
        </div>
    ), { duration: Infinity, position: 'top-center' });
};


/* ==========================================================================
   FUNÇÕES HELPERS E UTILITÁRIOS
   ========================================================================== */

const logAction = async (action, details) => {
    try {
        const user = auth.currentUser;
        await addDoc(collection(db, 'audit_logs'), { 
            admin_email: auth?.currentUser?.email || 'sistema_admin', 
            action, 
            details,
            created_at: new Date().toISOString()
        });
    } catch (e) { console.error(e); }
};

const formatCPF = (v) => v.replace(/\D/g, '').replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d{1,2})/, '$1-$2').replace(/(-\d{2})\d+?$/, '$1');
const formatCNPJ = (v) => v.replace(/\D/g, '').replace(/^(\d{2})(\d)/, '$1.$2').replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3').replace(/\.(\d{3})(\d)/,'.$1/$2').replace(/(\d{4})(\d)/, '$1-$2').replace(/(-\d{2})\d+?$/, '$1');

/* ==========================================================================
   1. COMPONENTE: DASHBOARD OVERVIEW (COM GRÁFICOS BI E EXPORTAÇÃO PDF)
   ========================================================================== */

const DashboardOverview = ({ stats, recentLogs, pendingProvidersCount }) => {
    const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);
    
    // Função para capturar a tela e gerar o PDF
    const handleGeneratePDF = async () => {
        setIsGeneratingPDF(true);
        const toastId = toast.loading('Preparando relatório PDF...');
        
        try {
            const element = document.getElementById('relatorio-dashboard');
            const canvas = await html2canvas(element, {
                scale: 2, // Dobra a resolução para não ficar borrado no PDF
                backgroundColor: '#020617', // Cor de fundo da sua aplicação
                useCORS: true // Permite renderizar as imagens (como ícones) corretamente
            });
            
            const imgData = canvas.toDataURL('image/png');
            const pdf = new jsPDF('p', 'mm', 'a4');
            
            // Cálculos para manter a proporção da imagem na folha A4
            const pdfWidth = pdf.internal.pageSize.getWidth();
            const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
            
            pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
            
            // Pega a data atual para o nome do arquivo
            const dateStr = new Date().toLocaleDateString('pt-BR').replace(/\//g, '-');
            pdf.save(`CondomusPro_Relatorio_${dateStr}.pdf`);
            
            toast.success('Relatório baixado com sucesso!', { id: toastId });
        } catch (error) {
            toast.error('Erro ao gerar o PDF.', { id: toastId });
            console.error(error);
        } finally {
            setIsGeneratingPDF(false);
        }
    };

    // Dados de demonstração do crescimento conectando com os dados reais atuais
    const growthData = [
        { name: 'Jan', moradores: 45, prestadores: 12 },
        { name: 'Fev', moradores: 90, prestadores: 25 },
        { name: 'Mar', moradores: 180, prestadores: 45 },
        { name: 'Abr', moradores: 270, prestadores: 80 },
        { name: 'Mai', moradores: 410, prestadores: 110 },
        { name: 'Mês Atual', moradores: stats.totalUsers || 520, prestadores: stats.totalProviders || 145 },
    ];

    return (
        <div id="relatorio-dashboard" className="animate-fade-in space-y-8 p-4 bg-[#020617] rounded-3xl">
            {/* GRID DE MÉTRICAS PRINCIPAIS */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
               <Card className="border-l-4 border-l-blue-500 bg-slate-900/40 hover:bg-slate-900/60 transition-all group">
                  <div className="flex justify-between items-start">
                    <div className="p-2">
                        <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest">Condomínios</p>
                        <h3 className="text-4xl font-black text-white mt-1">{stats.totalCondos || 0}</h3>
                        <p className="text-blue-500 text-[10px] font-bold mt-2 flex items-center gap-1">
                          <CheckCircle size={10}/> 100% OPERACIONAIS
                        </p>
                    </div>
                    <div className="p-3 bg-blue-500/10 rounded-2xl text-blue-500 group-hover:scale-110 transition-transform">
                        <Building2 size={24}/>
                    </div>
                  </div>
               </Card>

               <Card className="border-l-4 border-l-emerald-500 bg-slate-900/40 hover:bg-slate-900/60 transition-all group">
                  <div className="flex justify-between items-start">
                    <div className="p-2">
                        <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest">Total Usuários</p>
                        <h3 className="text-4xl font-black text-white mt-1">{stats.totalUsers || 0}</h3>
                        <p className="text-emerald-500 text-[10px] font-bold mt-2">SISTEMA EM EXPANSÃO</p>
                    </div>
                    <div className="p-3 bg-emerald-500/10 rounded-2xl text-emerald-500 group-hover:scale-110 transition-transform">
                        <Users size={24}/>
                    </div>
                  </div>
               </Card>

               <Card className={`border-l-4 bg-slate-900/40 hover:bg-slate-900/60 transition-all group ${pendingProvidersCount > 0 ? 'border-l-red-500 animate-pulse-slow' : 'border-l-purple-500'}`}>
                  <div className="flex justify-between items-start">
                    <div className="p-2">
                        <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest">Prestadores</p>
                        <h3 className="text-4xl font-black text-white mt-1">{stats.totalProviders || 0}</h3>
                        {pendingProvidersCount > 0 ? (
                            <p className="text-red-400 text-[10px] font-black mt-2 bg-red-500/10 px-2 py-0.5 rounded-full w-fit">
                                {pendingProvidersCount} AGUARDANDO APROVAÇÃO
                            </p>
                        ) : (
                            <p className="text-purple-500 text-[10px] font-bold mt-2">BASE VERIFICADA</p>
                        )}
                    </div>
                    <div className={`p-3 rounded-2xl group-hover:scale-110 transition-transform ${pendingProvidersCount > 0 ? 'bg-red-500/10 text-red-500' : 'bg-purple-500/10 text-purple-500'}`}>
                        <Briefcase size={24}/>
                    </div>
                  </div>
               </Card>

               <Card className="border-l-4 border-l-amber-500 bg-slate-900/40 hover:bg-slate-900/60 transition-all group">
                  <div className="flex justify-between items-start">
                    <div className="p-2">
                        <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest">Gestores/Síndicos</p>
                        <h3 className="text-4xl font-black text-white mt-1">{stats.totalManagers || 0}</h3>
                        <p className="text-amber-500 text-[10px] font-bold mt-2">RESPONSÁVEIS ATIVOS</p>
                    </div>
                    <div className="p-3 bg-amber-500/10 rounded-2xl text-amber-500 group-hover:scale-110 transition-transform">
                        <Shield size={24}/>
                    </div>
                  </div>
               </Card>
            </div>

            {/* SEÇÃO NOVA: GRÁFICO DE CRESCIMENTO (BUSINESS INTELLIGENCE) */}
            <Card className="bg-slate-900/40 border-slate-800 p-8 rounded-[2rem] shadow-2xl relative overflow-hidden">
                {/* Elemento de background para dar brilho ao gráfico */}
                <div className="absolute top-0 right-0 w-96 h-96 bg-blue-600/5 rounded-full blur-[100px] pointer-events-none"></div>
                
                <div className="flex justify-between items-center mb-8 relative z-10">
                    <div>
                        <h3 className="text-xl font-bold text-white flex items-center gap-2">
                            <TrendingUp className="text-blue-500"/> Crescimento da Rede
                        </h3>
                        <p className="text-slate-500 text-xs mt-1">Adoção do sistema por moradores e prestadores no último semestre.</p>
                    </div>
                    <Badge type="info" className="hidden sm:inline-flex">Atualizado em Tempo Real</Badge>
                </div>
                
                <div className="h-[320px] w-full relative z-10">
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={growthData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                            <defs>
                                <linearGradient id="colorMoradores" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.4}/>
                                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                                </linearGradient>
                                <linearGradient id="colorPrestadores" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4}/>
                                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                                </linearGradient>
                            </defs>
                            <XAxis dataKey="name" stroke="#475569" fontSize={12} tickLine={false} axisLine={false} dy={10} />
                            <YAxis stroke="#475569" fontSize={12} tickLine={false} axisLine={false} dx={-10} />
                            <Tooltip 
                                contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '1rem', color: '#f8fafc', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)' }}
                                itemStyle={{ fontWeight: 'bold' }}
                                labelStyle={{ color: '#94a3b8', marginBottom: '8px', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.1em' }}
                            />
                            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                            <Area type="monotone" dataKey="moradores" name="Moradores" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorMoradores)" />
                            <Area type="monotone" dataKey="prestadores" name="Prestadores" stroke="#6366f1" strokeWidth={3} fillOpacity={1} fill="url(#colorPrestadores)" />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            </Card>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* ATIVIDADE RECENTE */}
                <div className="lg:col-span-2 space-y-4">
                    <div className="flex justify-between items-center">
                        <h3 className="text-xl font-bold text-white flex items-center gap-2">
                            <Activity className="text-blue-500"/> Atividade do Sistema
                        </h3>
                        <button className="text-[10px] font-black text-slate-500 hover:text-white uppercase tracking-widest transition-colors">Ver Auditoria</button>
                    </div>
                    <div className="bg-slate-900/50 border border-slate-800 rounded-[2rem] overflow-hidden backdrop-blur-md">
                        {!recentLogs || recentLogs.length === 0 ? (
                            <div className="p-12 text-center text-slate-600 font-bold uppercase tracking-widest text-xs">Nenhuma atividade registrada.</div>
                        ) : recentLogs.slice(0, 5).map((log, i) => (
                            <div key={log.id} className={`p-5 flex items-center gap-5 hover:bg-white/5 transition-colors ${i !== recentLogs.length -1 ? 'border-b border-white/5' : ''}`}>
                                <div className="w-12 h-12 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-center text-slate-500 shrink-0">
                                    <FileText size={20}/>
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-white font-bold text-sm truncate">{log.action?.replace('_', ' ')}</p>
                                    <p className="text-slate-500 text-xs truncate">{log.details}</p>
                                </div>
                                <div className="text-right">
                                    <span className="text-[10px] text-slate-600 font-mono block uppercase">Horário</span>
                                    <span className="text-xs text-blue-500 font-bold">{log.created_at ? new Date(log.created_at).toLocaleTimeString('pt-BR', {hour:'2-digit', minute:'2-digit'}) : '--:--'}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* STATUS E AÇÕES RÁPIDAS */}
                <div className="space-y-6">
                    <h3 className="text-xl font-bold text-white flex items-center gap-2">
                        <BarChart3 className="text-emerald-500"/> Saúde da Base
                    </h3>
                    <Card className="bg-slate-900/40 border-slate-800 p-6 rounded-[2rem]">
                        <div className="space-y-6">
                            <div className="space-y-2">
                                <div className="flex justify-between items-end">
                                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Verificação de Prestadores</span>
                                    <span className="text-xs font-bold text-emerald-500">
                                        {stats.totalProviders > 0 ? Math.round(((stats.totalProviders - pendingProvidersCount) / stats.totalProviders) * 100) : 100}%
                                    </span>
                                </div>
                                <div className="w-full bg-slate-950 rounded-full h-1.5 border border-white/5">
                                    <div 
                                        className="bg-emerald-500 h-1.5 rounded-full shadow-[0_0_10px_rgba(16,185,129,0.4)] transition-all duration-1000" 
                                        style={{width: `${stats.totalProviders > 0 ? ((stats.totalProviders - pendingProvidersCount) / stats.totalProviders) * 100 : 100}%`}}
                                    ></div>
                                </div>
                            </div>

                            <div className="p-5 bg-slate-950 rounded-3xl border border-slate-800/50 space-y-3">
                                <p className="text-[10px] text-slate-500 uppercase font-black tracking-[0.2em]">Centro de Alerta</p>
                                {pendingProvidersCount > 0 ? (
                                    <div className="flex items-start gap-3">
                                        <div className="p-2 bg-red-500/20 text-red-500 rounded-xl"><AlertTriangle size={18}/></div>
                                        <div>
                                            <p className="text-sm text-red-200 font-bold leading-tight">Ações pendentes</p>
                                            <p className="text-xs text-red-500/70 mt-1">Existem {pendingProvidersCount} prestadores aguardando análise.</p>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="flex items-start gap-3">
                                        <div className="p-2 bg-emerald-500/20 text-emerald-500 rounded-xl"><CheckCircle size={18}/></div>
                                        <div>
                                            <p className="text-sm text-emerald-200 font-bold">Tudo em ordem</p>
                                            <p className="text-xs text-emerald-500/70 mt-1">Nenhuma pendência crítica detectada no sistema.</p>
                                        </div>
                                    </div>
                                )}
                            </div>

                            <div className="pt-2">
                                <button 
                                    onClick={handleGeneratePDF}
                                    disabled={isGeneratingPDF}
                                    className="w-full py-4 bg-slate-800 hover:bg-slate-700 text-white rounded-2xl text-xs font-black uppercase tracking-widest transition-all border border-slate-700 flex items-center justify-center gap-2 disabled:opacity-50 active:scale-95 shadow-lg"
                                >
                                   {isGeneratingPDF ? <Loader2 className="animate-spin" size={16}/> : <FileText size={16}/>}
                                   {isGeneratingPDF ? 'GERANDO PDF...' : 'GERAR RELATÓRIO EM PDF'}
                                </button>
                            </div>
                        </div>
                    </Card>
                </div>
            </div>
            </div>
    );
};

/* ==========================================================================
   2. COMPONENTE: GESTÃO DE PRESTADORES (BUSCA + EDIÇÃO + STATUS)
   ========================================================================== */

const ProvidersManager = ({ providers, fetchUsers }) => {
    const [tab, setTab] = useState('pending');
    const [searchTerm, setSearchTerm] = useState('');
    const [processingId, setProcessingId] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingProvider, setEditingProvider] = useState(null);

    // Filtro de Busca Dinâmico (Nome, Empresa, Documento ou Categoria)
    const filterProviders = (list) => (list || []).filter(p => 
        (p.company_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (p.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (p.cpf_cnpj || '').includes(searchTerm) ||
        (p.category || '').toLowerCase().includes(searchTerm.toLowerCase())
    );

    const pending = filterProviders(providers.filter(p => !p.verified));
    const approved = filterProviders(providers.filter(p => p.verified));

    const handleOpenEdit = (p) => {
        setEditingProvider({ ...p });
        setIsModalOpen(true);
    };

    const handleSaveEdit = async () => {
        try {
            const ref = doc(db, 'profiles', editingProvider.id);
            await updateDoc(ref, {
                company_name: editingProvider.company_name || '',
                name: editingProvider.name || '',
                category: editingProvider.category || '',
                phone: editingProvider.phone || '',
                cpf_cnpj: editingProvider.cpf_cnpj || ''
            });
            toast.success("Dados do prestador atualizados!");
            setIsModalOpen(false);
            fetchUsers(true);
        } catch (e) { toast.error("Erro ao atualizar: " + e.message); }
    };

    const toggleVerify = async (p) => {
        const action = p.verified ? "REVOGAR" : "APROVAR";
        confirmDialog(
            `${action} Prestador`, 
            `Deseja realmente ${action.toLowerCase()} o acesso de ${p.company_name || p.name}?`, 
            async () => {
                try {
                    setProcessingId(p.id); 
                    await updateDoc(doc(db, 'profiles', p.id), { verified: !p.verified });
                    await logAction(p.verified ? 'UNVERIFY_PROVIDER' : 'VERIFY_PROVIDER', `${action}: ${p.company_name || p.name}`);
                    toast.success(`Prestador ${action.toLowerCase()} com sucesso!`);
                    fetchUsers(true); 
                } catch (e) { toast.error(e.message); } finally { setProcessingId(null); }
            },
            p.verified ? 'danger' : 'info'
        );
    };
    
    const handleDelete = async (p) => { 
        confirmDialog(
            "Excluir Prestador", 
            "Tem certeza que deseja excluir permanentemente este prestador? Esta ação não pode ser desfeita.", 
            async () => {
                await deleteDoc(doc(db, 'profiles', p.id)); 
                await logAction('DELETE_PROVIDER', `Excluiu: ${p.company_name || p.name}`);
                toast.success("Prestador excluído.");
                fetchUsers(true); 
            }
        );
    };

    return (
        <div className="animate-fade-in space-y-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-white">Prestadores</h2>
                    <p className="text-slate-400 text-sm">Verificação e controle de profissionais.</p>
                </div>
                
                <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
                    <div className="relative">
                        <Search className="absolute left-3 top-2.5 text-slate-500" size={18}/>
                        <input 
                            placeholder="Nome, Empresa ou CPF/CNPJ..." 
                            value={searchTerm} 
                            onChange={e => setSearchTerm(e.target.value)} 
                            className="bg-slate-900 border border-slate-800 text-white pl-10 pr-4 py-2 rounded-xl text-sm outline-none focus:border-blue-500 w-full sm:w-80"
                        />
                    </div>
                    <div className="flex bg-slate-900 p-1 rounded-xl border border-slate-800">
                        <button onClick={() => setTab('pending')} className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${tab === 'pending' ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-400'}`}>
                            Pendentes ({pending.length})
                        </button>
                        <button onClick={() => setTab('approved')} className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${tab === 'approved' ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-400'}`}>
                            Aprovados ({approved.length})
                        </button>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {(tab === 'pending' ? pending : approved).map(prov => (
                    <Card key={prov.id} className={`border-l-4 ${prov.verified ? 'border-l-emerald-500' : 'border-l-yellow-500'} bg-slate-900/40`}>
                        <div className="flex justify-between items-start mb-4">
                            <div className="flex gap-4">
                                <div className="w-12 h-12 bg-slate-800 rounded-2xl flex items-center justify-center text-xl font-black text-blue-500 shadow-inner">
                                    {(prov.company_name || prov.name || '?').charAt(0).toUpperCase()}
                                </div>
                                <div className="space-y-0.5">
                                    <h4 className="font-bold text-white line-clamp-1">{prov.company_name || prov.name}</h4>
                                    <Badge type="info" className="text-[9px] uppercase">{prov.category || 'Geral'}</Badge>
                                </div>
                            </div>
                            <button onClick={() => handleOpenEdit(prov)} className="text-slate-500 hover:text-blue-400 transition-colors p-1">
                                <Edit3 size={18}/>
                            </button>
                        </div>

                        <div className="space-y-2 mb-5 text-sm text-slate-400">
                            <p className="flex items-center gap-2 font-mono text-xs">
                                <FileText size={14}/> {prov.cpf_cnpj || 'Doc. não informado'}
                            </p>
                            <p className="flex items-center gap-2">
                                <Phone size={14} className="text-emerald-500"/> 
                                <span className="text-emerald-400 font-bold">{prov.phone || 'S/ Telefone'}</span>
                            </p>
                        </div>

                        <div className="flex gap-2 pt-3 border-t border-white/5">
                            <button 
                                onClick={() => toggleVerify(prov)} 
                                disabled={processingId === prov.id} 
                                className={`flex-1 py-2 rounded-xl text-xs font-black uppercase tracking-tighter transition-all flex items-center justify-center gap-2 ${prov.verified ? 'bg-slate-800 text-slate-400 hover:bg-red-500/10 hover:text-red-500' : 'bg-emerald-600 text-white hover:bg-emerald-500'}`}
                            >
                                {processingId === prov.id ? <Loader2 className="animate-spin" size={14}/> : (prov.verified ? 'Revogar Acesso' : 'Aprovar Agora')}
                            </button>
                            <button onClick={() => handleDelete(prov)} className="p-2 bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white rounded-xl transition-colors">
                                <Trash2 size={18}/>
                            </button>
                        </div>
                    </Card>
                ))}
            </div>

            {/* Modal de Edição de Prestador */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
                    <div className="bg-slate-900 w-full max-w-md p-8 rounded-[2.5rem] border border-slate-700 shadow-2xl space-y-5">
                        <div className="flex justify-between items-center">
                            <h3 className="text-2xl font-black text-white">Editar Perfil</h3>
                            <button onClick={() => setIsModalOpen(false)} className="text-slate-500 hover:text-white"><X/></button>
                        </div>
                        <div className="space-y-4">
                            <input placeholder="Nome da Empresa" value={editingProvider.company_name} onChange={e => setEditingProvider({...editingProvider, company_name: e.target.value})} className="w-full bg-slate-950 border border-slate-700 text-white p-3.5 rounded-2xl outline-none focus:border-blue-500"/>
                            <input placeholder="Responsável" value={editingProvider.name} onChange={e => setEditingProvider({...editingProvider, name: e.target.value})} className="w-full bg-slate-950 border border-slate-700 text-white p-3.5 rounded-2xl outline-none focus:border-blue-500"/>
                            <input placeholder="CPF ou CNPJ" value={editingProvider.cpf_cnpj} onChange={e => setEditingProvider({...editingProvider, cpf_cnpj: e.target.value})} className="w-full bg-slate-950 border border-slate-700 text-white p-3.5 rounded-2xl outline-none focus:border-blue-500"/>
                            <input placeholder="Telefone" value={editingProvider.phone} onChange={e => setEditingProvider({...editingProvider, phone: e.target.value})} className="w-full bg-slate-950 border border-slate-700 text-white p-3.5 rounded-2xl outline-none focus:border-blue-500"/>
                            <ButtonPrimary onClick={handleSaveEdit} className="w-full py-4">SALVAR ALTERAÇÕES</ButtonPrimary>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

/* ==========================================================================
   3. COMPONENTE: BROADCAST GLOBAL (SALA DE COMANDO FCM + PUSH)
   ========================================================================== */

const BroadcastManager = () => {
    const [msg, setMsg] = useState({ title: '', content: '', type: 'info' });
    const [loading, setLoading] = useState(false);
    const [history, setHistory] = useState([]);

    useEffect(() => {
        const loadHistory = async () => {
            try {
                const q = query(collection(db, 'notices'), orderBy('created_at', 'desc'), limit(10));
                const snapshot = await getDocs(q);
                const allNotices = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
                // Filtra apenas avisos globais (sem condo_id)
                setHistory(allNotices.filter(n => !n.condo_id).slice(0, 8));
            } catch (e) { console.error("Erro ao carregar histórico:", e); }
        }
        loadHistory();
    }, [loading]);

    const handleSend = async () => {
        if(!msg.title || !msg.content) return toast.error("Preencha título e conteúdo da transmissão.");
        
        confirmDialog(
            "Confirmar Transmissão Global",
            `Esta mensagem será disparada como NOTIFICAÇÃO PUSH em tempo real para todos os usuários. Confirmar comando?`,
            async () => {
                setLoading(true);
                const toastId = toast.loading("Sincronizando com servidores push...");
                
                try { 
                    // 1. Registro no Banco de Dados (Histórico do App)
                    await addDoc(collection(db, 'notices'), { 
                        title: msg.title, 
                        content: msg.content, 
                        date: new Date().toLocaleDateString('pt-BR'), 
                        type: msg.type,
                        condo_id: null,
                        created_at: new Date().toISOString()
                    }); 
                    
                    // 2. Disparo do Push Notification via Firebase Cloud Functions
                    const functions = getFunctions(undefined, 'us-central1');
                    const sendPush = httpsCallable(functions, 'sendGlobalPushNotification');
                    
                    await sendPush({
                        title: msg.title,
                        body: msg.content,
                        type: msg.type
                    });

                    await logAction('GLOBAL_BROADCAST', `Push disparado: ${msg.title}`);
                    toast.success("Push disparado e registrado com sucesso!", { id: toastId });
                    setMsg({title:'', content:'', type:'info'}); 
                } catch (e) { 
                    console.error(e);
                    toast.error("Erro no disparo: " + e.message, { id: toastId }); 
                } finally { 
                    setLoading(false); 
                }
            },
            'info'
        );
    };

    return (
        <div className="animate-fade-in space-y-8 max-w-6xl mx-auto">
            {/* Header da Seção */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
                <div>
                    <h2 className="text-3xl font-black text-white tracking-tighter flex items-center gap-3">
                        <Radio className="text-red-500 animate-pulse" size={32}/> BROADCAST CENTRAL
                    </h2>
                    <p className="text-slate-500 font-medium">Notificações Push em tempo real via Cloud Messaging.</p>
                </div>
                <Badge type="error" className="animate-bounce font-black">SISTEMA DE ALERTA ATIVO</Badge>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* FORMULÁRIO DE ENVIO */}
                <div className="lg:col-span-2 space-y-6">
                    <Card className="border-t-4 border-t-blue-600 bg-slate-900/40 backdrop-blur-sm p-8 shadow-2xl">
                        <div className="space-y-6">
                            <div className="flex gap-4 p-1 bg-slate-950 rounded-2xl border border-slate-800">
                                <button 
                                    onClick={() => setMsg({...msg, type: 'info'})} 
                                    className={`flex-1 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${msg.type === 'info' ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/40' : 'text-slate-500 hover:text-slate-300'}`}
                                >
                                    Informativo
                                </button>
                                <button 
                                    onClick={() => setMsg({...msg, type: 'alert'})} 
                                    className={`flex-1 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${msg.type === 'alert' ? 'bg-red-600 text-white shadow-lg shadow-red-900/40' : 'text-slate-500 hover:text-slate-300'}`}
                                >
                                    Alerta Urgente
                                </button>
                            </div>

                            <div className="space-y-4">
                                <div className="space-y-1">
                                    <label className="text-[10px] font-black text-slate-500 uppercase ml-1 tracking-widest">Título do Push</label>
                                    <input 
                                        value={msg.title} 
                                        onChange={e=>setMsg({...msg, title: e.target.value})} 
                                        className="w-full bg-slate-950 border border-slate-800 text-white p-4 rounded-2xl focus:border-blue-500 outline-none transition-all placeholder:text-slate-800 font-bold" 
                                        placeholder="Ex: Comunicado Geral Importante"
                                    />
                                </div>
                                
                                <div className="space-y-1">
                                    <label className="text-[10px] font-black text-slate-500 uppercase ml-1 tracking-widest">Corpo da Mensagem</label>
                                    <textarea 
                                        rows="5" 
                                        value={msg.content} 
                                        onChange={e=>setMsg({...msg, content: e.target.value})} 
                                        className="w-full bg-slate-950 border border-slate-800 text-white p-4 rounded-2xl focus:border-blue-500 outline-none transition-all placeholder:text-slate-800 resize-none leading-relaxed" 
                                        placeholder="Digite aqui o texto que aparecerá na tela do celular do usuário..."
                                    />
                                </div>
                            </div>

                            <button 
                                onClick={handleSend} 
                                disabled={loading} 
                                className={`w-full py-5 rounded-2xl font-black text-sm uppercase tracking-[0.3em] flex items-center justify-center gap-3 transition-all ${msg.type === 'alert' ? 'bg-red-600 hover:bg-red-500 shadow-[0_0_20px_rgba(220,38,38,0.3)]' : 'bg-blue-600 hover:bg-blue-500 shadow-[0_0_20px_rgba(37,99,235,0.3)]'} text-white active:scale-[0.98] disabled:opacity-50`}
                            >
                                {loading ? <Loader2 className="animate-spin"/> : <><Send size={20}/> Disparar Push Notification</>}
                            </button>
                        </div>
                    </Card>
                </div>

                {/* HISTÓRICO LADO DIREITO */}
                <div className="space-y-6">
                    <h3 className="text-lg font-bold text-white flex items-center gap-2">
                        <Clock size={20} className="text-slate-500"/> Logs de Transmissão
                    </h3>
                    <div className="space-y-4 max-h-[550px] overflow-y-auto pr-2 custom-scrollbar">
                        {history.length === 0 ? (
                            <p className="text-slate-600 text-sm italic p-4 border border-dashed border-slate-800 rounded-2xl text-center">Nenhum disparo registrado.</p>
                        ) : history.map(h => (
                            <div key={h.id} className="bg-slate-900/60 border border-slate-800 p-5 rounded-[1.5rem] group hover:border-blue-500/50 transition-all">
                                <div className="flex justify-between items-start mb-2">
                                    <span className={`text-[8px] font-black uppercase px-2 py-0.5 rounded ${h.type === 'alert' ? 'bg-red-500/10 text-red-500' : 'bg-blue-500/10 text-blue-500'}`}>
                                        {h.type}
                                    </span>
                                    <span className="text-[10px] text-slate-600 font-mono">{h.date}</span>
                                </div>
                                <p className="text-white font-bold text-sm mb-1">{h.title}</p>
                                <p className="text-slate-500 text-xs line-clamp-2 leading-relaxed">{h.content}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

/* ==========================================================================
   4. COMPONENTE: GESTÃO DE CONDOMÍNIOS (VÍNCULO DINÂMICO COM SÍNDICO)
   ========================================================================== */

const CondosManager = ({ condos, fetchCondos, users }) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [currentId, setCurrentId] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [loading, setLoading] = useState(false);
    
    const [newCondo, setNewCondo] = useState({ 
        name: '', address: '', units: '', cnpj: '', city: '', neighborhood: '' 
    });

    // Filtro de Busca
    const filteredCondos = (condos || []).filter(c => 
        (c.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (c.cnpj || '').includes(searchTerm)
    );

    // FUNÇÃO PARA ENCONTRAR O SÍNDICO DESTE CONDOMÍNIO NA LISTA DE USUÁRIOS
    const getManagerOfCondo = (condoId) => {
        return (users || []).find(u => u.type === 'manager' && u.condo_id === condoId);
    };

    const handleOpenCreate = () => {
        setIsEditing(false);
        setNewCondo({ name: '', address: '', units: '', cnpj: '', city: '', neighborhood: '' });
        setIsModalOpen(true);
    };

    const handleOpenEdit = (condo) => {
        setIsEditing(true);
        setCurrentId(condo.id);
        setNewCondo({
            name: condo.name || '',
            address: condo.address || '',
            units: condo.units_count || '',
            cnpj: condo.cnpj || '',
            city: condo.city || '',
            neighborhood: condo.neighborhood || ''
        });
        setIsModalOpen(true);
    };

    const handleSave = async () => {
        if(!newCondo.name || !newCondo.cnpj) return toast.error("Nome e CNPJ são obrigatórios.");
        setLoading(true);
        try {
            const data = {
                ...newCondo,
                units_count: parseInt(newCondo.units) || 0,
                updated_at: new Date().toISOString()
            };

            if (isEditing) {
                await updateDoc(doc(db, 'condominiums', currentId), data);
                await logAction('EDIT_CONDO', `Editou: ${newCondo.name}`);
                toast.success("Condomínio atualizado!");
            } else {
                await addDoc(collection(db, 'condominiums'), { 
                    ...data, 
                    status: 'active', 
                    created_at: new Date().toISOString() 
                });
                await logAction('ADD_CONDO', `Cadastrou: ${newCondo.name}`);
                toast.success("Condomínio cadastrado com sucesso!");
            }
            setIsModalOpen(false);
            fetchCondos();
        } catch (error) { toast.error(error.message); } finally { setLoading(false); }
    };

    const toggleStatus = async (condo) => { 
        const nextStatus = condo.status === 'active' ? 'suspended' : 'active';
        const isSuspending = nextStatus === 'suspended';
        
        confirmDialog(
            isSuspending ? "Suspender Condomínio" : "Ativar Condomínio",
            `Deseja realmente ${isSuspending ? 'suspender' : 'ativar'} o condomínio ${condo.name}?`,
            async () => {
                await updateDoc(doc(db, 'condominiums', condo.id), { status: nextStatus }); 
                toast.success(`Condomínio ${isSuspending ? 'suspenso' : 'ativado'}!`);
                fetchCondos(); 
            },
            isSuspending ? 'danger' : 'info'
        );
    };

    const handleDeleteCondo = (condo) => {
        confirmDialog(
            "Excluir Condomínio",
            `Tem certeza que deseja excluir permanentemente o condomínio ${condo.name}? Esta ação apagará o vínculo dos usuários.`,
            async () => {
                await deleteDoc(doc(db, 'condominiums', condo.id));
                await logAction('DELETE_CONDO', `Excluiu: ${condo.name}`);
                toast.success("Condomínio excluído com sucesso.");
                fetchCondos();
            }
        );
    };

    return (
        <div className="animate-fade-in space-y-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div><h2 className="text-2xl font-bold text-white">Condomínios</h2></div>
                <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
                    <div className="relative">
                        <Search className="absolute left-3 top-2.5 text-slate-500" size={18}/>
                        <input placeholder="Buscar..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="bg-slate-900 border border-slate-800 text-white pl-10 pr-4 py-2 rounded-xl text-sm outline-none w-full sm:w-80"/>
                    </div>
                    <button onClick={handleOpenCreate} className="bg-blue-600 text-white px-6 py-2 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all shadow-lg shadow-blue-900/20"><Plus size={18}/> Novo</button>
                </div>
            </div>

            <div className="grid grid-cols-1 gap-4">
                {filteredCondos.map(condo => {
                    const manager = getManagerOfCondo(condo.id); // Busca síndico em tempo real
                    return (
                        <Card key={condo.id} className={`border-l-4 ${condo.status === 'active' ? 'border-l-emerald-500' : 'border-l-red-500'}`}>
                            <div className="flex flex-col md:flex-row justify-between items-center gap-6">
                                <div className="flex-1 space-y-3 w-full">
                                    <div className="flex items-center gap-3">
                                        <h3 className="font-bold text-xl text-white">{condo.name || 'Sem Nome'}</h3>
                                        <Badge type={condo.status === 'active' ? 'success' : 'error'}>{condo.status === 'active' ? 'Ativo' : 'Suspenso'}</Badge>
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-slate-400 text-sm">
                                        <p className="flex items-center gap-2"><MapPin size={14} className="text-blue-500"/> {(condo.neighborhood || 'N/A')}, {(condo.city || 'N/A')}</p>
                                        <p className="flex items-center gap-2"><Users size={14}/> {condo.units_count || 0} Unidades</p>
                                        <p className="flex items-center gap-2 font-mono">CNPJ: {condo.cnpj}</p>
                                    </div>
                                    
                                    {/* INFO DO SÍNDICO VINDA DA ABA SÍNDICOS */}
                                    <div className="pt-2 border-t border-slate-800/50 flex flex-wrap gap-6">
                                        {manager ? (
                                            <>
                                                <p className="text-slate-300 text-sm flex items-center gap-2">
                                                    <User size={14} className="text-amber-500"/> 
                                                    <span className="font-bold text-[10px] text-slate-500 uppercase">Síndico Atual:</span> {manager.name}
                                                </p>
                                                <p className="text-slate-300 text-sm flex items-center gap-2">
                                                    <Phone size={14} className="text-emerald-500"/> 
                                                    <span className="font-bold text-[10px] text-slate-500 uppercase">Contato:</span> {manager.phone || 'S/ Tel'}
                                                </p>
                                            </>
                                        ) : (
                                            <p className="text-slate-500 text-[11px] italic flex items-center gap-2">
                                                <AlertTriangle size={14}/> Nenhum síndico vinculado a este prédio. Vá em "Síndicos" para cadastrar.
                                            </p>
                                        )}
                                    </div>
                                </div>
                                <div className="flex gap-2 shrink-0 w-full md:w-auto">
                                    <button onClick={() => handleOpenEdit(condo)} className="p-2 bg-slate-800 text-slate-400 hover:text-white rounded-xl border border-slate-700"><Edit3 size={18}/></button>
                                    <button onClick={() => toggleStatus(condo)} className="text-xs font-bold bg-slate-800 px-4 py-2 rounded-xl text-white border border-slate-700">{condo.status === 'active' ? 'Suspen.' : 'Ativar'}</button>
                                    <button onClick={() => handleDeleteCondo(condo)} className="p-2 text-slate-600 hover:text-red-500"><Trash2 size={18}/></button>
                                </div>
                            </div>
                        </Card>
                    );
                })}
            </div>

            {/* Modal Simplificado - Sem campos de Síndico */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
                    <div className="bg-slate-900 w-full max-w-lg p-8 rounded-[2.5rem] border border-slate-700 shadow-2xl overflow-y-auto max-h-[90vh]">
                        <div className="flex justify-between mb-6"><h3 className="text-2xl font-black text-white">{isEditing ? 'Editar Prédio' : 'Novo Prédio'}</h3><button onClick={() => setIsModalOpen(false)}><X/></button></div>
                        <div className="space-y-4">
                            <input placeholder="Nome do Condomínio" value={newCondo.name} onChange={e => setNewCondo({...newCondo, name: e.target.value})} className="w-full bg-slate-950 border border-slate-700 text-white p-3.5 rounded-2xl outline-none focus:border-blue-500"/>
                            <div className="grid grid-cols-2 gap-4">
                                <input placeholder="CNPJ" value={newCondo.cnpj} onChange={e => setNewCondo({...newCondo, cnpj: formatCNPJ(e.target.value)})} className="w-full bg-slate-950 border border-slate-700 text-white p-3.5 rounded-2xl outline-none focus:border-blue-500"/>
                                <input type="number" placeholder="Unidades" value={newCondo.units} onChange={e => setNewCondo({...newCondo, units: e.target.value})} className="w-full bg-slate-950 border border-slate-700 text-white p-3.5 rounded-2xl outline-none focus:border-blue-500"/>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <input placeholder="Cidade" value={newCondo.city} onChange={e => setNewCondo({...newCondo, city: e.target.value})} className="w-full bg-slate-950 border border-slate-700 text-white p-3.5 rounded-2xl outline-none focus:border-blue-500"/>
                                <input placeholder="Bairro" value={newCondo.neighborhood} onChange={e => setNewCondo({...newCondo, neighborhood: e.target.value})} className="w-full bg-slate-950 border border-slate-700 text-white p-3.5 rounded-2xl outline-none focus:border-blue-500"/>
                            </div>
                            <input placeholder="Endereço Completo" value={newCondo.address} onChange={e => setNewCondo({...newCondo, address: e.target.value})} className="w-full bg-slate-950 border border-slate-700 text-white p-3.5 rounded-2xl outline-none focus:border-blue-500"/>
                            
                            <ButtonPrimary onClick={handleSave} disabled={loading} className="w-full py-4 mt-2">
                                {loading ? <Loader2 className="animate-spin mx-auto"/> : 'SALVAR DADOS DO CONDOMÍNIO'}
                            </ButtonPrimary>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

/* ==========================================================================
   5. COMPONENTE: GESTÃO DE SÍNDICOS (BUSCA + EDIÇÃO + DESIGN PREMIUM)
   ========================================================================== */

const ManagersList = ({ managers, fetchUsers, condos, hasMore, fetchMoreUsers }) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [currentId, setCurrentId] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [loading, setLoading] = useState(false);
    
    const [newManager, setNewManager] = useState({ 
        name: '', email: '', password: '', condo_id: '', cpf: '', phone: '' 
    });

    // Filtro dinâmico: Nome, CPF ou Condomínio
    const filteredManagers = (managers || []).filter(m => {
        const condoName = condos.find(c => c.id === m.condo_id)?.name || '';
        return (m.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
               (m.cpf || '').includes(searchTerm) ||
               condoName.toLowerCase().includes(searchTerm.toLowerCase());
    });

    const handleOpenCreate = () => {
        setIsEditing(false);
        setNewManager({ name: '', email: '', password: '', condo_id: '', cpf: '', phone: '' });
        setIsModalOpen(true);
    };

    const handleOpenEdit = (m) => {
        setIsEditing(true);
        setCurrentId(m.id);
        setNewManager({
            name: m.name || '',
            email: m.email || '',
            cpf: m.cpf || '',
            phone: m.phone || '',
            condo_id: m.condo_id || '',
            password: '' 
        });
        setIsModalOpen(true);
    };

    const handleSave = async () => {
        // Validação básica
        if (!newManager.name || !newManager.condo_id) return toast.error("Nome e Condomínio são obrigatórios.");
        
        setLoading(true);
        const loadingToast = toast.loading(isEditing ? "Atualizando dados..." : "Criando conta no servidor...");

        try {
            // Sincroniza dados no documento do Condomínio para exibição rápida
            const condoRef = doc(db, 'condominiums', newManager.condo_id);
            await updateDoc(condoRef, {
                manager_name: newManager.name,
                manager_phone: newManager.phone
            });

            if (isEditing) {
                await updateDoc(doc(db, 'profiles', currentId), {
                    name: newManager.name,
                    phone: newManager.phone,
                    cpf: newManager.cpf,
                    condo_id: newManager.condo_id,
                    updated_at: new Date().toISOString()
                });
                await logAction('EDIT_MANAGER', `Editou síndico: ${newManager.name}`);
                toast.success("Dados atualizados com sucesso!", { id: loadingToast });
            } else {
                // CHAMADA SEGURA VIA CLOUD FUNCTIONS (Etapa 04)
                const functions = getFunctions(undefined, 'us-central1');
                const createManagerAccount = httpsCallable(functions, 'createManagerAccount');
                
                await createManagerAccount({
                    email: newManager.email,
                    password: newManager.password,
                    name: newManager.name,
                    phone: newManager.phone,
                    cpf: newManager.cpf,
                    condo_id: newManager.condo_id
                });

                await logAction('CREATE_MANAGER', `Criou síndico: ${newManager.name}`);
                toast.success("Síndico criado com sucesso!", { id: loadingToast });
            }
            setIsModalOpen(false);
            fetchUsers();
        } catch (error) {
            console.error(error);
            toast.error("Erro: " + error.message, { id: loadingToast });
        } finally {
            setLoading(false);
        }
    };

    const handleDemote = async (m) => {
        confirmDialog(
            "Remover Privilégios",
            `Deseja realmente remover os privilégios de síndico de ${m.name}? Ele voltará a ser um morador comum.`,
            async () => {
                await updateDoc(doc(db, 'profiles', m.id), { type: 'resident' });
                await logAction('DEMOTE_MANAGER', `Removeu privilégios de: ${m.name}`);
                toast.success("Privilégios removidos.");
                fetchUsers();
            }
        );
    };

    return (
        <div className="animate-fade-in space-y-6">
            {/* Header com Busca */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div><h2 className="text-2xl font-bold text-white">Síndicos</h2></div>
                <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
                    <div className="relative">
                        <Search className="absolute left-3 top-2.5 text-slate-500" size={18}/>
                        <input 
                            placeholder="Buscar por nome, CPF ou prédio..." 
                            value={searchTerm} 
                            onChange={e => setSearchTerm(e.target.value)} 
                            className="bg-slate-900 border border-slate-800 text-white pl-10 pr-4 py-2 rounded-xl text-sm outline-none focus:border-blue-500 w-full sm:w-80"
                        />
                    </div>
                    <button onClick={handleOpenCreate} className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-2 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all shadow-lg shadow-blue-900/20 active:scale-95">
                        <Plus size={18}/> Novo Síndico
                    </button>
                </div>
            </div>

            {/* Listagem de Cards */}
            <div className="grid grid-cols-1 gap-4">
                {filteredManagers.map(m => (
                    <Card key={m.id} className="border-l-4 border-l-amber-500 bg-slate-900/40">
                        <div className="flex flex-col md:flex-row justify-between items-center gap-6">
                            <div className="flex items-center gap-5 flex-1 w-full">
                                <div className="w-14 h-14 bg-amber-500/10 text-amber-500 rounded-2xl flex items-center justify-center shadow-inner shrink-0">
                                    <Shield size={28}/>
                                </div>
                                <div className="space-y-1 overflow-hidden">
                                    <h3 className="font-bold text-xl text-white truncate">{m.name || 'Sem nome'}</h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-1 text-slate-400 text-sm">
                                        <p className="flex items-center gap-2 font-medium text-blue-400">
                                            <Building2 size={14}/> {condos.find(c => c.id === m.condo_id)?.name || 'Condomínio não vinculado'}
                                        </p>
                                        <p className="flex items-center gap-2 italic">
                                            <FileText size={14}/> CPF: {m.cpf || 'N/A'}
                                        </p>
                                        <p className="flex items-center gap-2">
                                            <Activity size={14} className="text-slate-500"/> {m.email}
                                        </p>
                                        <p className="flex items-center gap-2">
                                            <Phone size={14} className="text-emerald-500"/>
                                            <span className="text-emerald-400 font-medium">{m.phone || 'Não informado'}</span>
                                        </p>
                                    </div>
                                </div>
                            </div>
                            <div className="flex gap-2 shrink-0 w-full md:w-auto">
                                <button onClick={() => handleOpenEdit(m)} className="p-2.5 bg-slate-800 text-slate-400 hover:text-white rounded-xl border border-slate-700 transition-colors">
                                    <Edit3 size={18}/>
                                </button>
                                <button onClick={() => handleDemote(m)} className="flex-1 md:flex-none bg-slate-800 hover:bg-red-500/10 hover:text-red-400 text-slate-300 px-5 py-2.5 rounded-xl text-xs font-bold border border-slate-700 transition-all uppercase tracking-widest active:scale-95">
                                    Remover
                                </button>
                            </div>
                        </div>
                    </Card>
                ))}
            </div>

            {/* BOTÃO CARREGAR MAIS (Paginação Etapa 05) */}
            {hasMore && (
                <div className="pt-8 pb-12 flex justify-center">
                    <button 
                        onClick={fetchMoreUsers} 
                        className="px-10 py-4 bg-slate-900 border border-slate-800 text-slate-400 hover:text-white rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] transition-all flex items-center gap-3 shadow-xl active:scale-95 group"
                    >
                        <Plus size={16} className="group-hover:rotate-90 transition-transform duration-300"/> 
                        Carregar mais síndicos
                    </button>
                </div>
            )}

            {/* Modal de Cadastro/Edição */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-300">
                    <div className="bg-slate-900 w-full max-w-md p-8 rounded-[2.5rem] border border-slate-700 shadow-2xl space-y-5 overflow-y-auto max-h-[90vh]">
                        <div className="flex justify-between items-center mb-2">
                            <h3 className="text-2xl font-black text-white tracking-tight">{isEditing ? 'Editar Síndico' : 'Novo Síndico'}</h3>
                            <button onClick={() => setIsModalOpen(false)} className="text-slate-500 hover:text-white p-1"><X/></button>
                        </div>
                        
                        <div className="space-y-4">
                            <div className="space-y-1">
                                <label className="text-[10px] font-black text-slate-500 uppercase ml-1 tracking-widest">Nome Completo</label>
                                <input placeholder="Ex: João da Silva" value={newManager.name} onChange={e => setNewManager({...newManager, name: e.target.value})} className="w-full bg-slate-950 border border-slate-700 text-white p-3.5 rounded-2xl outline-none focus:border-blue-500 transition-all"/>
                            </div>
                            
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1">
                                    <label className="text-[10px] font-black text-slate-500 uppercase ml-1 tracking-widest">CPF</label>
                                    <input placeholder="000.000.000-00" value={newManager.cpf} onChange={e => setNewManager({...newManager, cpf: formatCPF(e.target.value)})} maxLength={14} className="w-full bg-slate-950 border border-slate-700 text-white p-3.5 rounded-2xl outline-none focus:border-blue-500"/>
                                </div>
                                <div className="space-y-1">
                                    <label className="text-[10px] font-black text-slate-500 uppercase ml-1 tracking-widest">WhatsApp</label>
                                    <input placeholder="(00) 00000-0000" value={newManager.phone} onChange={e => setNewManager({...newManager, phone: e.target.value})} className="w-full bg-slate-950 border border-slate-700 text-white p-3.5 rounded-2xl outline-none focus:border-blue-500"/>
                                </div>
                            </div>

                            {!isEditing && (
                                <div className="space-y-4 animate-in slide-in-from-top-2 duration-300">
                                    <div className="space-y-1">
                                        <label className="text-[10px] font-black text-slate-500 uppercase ml-1 tracking-widest">E-mail de Acesso</label>
                                        <input placeholder="email@exemplo.com" value={newManager.email} onChange={e => setNewManager({...newManager, email: e.target.value})} className="w-full bg-slate-950 border border-slate-700 text-white p-3.5 rounded-2xl outline-none focus:border-blue-500"/>
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-[10px] font-black text-slate-500 uppercase ml-1 tracking-widest">Senha Provisória</label>
                                        <input type="password" placeholder="••••••••" value={newManager.password} onChange={e => setNewManager({...newManager, password: e.target.value})} className="w-full bg-slate-950 border border-slate-700 text-white p-3.5 rounded-2xl outline-none focus:border-blue-500"/>
                                    </div>
                                </div>
                            )}

                            <div className="space-y-1">
                                <label className="text-[10px] font-black text-slate-500 uppercase ml-1 tracking-widest">Condomínio Vinculado</label>
                                <select 
                                    value={newManager.condo_id} 
                                    onChange={e => setNewManager({...newManager, condo_id: e.target.value})} 
                                    className="w-full bg-slate-950 border border-slate-700 text-white p-3.5 rounded-2xl outline-none focus:border-blue-500 cursor-pointer"
                                >
                                    <option value="">Selecionar Prédio...</option>
                                    {condos.map(c => (
                                        <option key={c.id} value={c.id}>{c.name} - {c.neighborhood}</option>
                                    ))}
                                </select>
                            </div>

                            <div className="pt-4">
                                <ButtonPrimary onClick={handleSave} disabled={loading} className="w-full py-4 rounded-2xl shadow-xl shadow-blue-900/20">
                                    {loading ? <Loader2 className="animate-spin mx-auto"/> : isEditing ? 'SALVAR ALTERAÇÕES' : 'CRIAR SÍNDICO'}
                                </ButtonPrimary>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

/* ==========================================================================
   6. COMPONENTE: LISTA GERAL DE USUÁRIOS (BUSCA + EDIÇÃO + GESTÃO)
   ========================================================================== */

const AllUsersList = ({ users, fetchUsers, hasMore, fetchMoreUsers }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [editingUser, setEditingUser] = useState(null);
    const [loading, setLoading] = useState(false);

    // Filtro dinâmico: Nome, E-mail ou Tipo de Usuário
    const filteredUsers = (users || []).filter(u => 
        (u.name || '').toLowerCase().includes(searchTerm.toLowerCase()) || 
        (u.email || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (u.type || '').toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleOpenEdit = (user) => {
        setEditingUser({ ...user });
        setIsEditModalOpen(true);
    };

    const handleSaveEdit = async () => {
        if (!editingUser.name) return toast.error("O nome é obrigatório.");
        setLoading(true);
        try {
            await updateDoc(doc(db, 'profiles', editingUser.id), {
                name: editingUser.name,
                phone: editingUser.phone || '',
                updated_at: new Date().toISOString()
            });
            await logAction('EDIT_USER', `Editou perfil de: ${editingUser.email}`);
            toast.success("Usuário atualizado com sucesso!");
            setIsEditModalOpen(false);
            fetchUsers(true);
        } catch (e) {
            toast.error("Erro ao atualizar: " + e.message);
        } finally {
            setLoading(false);
        }
    };

    const handlePromote = async (user) => {
        const cid = prompt("Digite o ID do Condomínio para vincular este novo Síndico:");
        if(!cid) return;
        
        confirmDialog(
            "Promover a Síndico",
            `Confirmar promoção de ${user.name} para o cargo de Síndico Administrativo?`,
            async () => {
                await updateDoc(doc(db, 'profiles', user.id), { 
                    type: 'manager', 
                    condo_id: cid, 
                    verified: true 
                });
                await logAction('PROMOTE_USER', `Promoveu a Síndico: ${user.email}`);
                toast.success("Usuário promovido a Síndico!");
                fetchUsers(true);
            },
            'info'
        );
    };

    const handleDelete = async (user) => {
        confirmDialog(
            "Exclusão Permanente",
            `Tem certeza que deseja EXCLUIR o usuário ${user.email}? Todos os seus dados serão apagados e a ação é irreversível.`,
            async () => {
                await deleteDoc(doc(db, 'profiles', user.id));
                await logAction('DELETE_USER', `Excluiu usuário: ${user.email}`);
                toast.success("Usuário excluído permanentemente.");
                fetchUsers(true);
            }
        );
    };

    return (
        <div className="animate-fade-in space-y-6 max-w-6xl mx-auto">
             {/* Header com Busca */}
             <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h2 className="text-2xl font-black text-white">Base de Usuários</h2>
                    <p className="text-slate-500 text-sm">Gerenciamento global de moradores, síndicos e prestadores.</p>
                </div>
                <div className="relative w-full md:w-80">
                    <Search className="absolute left-3 top-2.5 text-slate-500" size={18}/>
                    <input 
                        value={searchTerm} 
                        onChange={e => setSearchTerm(e.target.value)} 
                        placeholder="Buscar por nome, e-mail ou tipo..." 
                        className="bg-slate-900 border border-slate-800 text-white pl-10 pr-4 py-2.5 rounded-2xl text-sm outline-none w-full focus:border-blue-500 transition-all"
                    />
                </div>
             </div>

             {/* Tabela/Lista de Usuários */}
             <div className="space-y-3">
                {filteredUsers.length === 0 ? (
                    <div className="p-12 text-center text-slate-600 bg-slate-900/20 border-2 border-dashed border-slate-800 rounded-3xl">
                        Nenhum usuário encontrado para esta busca.
                    </div>
                ) : filteredUsers.map(user => (
                    <div key={user.id} className="bg-slate-900/40 border border-slate-800 p-4 rounded-[1.5rem] flex items-center justify-between hover:bg-slate-900 transition-all group">
                        <div className="flex items-center gap-4">
                            {/* Avatar Dinâmico por Tipo */}
                            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-sm font-black shadow-inner ${
                                user.type === 'resident' ? 'bg-emerald-500/10 text-emerald-500' : 
                                user.type === 'manager' ? 'bg-amber-500/10 text-amber-500' : 
                                'bg-blue-500/10 text-blue-500'
                            }`}>
                                {user.type?.charAt(0).toUpperCase() || 'U'}
                            </div>
                            
                            <div>
                                <div className="flex items-center gap-2">
                                    <p className="text-white font-bold text-sm">{user.name || 'Sem Nome'}</p>
                                    <span className={`text-[8px] font-black px-1.5 py-0.5 rounded uppercase tracking-tighter ${
                                        user.type === 'resident' ? 'bg-emerald-500/20 text-emerald-400' : 
                                        user.type === 'manager' ? 'bg-amber-500/20 text-amber-400' : 
                                        'bg-blue-500/20 text-blue-400'
                                    }`}>
                                        {user.type}
                                    </span>
                                </div>
                                <p className="text-slate-500 text-xs font-medium">{user.email}</p>
                            </div>
                        </div>

                        <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            {user.type === 'resident' && (
                                <button onClick={() => handlePromote(user)} title="Promover a Síndico" className="p-2 text-slate-400 hover:text-amber-500 bg-slate-800 rounded-xl transition-colors">
                                    <Shield size={18}/>
                                </button>
                            )}
                            <button onClick={() => handleOpenEdit(user)} title="Editar Perfil" className="p-2 text-slate-400 hover:text-blue-500 bg-slate-800 rounded-xl transition-colors">
                                <Edit3 size={18}/>
                            </button>
                            <button onClick={() => handleDelete(user)} title="Excluir Usuário" className="p-2 text-slate-400 hover:text-red-500 bg-slate-800 rounded-xl transition-colors">
                                <Trash2 size={18}/>
                            </button>
                        </div>
                    </div>
                ))}
             </div>

             {/* Modal de Edição de Usuário */}
             {isEditModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
                    <div className="bg-slate-900 w-full max-w-md p-8 rounded-[2.5rem] border border-slate-700 shadow-2xl space-y-6">
                        <div className="flex justify-between items-center">
                            <div>
                                <h3 className="text-2xl font-black text-white uppercase tracking-tighter">Editar Perfil</h3>
                                <p className="text-slate-500 text-xs">{editingUser.email}</p>
                            </div>
                            <button onClick={() => setIsEditModalOpen(false)} className="text-slate-500 hover:text-white p-1"><X/></button>
                        </div>
                        
                        <div className="space-y-4">
                            <div className="space-y-1">
                                <label className="text-[10px] font-black text-slate-500 uppercase ml-1 tracking-widest">Nome do Usuário</label>
                                <input 
                                    value={editingUser.name} 
                                    onChange={e => setEditingUser({...editingUser, name: e.target.value})} 
                                    className="w-full bg-slate-950 border border-slate-700 text-white p-4 rounded-2xl outline-none focus:border-blue-500"
                                />
                            </div>
                            <div className="space-y-1">
                                <label className="text-[10px] font-black text-slate-500 uppercase ml-1 tracking-widest">Telefone/WhatsApp</label>
                                <input 
                                    value={editingUser.phone} 
                                    onChange={e => setEditingUser({...editingUser, phone: e.target.value})} 
                                    className="w-full bg-slate-950 border border-slate-700 text-white p-4 rounded-2xl outline-none focus:border-blue-500"
                                    placeholder="(00) 00000-0000"
                                />
                            </div>
                            <ButtonPrimary onClick={handleSaveEdit} disabled={loading} className="w-full py-4 rounded-2xl font-black">
                                {loading ? <Loader2 className="animate-spin mx-auto"/> : 'ATUALIZAR DADOS'}
                            </ButtonPrimary>
                        </div>
                    </div>
                </div>
             )}
        </div>
    );
};

/* ==========================================================================
   7. COMPONENTE: AUDITORIA (CONTROLE DE LOGS COM FILTROS)
   ========================================================================== */

const AuditLogViewer = () => {
    const [logs, setLogs] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterAction, setFilterAction] = useState('all');
    const [filterDate, setFilterDate] = useState(''); // NOVO: Filtro por data específica
    const [loading, setLoading] = useState(true);

    useEffect(() => { 
        const fetchLogs = async () => {
            try {
                // Buscamos os logs mais recentes (Aumentei o limite para 200 para filtros locais)
                const q = query(collection(db, 'audit_logs'), orderBy('created_at', 'desc'), limit(200));
                const snapshot = await getDocs(q);
                setLogs(snapshot.docs.map(d => ({ id: d.id, ...d.data() })));
            } catch (e) { 
                console.error("Erro ao carregar logs:", e); 
            } finally {
                setLoading(false);
            }
        };
        fetchLogs();
    }, []);

    const actionTypes = ['all', ...new Set(logs.map(l => l.action))];

    // Lógica de filtragem tripla (Busca + Ação + Data)
    const filteredLogs = (logs || []).filter(log => {
        const matchesSearch = (log.details || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                             (log.admin_email || '').toLowerCase().includes(searchTerm.toLowerCase());
        const matchesAction = filterAction === 'all' || log.action === filterAction;
        
        // Formata a data do log para YYYY-MM-DD para comparar com o input type="date"
        const logDateFormatted = log.created_at?.split('T')[0]; 
        const matchesDate = !filterDate || logDateFormatted === filterDate;

        return matchesSearch && matchesAction && matchesDate;
    });

    return (
        <div className="animate-fade-in space-y-6 max-w-6xl mx-auto">
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
                <div>
                    <h2 className="text-2xl font-black text-white flex items-center gap-3 uppercase tracking-tighter">
                        <FileText className="text-blue-500" size={28}/> Trilhas de Auditoria
                    </h2>
                    <p className="text-slate-500 text-sm">Rastreabilidade total das ações de administradores.</p>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
                    {/* Filtro por Texto */}
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-2.5 text-slate-600" size={16}/>
                        <input 
                            placeholder="Pesquisar..." 
                            value={searchTerm} 
                            onChange={e => setSearchTerm(e.target.value)}
                            className="bg-slate-900 border border-slate-800 text-white pl-9 pr-4 py-2 rounded-xl text-xs outline-none focus:border-blue-500 w-full transition-all"
                        />
                    </div>
                    
                    {/* Filtro por Data (O 11/10 desta etapa) */}
                    <div className="relative">
                        <Calendar className="absolute left-3 top-2.5 text-slate-600 pointer-events-none" size={16}/>
                        <input 
                            type="date"
                            value={filterDate}
                            onChange={e => setFilterDate(e.target.value)}
                            className="bg-slate-900 border border-slate-800 text-slate-400 pl-9 pr-4 py-2 rounded-xl text-xs outline-none focus:border-blue-500 w-full appearance-none hover:text-white transition-colors"
                        />
                    </div>

                    {/* Filtro por Ação */}
                    <select 
                        value={filterAction} 
                        onChange={e => setFilterAction(e.target.value)}
                        className="bg-slate-900 border border-slate-800 text-slate-400 px-4 py-2 rounded-xl text-xs outline-none cursor-pointer hover:text-white transition-colors"
                    >
                        {actionTypes.map(type => (
                            <option key={type} value={type}>
                                {type === 'all' ? 'Todas as Ações' : type.replace(/_/g, ' ')}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Timeline Premium */}
            <div className="space-y-3 relative before:absolute before:left-[19px] before:top-4 before:bottom-4 before:w-0.5 before:bg-slate-800">
                {loading ? (
                    <div className="py-20 text-center"><Loader2 className="animate-spin text-blue-500 mx-auto" size={32}/></div>
                ) : filteredLogs.length === 0 ? (
                    <div className="p-10 text-center text-slate-600 bg-slate-900/20 border border-dashed border-slate-800 rounded-3xl ml-10 font-bold uppercase tracking-widest text-xs">
                        Nenhum registro encontrado para esses filtros.
                    </div>
                ) : filteredLogs.map((log) => (
                    <div key={log.id} className="relative pl-10 group">
                        <div className="absolute left-0 top-1.5 w-[40px] h-[40px] rounded-full bg-slate-950 border-2 border-slate-800 flex items-center justify-center z-10 group-hover:border-blue-500 transition-colors">
                            <Activity size={16} className={log.action?.includes('DELETE') ? 'text-red-500' : 'text-blue-500'}/>
                        </div>

                        <div className="bg-slate-900/40 border border-slate-800/50 p-5 rounded-2xl hover:bg-slate-900 transition-all hover:shadow-xl">
                            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-3">
                                <span className="px-3 py-1 bg-blue-500/10 text-blue-400 text-[9px] font-black uppercase tracking-widest rounded-full border border-blue-500/20">
                                    {log.action?.replace(/_/g, ' ')}
                                </span>
                                <span className="text-[10px] text-slate-500 font-mono flex items-center gap-1 bg-slate-950 px-2 py-1 rounded-lg">
                                    <Clock size={10}/> {log.created_at ? new Date(log.created_at).toLocaleString('pt-BR') : 'N/A'}
                                </span>
                            </div>
                            <p className="text-slate-200 text-sm font-semibold mb-3 leading-relaxed">{log.details}</p>
                            <div className="flex items-center gap-2 border-t border-white/5 pt-3">
                                <div className="w-5 h-5 rounded-full bg-blue-600/20 flex items-center justify-center">
                                    <User size={12} className="text-blue-400"/>
                                </div>
                                <span className="text-[9px] text-slate-500 font-black uppercase tracking-widest">
                                    Operador: <span className="text-slate-300 ml-1">{log.admin_email || 'Sistema'}</span>
                                </span>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

/* ==========================================================================
   MAIN COMPONENT: ADMIN AREA
   ========================================================================== */

const AdminArea = ({ onLogout }) => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({});
  const [users, setUsers] = useState([]);
  const [lastDoc, setLastDoc] = useState(null); // Guarda o ponto de parada para paginação
  const [hasMore, setHasMore] = useState(true); // Indica se ainda há dados para carregar
  const [condos, setCondos] = useState([]);
  const [logs, setLogs] = useState([]);

  const fetchData = async (silent = false) => {
      if (!silent) setLoading(true);
      try {
          // 1. Busca estatísticas (Isso continua igual para alimentar os cards)
          const allDocsSnap = await getDocs(collection(db, 'profiles'));
          const pAll = allDocsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
          
          // 2. Busca paginada de usuários (Apenas os primeiros 20)
          const firstQuery = query(
              collection(db, 'profiles'), 
              orderBy('created_at', 'desc'), 
              limit(20)
          );
          const pSnapshot = await getDocs(firstQuery);
          const pItems = pSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
          
          setUsers(pItems);
          setLastDoc(pSnapshot.docs[pSnapshot.docs.length - 1]); // Salva o último para a próxima página
          setHasMore(pSnapshot.docs.length === 20);

          // Restante das buscas (Condos e Logs)
          const cSnapshot = await getDocs(collection(db, 'condominiums'));
          setCondos(cSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));

          const lSnapshot = await getDocs(query(collection(db, 'audit_logs'), orderBy('created_at', 'desc'), limit(10)));
          setLogs(lSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));

          setStats({
              totalUsers: pAll.length || 0,
              totalProviders: pAll.filter(u => u.type === 'provider').length || 0,
              totalManagers: pAll.filter(u => u.type === 'manager').length || 0,
              totalCondos: cSnapshot.size || 0
          });

      } catch (error) { console.error("Erro Geral AdminArea:", error); } 
      finally { setLoading(false); }
  };

  // NOVA FUNÇÃO: Carregar mais usuários sem recarregar a página toda
  const fetchMoreUsers = async () => {
      if (!lastDoc || !hasMore) return;
      
      const nextQuery = query(
          collection(db, 'profiles'),
          orderBy('created_at', 'desc'),
          startAfter(lastDoc),
          limit(20)
      );

      const snapshot = await getDocs(nextQuery);
      const newItems = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      
      setUsers(prev => [...prev, ...newItems]); // Soma os novos aos que já existem
      setLastDoc(snapshot.docs[snapshot.docs.length - 1]);
      setHasMore(snapshot.docs.length === 20);
  };

  useEffect(() => { fetchData(); }, []);

  if (loading) return <div className="min-h-screen bg-[#0B1120] flex items-center justify-center"><Loader2 className="animate-spin text-blue-500" size={40}/></div>;

  const managers = users.filter(u => u.type === 'manager');
  const providers = users.filter(u => u.type === 'provider');
  const pendingProvidersCount = providers.filter(p => !p.verified).length;

  return (
    <div className="min-h-screen bg-[#0B1120] text-slate-100 flex flex-col md:flex-row font-sans selection:bg-blue-500/30">
        <Toaster position="top-right" toastOptions={{ style: { background: '#1e293b', color: '#fff', borderRadius: '1rem', border: '1px solid #334155' } }} />
        <aside className="w-full md:w-64 bg-slate-950 border-r border-slate-800 flex flex-col shadow-2xl z-50">
            {/* HEADER DO SIDEBAR COM LOGO CONDOMUS */}
            <div className="p-6 border-b border-slate-900/50 bg-slate-950/50 backdrop-blur-md">
                <div className="flex items-center gap-3 mb-2 group">
                    <div className="w-10 h-10 bg-white rounded-xl p-1.5 flex items-center justify-center shadow-lg shadow-blue-500/10 group-hover:scale-105 transition-transform duration-300">
    {/* Use 'invert' para forçar o logo a ficar branco se ele for escuro, ou remova os filtros para manter a cor original */}
    <img 
        src="/logo2.png" 
        alt="Condomus Logo" 
        className="w-full h-full object-contain" 
    />
</div>
                    <div>
                        <h1 className="font-black text-xl tracking-tighter text-white leading-none">
                            CONDOMUS <span className="text-blue-500 block text-[10px] tracking-[0.3em] font-black mt-1">PRO ADMIN</span>
                        </h1>
                    </div>
                </div>
                <div className="mt-4 flex items-center gap-2 px-3 py-1.5 bg-blue-500/5 rounded-lg border border-blue-500/10">
                    <div className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse"></div>
                    <span className="text-[10px] font-black text-blue-400 uppercase tracking-widest">Painel de Controle</span>
                </div>
            </div>

            <nav className="flex-1 p-4 space-y-1 custom-scrollbar overflow-y-auto">
                <button onClick={() => setActiveTab('dashboard')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all ${activeTab === 'dashboard' ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/20' : 'text-slate-400 hover:bg-slate-900 hover:text-white'}`}><LayoutDashboard size={18}/> Visão Geral</button>
                
                <div className="pt-6 pb-2 px-4 text-[10px] font-black text-slate-600 uppercase tracking-widest">Gestão</div>
                <button onClick={() => setActiveTab('condos')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all ${activeTab === 'condos' ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/20' : 'text-slate-400 hover:bg-slate-900 hover:text-white'}`}><Building2 size={18}/> Condomínios</button>
                <button onClick={() => setActiveTab('managers')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all ${activeTab === 'managers' ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/20' : 'text-slate-400 hover:bg-slate-900 hover:text-white'}`}><Shield size={18}/> Síndicos</button>
                <button onClick={() => setActiveTab('providers')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all ${activeTab === 'providers' ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/20' : 'text-slate-400 hover:bg-slate-900 hover:text-white'}`}>
                    <Briefcase size={18}/> Prestadores {pendingProvidersCount > 0 && <span className="ml-auto bg-red-500 text-white text-[10px] w-5 h-5 flex items-center justify-center rounded-full animate-pulse">{pendingProvidersCount}</span>}
                </button>
                <button onClick={() => setActiveTab('users')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all ${activeTab === 'users' ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/20' : 'text-slate-400 hover:bg-slate-900 hover:text-white'}`}><Users size={18}/> Usuários</button>
                
                <div className="pt-6 pb-2 px-4 text-[10px] font-black text-slate-600 uppercase tracking-widest">Ações</div>
                <button onClick={() => setActiveTab('broadcast')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all ${activeTab === 'broadcast' ? 'bg-red-600 text-white shadow-lg shadow-red-900/20' : 'text-red-400 hover:bg-red-900/20 hover:text-red-300'}`}><Radio size={18}/> Broadcast</button>
                <button onClick={() => setActiveTab('audit')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all ${activeTab === 'audit' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:bg-slate-900'}`}><FileText size={18}/> Auditoria</button>
            </nav>

            <div className="p-4 border-t border-slate-900">
                <button onClick={onLogout} className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold text-red-500 hover:bg-red-500/10 transition-all">
                    <LogOut size={18}/> Sair do Painel
                </button>
            </div>
        </aside>

        <main className="flex-1 p-6 md:p-10 overflow-y-auto h-screen custom-scrollbar bg-[#020617]">
            {activeTab === 'dashboard' && <DashboardOverview stats={stats} recentLogs={logs} pendingProvidersCount={pendingProvidersCount} />}
            {activeTab === 'condos' && <CondosManager condos={condos} fetchCondos={fetchData} users={users} />}
            
            {/* Adicionado hasMore e fetchMoreUsers nestes 3 abaixo para evitar tela branca */}
            {activeTab === 'managers' && <ManagersList managers={managers} fetchUsers={fetchData} condos={condos} hasMore={hasMore} fetchMoreUsers={fetchMoreUsers} />}
{activeTab === 'providers' && <ProvidersManager providers={providers} fetchUsers={fetchData} hasMore={hasMore} fetchMoreUsers={fetchMoreUsers} />}
{activeTab === 'users' && <AllUsersList users={users} fetchUsers={fetchData} hasMore={hasMore} fetchMoreUsers={fetchMoreUsers} />}
            
            {activeTab === 'broadcast' && <BroadcastManager />}
            {activeTab === 'audit' && <AuditLogViewer />}
        </main>
    </div>
  );
};

export default AdminArea;