// ==========================================================================
// ARQUIVO: ManagerArea.jsx
// DESCRIÇÃO: Centro de Comando do Síndico (Interface 100% Sincronizada)
// VERSÃO: 3.6 (Aparência Idêntica ao ResidentArea)
// ==========================================================================

import React, { useState, useEffect, useMemo } from 'react';
import { 
  LogOut, LayoutDashboard, Users, UserCheck, Loader2, Building2, 
  CheckCircle, ShieldCheck, Zap, Search, MapPin, Phone, MessageSquare, 
  Globe, Star, Wrench, AlertTriangle, Check, X, ChevronRight, Clock, Instagram, Mail
} from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';

// --- IMPORTAÇÕES DO FIREBASE E DADOS ---
import { auth, db } from '../services/firebase';
import { collection, doc, getDoc, getDocs, updateDoc, deleteDoc, query, where } from 'firebase/firestore';
import { Badge } from '../components/UiKit';
import { residentCategories } from '../data/mockData';

// ==========================================================================
// 1. COMPONENTE: MODAL DE PERFIL DETALHADO (LAYOUT PREMIUM UNIFICADO)
// ==========================================================================
const ProviderModal = ({ provider, onClose }) => {
  useEffect(() => {
      const handleEsc = (e) => {
          if (e.key === 'Escape') onClose();
      };
      window.addEventListener('keydown', handleEsc);
      return () => window.removeEventListener('keydown', handleEsc);
  }, [onClose]);

  if (!provider) return null;

  return (
    <div 
        className="fixed inset-0 bg-slate-950/90 backdrop-blur-md z-50 flex items-center justify-center p-4 sm:p-6 animate-in fade-in duration-300"
        onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="bg-[#020617] w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-[2.5rem] border border-slate-800 shadow-2xl relative flex flex-col animate-in zoom-in-95 duration-300 cursor-default">
        
        {/* Botão Fechar */}
        <div className="absolute top-4 right-4 z-20">
            <button onClick={onClose} className="bg-slate-950/50 hover:bg-red-500 text-white p-3 rounded-full backdrop-blur-md transition-all shadow-lg border border-white/5 hover:border-red-500">
                <X size={20}/>
            </button>
        </div>

        {/* Capa Clean */}
        <div className="h-48 w-full bg-slate-800 relative shrink-0">
            {provider?.cover_url ? (
                <img src={provider.cover_url} alt="Capa" className="w-full h-full object-cover" />
            ) : (
                <div className="absolute inset-0 bg-slate-800/30 flex items-center justify-center">
                    <Building2 size={64} className="text-slate-700/20" />
                </div>
            )}
        </div>

        {/* Conteúdo do Perfil */}
        <div className="p-8 pt-0 relative flex-1">
            {/* Avatar Overlap e Títulos */}
            <div className="flex flex-col sm:flex-row items-center sm:items-end gap-6 -mt-16 mb-6">
                <div className="w-32 h-32 shrink-0 rounded-[2rem] flex items-center justify-center border-4 border-[#020617] shadow-2xl overflow-hidden bg-slate-900 relative z-10">
                    {provider?.avatar_url ? (
                        <img src={provider.avatar_url} className="w-full h-full object-cover"/>
                    ) : (
                        <div className="w-full h-full bg-slate-800 flex items-center justify-center text-5xl font-black text-slate-700 uppercase">
                            {provider?.company_name?.charAt(0) || provider?.name?.charAt(0) || 'P'}
                        </div>
                    )}
                </div>

                <div className="flex-1 w-full text-center sm:text-left pt-2">
                    <h3 className="text-3xl font-black text-white tracking-tighter mb-2 flex items-center justify-center sm:justify-start gap-3">
                        {provider?.company_name || provider?.name || 'Profissional'}
                        {provider?.verified && <ShieldCheck size={24} className="text-blue-500"/>}
                    </h3>
                    <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                        {(provider?.categories && provider.categories.length > 0) ? (
                            provider.categories.map(catId => {
                                const catLabel = residentCategories.find(c => c.id === catId)?.label || catId;
                                return <Badge key={catId} type="info" className="text-[10px]">{catLabel}</Badge>;
                            })
                        ) : (
                            <Badge type="info" className="text-[10px]">{provider?.category || 'Serviços Gerais'}</Badge>
                        )}
                        {(provider?.plan_type === 'gold' || provider?.plan_type === 'platinum') && (
                            <Badge type="warning" className="bg-yellow-500/10 text-yellow-500 border-yellow-500/20 text-[10px]"><Star size={12} className="inline mr-1"/> Verificado</Badge>
                        )}
                        
                        <div className="flex items-center gap-1 text-yellow-400 font-black text-sm ml-2 bg-slate-900 px-3 py-1 rounded-full border border-yellow-500/20">
                            <Star size={14} fill="currentColor"/> {provider?.rating || '5.0'}
                            <span className="text-slate-500 font-medium text-[10px] ml-1">({provider?.services_count || '0'})</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Botões de Ação (Estilo Imagem 1) */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-8 w-full">
                {/* WhatsApp */}
                <button 
                    onClick={() => {
                        const nome = provider?.company_name || provider?.name || "Profissional";
                        const mensagem = `Olá, *${nome}*! 👋\n\nSou o síndico parceiro do *Condomus Pro* e me interessei pelo seu trabalho para demandas do nosso condomínio.\n\nPodemos conversar sobre uma parceria?`;
                        window.open(`https://wa.me/55${provider?.phone?.replace(/\D/g, '')}?text=${encodeURIComponent(mensagem)}`, '_blank');
                    }}
                    className="w-full flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white py-4 px-3 rounded-2xl transition-all shadow-lg shadow-emerald-900/20 overflow-hidden min-w-0"
                >
                    <Phone size={16} className="shrink-0 animate-pulse"/> 
                    <span className="truncate font-black uppercase tracking-widest text-[10px] sm:text-xs">{provider?.phone || 'Chamar WhatsApp'}</span>
                </button>

                {/* Instagram */}
                <a 
                    href={`https://instagram.com/${provider?.instagram?.replace('@','')}`} 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="w-full flex items-center justify-center gap-2 bg-pink-600 hover:bg-pink-500 text-white py-4 px-3 rounded-2xl transition-all shadow-lg shadow-pink-900/20 overflow-hidden min-w-0"
                >
                    <Instagram size={16} className="shrink-0"/> 
                    <span className="truncate font-black uppercase tracking-widest text-[10px] sm:text-xs">{provider?.instagram ? `@${provider.instagram.replace('@','')}` : 'Instagram'}</span>
                </a>

                {/* Email */}
                <a 
                    href={`mailto:${provider?.email}`} 
                    className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 text-white py-4 px-3 rounded-2xl transition-all shadow-lg shadow-blue-900/20 overflow-hidden min-w-0"
                >
                    <Mail size={16} className="shrink-0"/> 
                    <span className="truncate font-black uppercase tracking-widest text-[10px] sm:text-xs">{provider?.email || 'E-mail Profissional'}</span>
                </a>
            </div>

            {/* Sobre */}
            <div className="mb-8">
                <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-3">Sobre o Profissional</h4>
                <div className="bg-slate-900/50 p-6 rounded-[2rem] border border-slate-800">
                    <p className="text-slate-300 leading-relaxed text-sm italic font-medium">
                        "{provider?.description || 'Profissional parceiro Condomus Pro.'}"
                    </p>
                </div>
            </div>

            {/* Galeria */}
            <div>
                <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-3">Galeria de Trabalhos</h4>
                {provider?.portfolio && provider.portfolio.length > 0 ? (
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                        {provider.portfolio.map((img, idx) => (
                            <div key={idx} className="aspect-square bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden group">
                                <img src={img} alt="Trabalho" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"/>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="bg-slate-900/30 border border-dashed border-slate-800 p-8 rounded-[2rem] text-center">
                        <Wrench className="mx-auto text-slate-700 mb-2" size={32}/>
                        <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest">Nenhuma foto adicionada</p>
                    </div>
                )}
            </div>
        </div>
      </div>
    </div>
  );
};
// ==========================================================================
// 2. COMPONENTE: GESTÃO DE FORNECEDORES B2B (COM SISTEMA DE INDICAÇÃO)
// ==========================================================================
const B2BProvidersManager = ({ providers, onSelect, condoName }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [activeCategory, setActiveCategory] = useState('all');

    const b2bCategories = useMemo(() => {
        const predialIds = ['eletrica', 'hidraulica', 'pedreiro', 'pintura', 'climatizacao', 'marcenaria', 'serralheria', 'vidracaria', 'gesso', 'limpeza', 'piscineiro', 'redes'];
        const filteredBase = (residentCategories || []).filter(cat => predialIds.includes(cat.id.toLowerCase()) && cat.id !== 'all');
        return [{ id: 'all', label: 'Todos', icon: '🏢' }, ...filteredBase];
    }, []);

    const filtered = useMemo(() => {
        return providers.filter(p => {
            const matchesSearch = (p.company_name || p.name || '').toLowerCase().includes(searchTerm.toLowerCase());
            const pCategory = p.category?.toLowerCase();
            const pCategories = Array.isArray(p.categories) ? p.categories.map(c => c.toLowerCase()) : [];
            const matchesCategory = activeCategory === 'all' || pCategory === activeCategory.toLowerCase() || pCategories.includes(activeCategory.toLowerCase());
            return matchesSearch && matchesCategory;
        });
    }, [providers, searchTerm, activeCategory]);

    return (
        <div className="animate-in fade-in slide-in-from-bottom-8 duration-700 space-y-10">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
                <div>
                    <h2 className="text-4xl font-black text-white tracking-tighter uppercase italic">Rede de Fornecedores</h2>
                    <p className="text-slate-400 mt-2 font-medium tracking-wide">Gestão inteligente de manutenção e infraestrutura</p>
                </div>
                <div className="relative group w-full md:w-80">
                    <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-500" size={18}/>
                    <input type="text" placeholder="Buscar empresa..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
                           className="w-full bg-slate-900 border border-white/5 text-white pl-12 pr-4 py-3 rounded-xl focus:border-blue-500 outline-none transition-all text-sm font-medium shadow-2xl"/>
                </div>
            </div>

            <div className="flex flex-wrap gap-4">
                {b2bCategories.map((cat) => (
                    <button key={cat.id} onClick={() => setActiveCategory(cat.id)}
                            className={`px-6 py-4 rounded-[2rem] border transition-all duration-500 flex items-center gap-3 ${activeCategory === cat.id ? 'bg-blue-600 border-blue-400 shadow-xl scale-105 z-10' : 'bg-slate-900/40 border-white/5 hover:border-white/20 hover:bg-slate-800'}`}>
                        <span className="text-2xl">{cat.icon}</span>
                        <span className={`text-[10px] font-black uppercase tracking-[0.2em] ${activeCategory === cat.id ? 'text-white' : 'text-slate-400'}`}>{cat.label}</span>
                    </button>
                ))}
            </div>

            {/* Interface de Indicação B2B para o Time de Vendas */}
            {filtered.length === 0 ? (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 animate-in zoom-in-95 duration-500">
                    <div className="bg-slate-900/40 p-10 rounded-[3rem] border border-white/5 flex flex-col justify-center">
                        <div className="w-16 h-16 bg-blue-600/10 rounded-2xl flex items-center justify-center mb-6 text-blue-500">
                            <Star size={32} />
                        </div>
                        <h3 className="text-3xl font-black text-white uppercase tracking-tighter leading-none">
                            Não encontrou seu <br/> <span className="text-blue-500">prestador favorito?</span>
                        </h3>
                        <p className="text-slate-500 mt-4 text-lg font-medium italic">
                            Indique profissionais de sua confiança. Nosso time comercial entrará em contato para homologá-los na rede Condomus Pro.
                        </p>
                    </div>

                    <div className="bg-blue-600 p-10 rounded-[3rem] shadow-[0_30px_60px_-15px_rgba(37,99,235,0.4)] flex flex-col gap-4">
                        <h4 className="text-white font-black uppercase tracking-widest text-xs mb-2">Formulário de Indicação</h4>
                        <input id="ref_name" type="text" placeholder="Nome da Empresa ou Profissional" 
                               className="w-full bg-white/10 border border-white/20 rounded-2xl px-6 py-4 text-white placeholder:text-white/50 outline-none focus:bg-white/20 transition-all font-bold"/>
                        <input id="ref_phone" type="text" placeholder="WhatsApp de Contato (Ex: 11999999999)" 
                               className="w-full bg-white/10 border border-white/20 rounded-2xl px-6 py-4 text-white placeholder:text-white/50 outline-none focus:bg-white/20 transition-all font-bold"/>
                        <button 
                            onClick={() => {
                                const name = document.getElementById('ref_name').value;
                                const phone = document.getElementById('ref_phone').value;
                                if(!name || !phone) return toast.error("Preencha os dados da indicação.");
                                
                                const msg = `🚀 *NOVA INDICAÇÃO B2B*\n\n*Origem:* Síndico do Condomínio ${condoName || 'Ativo'}\n*Prestador:* ${name}\n*Contato:* ${phone}\n\n_Favor entrar em contato para oferecer o plano de parceiro._`;
                                window.open(`https://wa.me/55SEUNUMERO?text=${encodeURIComponent(msg)}`, '_blank');
                                
                                toast.success("Indicação enviada ao nosso time comercial!");
                                document.getElementById('ref_name').value = '';
                                document.getElementById('ref_phone').value = '';
                            }}
                            className="w-full bg-white text-blue-600 py-5 rounded-2xl font-black uppercase tracking-[0.2em] text-xs shadow-2xl hover:scale-[1.02] active:scale-95 transition-all mt-2"
                        >
                            Enviar Indicação Agora
                        </button>
                    </div>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {filtered.map(p => (
                        <div key={p.id} onClick={() => onSelect(p)} className="group bg-slate-900/40 rounded-[3rem] border border-white/5 p-8 hover:bg-slate-900 hover:border-blue-500/50 hover:shadow-[0_40px_80px_-20px_rgba(0,0,0,0.5)] transition-all duration-500 cursor-pointer flex flex-col relative overflow-hidden active:scale-[0.98]">
                            {p.plan_type === 'platinum' && (
                                <div className="absolute top-0 right-0 bg-gradient-to-l from-blue-600 to-indigo-600 text-white text-[10px] font-black px-6 py-2 rounded-bl-3xl uppercase tracking-widest shadow-lg">PREMIUM CHOICE</div>
                            )}
                            <div className="flex items-center gap-6 mb-8">
                                <div className="w-24 h-24 rounded-[2rem] bg-slate-800 overflow-hidden border-2 border-slate-700 group-hover:border-blue-500 transition-all shrink-0 shadow-2xl">
                                    {p.avatar_url ? <img src={p.avatar_url} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"/> : <div className="w-full h-full flex items-center justify-center text-4xl font-black text-slate-700 uppercase">{(p.company_name || p.name).charAt(0)}</div>}
                                </div>
                                <div className="flex-1 space-y-1">
                                    <div className="flex items-center gap-2">
                                        <h3 className="font-black text-white text-2xl tracking-tighter group-hover:text-blue-400 transition-colors line-clamp-1">{p.company_name || p.name}</h3>
                                        <CheckCircle size={18} className="text-blue-500 shrink-0" fill="currentColor"/>
                                    </div>
                                    <p className="text-blue-500/70 text-[10px] font-black uppercase tracking-[0.2em]">
                                        {residentCategories.find(c => c.id === p.category)?.label || p.category || 'Fornecedor'}
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-center gap-4 mb-8 bg-slate-950/50 p-4 rounded-3xl border border-white/5 w-fit">
                                <div className="flex items-center gap-2 text-yellow-400 font-black text-lg">
                                    <Star size={20} fill="currentColor"/> {p.rating || '5.0'}
                                </div>
                                <div className="w-px h-6 bg-slate-800"></div>
                                <span className="text-slate-400 text-[10px] font-black uppercase tracking-widest">{p.services_count || '10'}+ Serviços</span>
                            </div>
                            <p className="text-slate-400 text-lg leading-relaxed line-clamp-2 mb-10 font-medium italic opacity-70 group-hover:opacity-100 transition-opacity">
                                "{p.description || 'Especialista verificado focado em alta qualidade e atendimento rápido.'}"
                            </p>
                            <div className="mt-auto pt-6 border-t border-white/5 flex items-center justify-between">
                                <div className="flex flex-col text-[10px] font-black uppercase tracking-widest">
                                    <span className="text-slate-600 mb-1">Custo Médio</span>
                                    <span className="text-emerald-500">Sob Consulta</span>
                                </div>
                                <div className="flex items-center gap-3 bg-blue-600/10 text-blue-400 px-6 py-3 rounded-2xl font-black text-xs group-hover:bg-blue-600 group-hover:text-white transition-all duration-300">
                                    VER PERFIL <ChevronRight size={18}/>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

// ==========================================================================
// 3. COMPONENTE: GESTÃO DE APROVAÇÕES (COM BOTÃO EM LOTE)
// ==========================================================================
const ApprovalsManager = ({ pendingUsers, onAction, onApproveAll }) => (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <h2 className="text-4xl font-black text-white tracking-tighter uppercase italic">Portaria de Acesso</h2>
            
            {/* Botão de Aprovação em Lote (Aparece se houver mais de 2 pendentes) */}
            {pendingUsers.length > 2 && (
                <button 
                    onClick={onApproveAll}
                    className="bg-blue-600/10 hover:bg-blue-600 text-blue-500 hover:text-white px-8 py-4 rounded-2xl border border-blue-500/20 transition-all font-black text-[10px] uppercase tracking-[0.2em] flex items-center gap-3 shadow-xl active:scale-95 group"
                >
                    <CheckCircle size={18} className="group-hover:scale-110 transition-transform"/> 
                    Autorizar todos em lote
                </button>
            )}
        </div>

        {pendingUsers.length === 0 ? (
            <div className="text-center py-32 bg-slate-900/40 rounded-[3rem] border border-white/5 shadow-2xl">
                <ShieldCheck size={80} className="mx-auto mb-6 text-emerald-500/30"/>
                <h3 className="text-xl font-black text-white uppercase tracking-[0.3em] opacity-50">Sistema Seguro</h3>
                <p className="text-slate-500 mt-2 font-medium">Nenhum morador aguardando aprovação.</p>
            </div>
        ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {pendingUsers.map(user => (
                    <div key={user.id} className="bg-slate-900/60 p-8 rounded-[2.5rem] border border-white/5 flex flex-col justify-between gap-6 hover:border-blue-500/30 transition-all group">
                        <div className="flex items-center gap-5">
                            <div className="w-16 h-16 bg-slate-800 rounded-2xl flex items-center justify-center text-2xl font-black text-slate-500 uppercase group-hover:bg-slate-700 transition-colors">
                                {user.name.charAt(0)}
                            </div>
                            <div>
                                <h3 className="font-black text-white text-xl tracking-tight">{user.name}</h3>
                                <p className="text-xs text-slate-500 mb-2 font-bold">{user.email}</p>
                                <div className="flex gap-2">
                                    <span className="bg-blue-500/10 text-blue-400 px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest border border-blue-500/10">{user.block}</span>
                                    <span className="bg-slate-800 text-slate-400 px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest border border-slate-700">Apto {user.unit}</span>
                                </div>
                            </div>
                        </div>
                        <div className="flex gap-3">
                            <button onClick={() => onAction(user, false)} className="flex-1 py-4 rounded-2xl border border-red-500/20 text-red-500 font-black text-[10px] uppercase tracking-widest hover:bg-red-500 hover:text-white transition-all active:scale-95 shadow-lg">
                                Recusar
                            </button>
                            <button onClick={() => onAction(user, true)} className="flex-[2] py-4 rounded-2xl bg-blue-600 text-white font-black text-[10px] uppercase tracking-widest hover:bg-blue-500 transition-all active:scale-95 shadow-xl shadow-blue-900/20">
                                Autorizar Acesso
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        )}
    </div>
);
// ==========================================================================
// 4. COMPONENTE PRINCIPAL: MANAGER AREA
// ==========================================================================
const ManagerArea = ({ onLogout }) => {
  const [screen, setScreen] = useState('approvals');
  const [loading, setLoading] = useState(true);
  const [selectedProvider, setSelectedProvider] = useState(null);
  const [managerProfile, setManagerProfile] = useState(null);
  const [condoData, setCondoData] = useState(null);
  const [pendingUsers, setPendingUsers] = useState([]);
  const [activeUsersCount, setActiveUsersCount] = useState(0);
  const [verifiedProviders, setVerifiedProviders] = useState([]);

  const loadData = async () => {
      try {
        setLoading(true);
        const user = auth.currentUser;
        if(!user) return;
        const profileSnap = await getDoc(doc(db, 'profiles', user.uid));
        const profile = profileSnap.data();
        setManagerProfile(profile);

        if (profile?.condo_id) {
            const condoSnap = await getDoc(doc(db, 'condominiums', profile.condo_id));
            setCondoData({ id: condoSnap.id, ...condoSnap.data() });
            
            const qPending = query(collection(db, 'profiles'), where('condo_id', '==', profile.condo_id), where('verified', '==', false), where('type', '==', 'resident'));
            const pendingSnap = await getDocs(qPending);
            setPendingUsers(pendingSnap.docs.map(d => ({ id: d.id, ...d.data() })));
            
            const qUsers = query(collection(db, 'profiles'), where('condo_id', '==', profile.condo_id), where('verified', '==', true), where('type', '==', 'resident'));
            const usersSnap = await getDocs(qUsers);
            setActiveUsersCount(usersSnap.size);

            // Busca prestadores verificados
            const qProviders = query(collection(db, 'profiles'), where('type', '==', 'provider'), where('verified', '==', true));
            const provSnap = await getDocs(qProviders);
            
            // --- NOVO: RANKING MULTI-CRITÉRIO (PLANO + ESTRELAS) ---
            const sortedProviders = provSnap.docs.map(d => ({ id: d.id, ...d.data() })).sort((a, b) => {
                const power = { 'platinum': 3, 'gold': 2, 'bronze': 1, 'free': 0 };
                
                // 1º Critério: Nível do Plano
                if (power[b.plan_type] !== power[a.plan_type]) {
                    return (power[b.plan_type] || 0) - (power[a.plan_type] || 0);
                }
                
                // 2º Critério (Desempate): Nota de Avaliação
                return (parseFloat(b.rating) || 0) - (parseFloat(a.rating) || 0);
            });

            setVerifiedProviders(sortedProviders);
        }
      } catch (error) { 
          toast.error("Erro ao sincronizar dados."); 
          console.error(error);
      } finally { 
          setLoading(false); 
      }
  };

  useEffect(() => { loadData(); }, []);

  // ... dentro de ManagerArea ...

  const handleApproval = async (user, approved) => {
      const loadingToast = toast.loading(approved ? "Autorizando..." : "Removendo...");
      try {
          if (approved) {
             // Salvando com Auditoria: Quem aprovou e Quando
             await updateDoc(doc(db, 'profiles', user.id), { 
                verified: true,
                approved_by: auth.currentUser.uid,
                approved_at: new Date().toISOString()
             });
             toast.success("Morador autorizado com registro de auditoria!", { id: loadingToast });
          } else {
             await deleteDoc(doc(db, 'profiles', user.id));
             toast.success("Solicitação removida.", { id: loadingToast });
          }
          loadData();
      } catch (error) { toast.error("Erro: " + error.message, { id: loadingToast }); }
  };

  // NOVA FUNÇÃO: Aprovar todos de uma vez
  const handleApproveAll = async () => {
    const confirmAll = window.confirm(`Deseja aprovar todos os ${pendingUsers.length} moradores pendentes?`);
    if (!confirmAll) return;

    const loadingToast = toast.loading("Autorizando lote...");
    try {
        const promises = pendingUsers.map(user => 
            updateDoc(doc(db, 'profiles', user.id), { 
                verified: true,
                approved_by: auth.currentUser.uid,
                approved_at: new Date().toISOString()
            })
        );
        await Promise.all(promises);
        toast.success("Todos os moradores foram autorizados!", { id: loadingToast });
        loadData();
    } catch (error) { toast.error("Erro na aprovação em lote."); }
  };

  if(loading) return <div className="min-h-screen bg-[#020617] flex items-center justify-center"><Loader2 className="animate-spin text-blue-500" size={50}/></div>;

  return (
    <div className="min-h-screen bg-[#020617] text-slate-100 flex flex-col font-sans selection:bg-blue-500/30">
      <Toaster position="top-center" />
      
      {selectedProvider && <ProviderModal provider={selectedProvider} onClose={() => setSelectedProvider(null)} />}

      <header className="h-24 bg-slate-950/80 backdrop-blur-2xl border-b border-white/5 flex items-center justify-between px-6 md:px-10 sticky top-0 z-40">
        <div className="flex items-center gap-5">
            <div className="w-12 h-12 bg-white rounded-2xl p-2 flex items-center justify-center shadow-[0_0_20px_rgba(255,255,255,0.1)]">
                <img src="/logo2.png" alt="Logo" className="w-full h-full object-contain" />
            </div>
            <div className="hidden sm:block">
                <h1 className="text-xl font-black tracking-tighter text-white leading-none">CONDOMUS<span className="text-blue-500 ml-1">PRO</span></h1>
                <p className="text-[9px] font-black text-blue-500 uppercase tracking-widest mt-1">Nível Administrativo</p>
            </div>
        </div>

        <nav className="hidden md:flex bg-slate-900/50 p-1.5 rounded-2xl border border-white/5 shadow-inner">
            <button onClick={() => setScreen('approvals')} className={`flex items-center gap-2 px-6 py-2.5 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all ${screen === 'approvals' ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}>
                <UserCheck size={16}/> Portaria {pendingUsers.length > 0 && <span className="bg-red-500 text-white px-1.5 py-0.5 rounded-md ml-1">{pendingUsers.length}</span>}
            </button>
            <button onClick={() => setScreen('providers')} className={`flex items-center gap-2 px-6 py-2.5 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all ${screen === 'providers' ? 'bg-yellow-600 text-white shadow-lg' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}>
                <Wrench size={16}/> Fornecedores
            </button>
        </nav>

        <div className="flex items-center gap-6">
            <div className="text-right hidden lg:block">
                <p className="text-white font-black text-xs uppercase tracking-widest">{condoData?.name || 'Gestão Ativa'}</p>
                <p className="text-slate-500 text-[10px] font-black tracking-widest mt-1 uppercase italic">{activeUsersCount} Moradores</p>
            </div>
            <button onClick={onLogout} className="bg-white/5 hover:bg-red-500/10 text-slate-400 hover:text-red-400 p-3.5 rounded-2xl transition-all border border-white/5 active:scale-90">
                <LogOut size={20}/>
            </button>
        </div>
      </header>

      <main className="flex-1 p-6 md:p-12 max-w-[1400px] mx-auto w-full">
        {!managerProfile?.condo_id ? ( 
            <div className="py-32 text-center animate-in fade-in zoom-in-95 duration-500">
                <AlertTriangle size={80} className="mx-auto mb-6 text-red-500/50"/>
                <h2 className="text-3xl font-black text-white uppercase tracking-tighter">Vínculo Ausente</h2>
                <p className="text-slate-400 mt-4 max-w-md mx-auto text-lg italic">"A organização é a base de toda grande estrutura."</p>
            </div>
        ) : (
            <>
                {/* Passamos 'onApproveAll' para permitir a liberação em lote 
                */}
                {screen === 'approvals' && (
                    <ApprovalsManager 
                        pendingUsers={pendingUsers} 
                        onAction={handleApproval} 
                        onApproveAll={handleApproveAll} 
                    />
                )}

                {/* Passamos 'condoName' para que o formulário de indicação 
                   identifique a origem do lead para o seu time de vendas 
                */}
                {screen === 'providers' && (
                    <B2BProvidersManager 
                        providers={verifiedProviders} 
                        onSelect={setSelectedProvider} 
                        condoName={condoData?.name}
                    />
                )}
            </>
        )}
      </main>

      <footer className="py-8 border-t border-white/5 text-center text-slate-700">
        <p className="text-[10px] font-black uppercase tracking-[0.5em]">© 2026 CONDOMUS PRO • Painel Síndico</p>
      </footer>
    </div>
  );
};

export default ManagerArea;