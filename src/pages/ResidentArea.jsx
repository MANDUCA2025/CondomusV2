// ==========================================================================
// ARQUIVO: ResidentArea.jsx
// DESCRIÇÃO: Tela principal do morador (Marketplace de Serviços)
// VERSÃO: 2.1 (Premium UI/UX 12/10 - Polimento Final)
// ==========================================================================

// --- 1. IMPORTAÇÕES ---
import React, { useState, useEffect, useMemo } from 'react';
import { 
  LogOut, Wrench, Search, Star, Phone, Loader2, X, ChevronRight, 
  MessageSquare, CheckCircle, MapPin, Globe, Instagram, Zap, ShieldCheck, Award, Heart, Clock, Mail
} from 'lucide-react';
import { Card, Badge, ButtonPrimary } from '../components/UiKit';
import { residentCategories } from '../data/mockData';
import toast, { Toaster } from 'react-hot-toast'; // NOVO: Sistema de Toasts Premium

// Importações do Firebase
import { auth, db } from '../services/firebase';
import { doc, getDoc, collection, query, where, getDocs, addDoc, serverTimestamp, updateDoc, arrayUnion, arrayRemove } from 'firebase/firestore';


// ==========================================================================
// 2. COMPONENTE: FORMULÁRIO DE AVALIAÇÃO (COM SNAPSHOT)
// ==========================================================================
const ReviewForm = ({ provider, onClose }) => { // Alterado para receber o provider inteiro
    const [rating, setRating] = useState(0);
    const [hover, setHover] = useState(0);
    const [comment, setComment] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async () => {
        if (rating === 0) return toast.error("Selecione uma nota de 1 a 5 estrelas.");
        if (!comment.trim()) return toast.error("Deixe um breve comentário sobre o serviço.");
        
        setIsSubmitting(true);
        try {
            // Salva a avaliação COM o Snapshot do prestador
            await addDoc(collection(db, 'reviews'), {
                provider_id: provider.id,
                provider_name: provider.company_name || provider.name || 'Profissional',
                provider_avatar: provider.avatar_url || '',
                resident_id: auth?.currentUser?.uid || 'anonimo',
                rating: rating,
                comment: comment,
                created_at: serverTimestamp(),
            });

            toast.success("Sua avaliação foi publicada! Muito obrigado.");
            onClose();
        } catch (error) {
            toast.error("Erro ao enviar avaliação: " + error.message);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="bg-[#151e32] p-8 rounded-[2rem] border border-slate-700 mt-8 mb-4 animate-in fade-in zoom-in-95 duration-300 shadow-2xl relative">
            <button onClick={onClose} className="absolute top-4 right-4 text-slate-500 hover:text-white"><X size={20}/></button>
            
            <h4 className="text-white font-black text-xl mb-6">Como foi o atendimento?</h4>
            
            <div className="flex justify-center gap-2 mb-8">
                {[1, 2, 3, 4, 5].map((star) => (
                    <button 
                        key={star} 
                        type="button"
                        onClick={() => setRating(star)}
                        onMouseEnter={() => setHover(star)}
                        onMouseLeave={() => setHover(rating)}
                        className={`transition-all transform hover:scale-110 ${(hover || rating) >= star ? 'text-yellow-400 drop-shadow-[0_0_10px_rgba(250,204,21,0.5)]' : 'text-slate-700'}`}
                    >
                        <Star size={48} fill={(hover || rating) >= star ? 'currentColor' : 'none'} />
                    </button>
                ))}
            </div>

            <textarea 
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Descreva a qualidade do serviço, pontualidade, limpeza..." 
                className="w-full bg-slate-900 text-white p-6 rounded-2xl border border-slate-700 h-32 focus:border-blue-500 outline-none resize-none mb-4"
            />

            <button 
                onClick={handleSubmit} 
                disabled={isSubmitting}
                className="w-full bg-blue-600 hover:bg-blue-500 text-white font-black py-4 rounded-xl uppercase tracking-widest text-sm transition-all active:scale-95 disabled:opacity-50"
            >
                {isSubmitting ? <Loader2 className="animate-spin mx-auto" size={20}/> : 'Publicar Avaliação'}
            </button>
        </div>
    );
};


// ==========================================================================
// 3. COMPONENTE: MODAL DE PERFIL DETALHADO (LAYOUT PREMIUM UNIFICADO)
// ==========================================================================
const ProviderModal = ({ provider, onClose, toggleFavorite, residentFavorites = [] }) => {
  const [isReviewing, setIsReviewing] = useState(false);
  
  useEffect(() => {
      const handleEsc = (e) => {
          if (e.key === 'Escape') onClose();
      };
      window.addEventListener('keydown', handleEsc);
      return () => window.removeEventListener('keydown', handleEsc);
  }, [onClose]);

  if (!provider) return null;

  const isFavorited = residentFavorites.includes(provider.id);

  return (
    <div 
        className="fixed inset-0 bg-slate-950/90 backdrop-blur-md z-50 flex items-center justify-center p-4 sm:p-6 animate-in fade-in duration-300"
        onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="bg-[#020617] w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-[2.5rem] border border-slate-800 shadow-2xl relative flex flex-col animate-in zoom-in-95 duration-300 cursor-default">
        
        {/* Botões Superiores (Fechar e Favoritar) */}
        <div className="absolute top-4 right-4 z-20 flex items-center gap-3">
            <button 
                onClick={() => toggleFavorite(provider.id)}
                className={`p-3 rounded-full backdrop-blur-md transition-all shadow-lg ${isFavorited ? 'bg-red-500/20 text-red-500 border border-red-500/30' : 'bg-slate-950/50 hover:bg-slate-900 text-slate-300 hover:text-red-400 border border-white/5'}`}
                title="Favoritar"
            >
                <Heart size={20} className={isFavorited ? 'fill-red-500 drop-shadow-[0_0_10px_rgba(239,68,68,0.5)]' : ''} />
            </button>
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
                        <div className="w-full h-full bg-slate-800 flex items-center justify-center text-5xl font-black text-slate-700">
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
                            <Badge type="warning" className="bg-yellow-500/10 text-yellow-500 border-yellow-500/20 text-[10px]"><Award size={12} className="inline mr-1"/> Verificado</Badge>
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
                        const mensagem = `Olá, *${nome}*! 👋\n\nEncontrei seu perfil verificado no aplicativo *Condomus Pro* e me interessei pelo seu trabalho.\n\nPodemos conversar sobre um orçamento?`;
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

            {/* Avaliação do Morador */}
            <div className="mb-8 flex flex-col items-center justify-center bg-slate-900/30 p-6 rounded-[2rem] border border-dashed border-slate-800">
                <p className="text-slate-400 text-xs font-black uppercase tracking-widest mb-3 text-center">Já contratou este serviço?</p>
                <button 
                    onClick={() => setIsReviewing(!isReviewing)} 
                    className="bg-slate-800 hover:bg-slate-700 text-white px-8 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all shadow-lg active:scale-95 flex items-center gap-2"
                >
                    <Star size={16}/> {isReviewing ? 'Cancelar Avaliação' : 'Avaliar Profissional'}
                </button>
            </div>

            {/* Formulário de Avaliação (Renderização Condicional) */}
            {isReviewing && <ReviewForm provider={provider} onClose={() => setIsReviewing(false)}/>}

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
                        <Camera className="mx-auto text-slate-700 mb-2" size={32}/>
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
// 4. COMPONENTE PRINCIPAL: RESIDENT AREA
// ==========================================================================
const ResidentArea = ({ onLogout }) => {
  const [providers, setProviders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [myProfile, setMyProfile] = useState(null);
  const [selectedProvider, setSelectedProvider] = useState(null);
  const [filter, setFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [showFavorites, setShowFavorites] = useState(false);

  const [activeTab, setActiveTab] = useState('marketplace'); 
  const [myReviewsList, setMyReviewsList] = useState([]);
  const [loadingReviews, setLoadingReviews] = useState(false);

  const loadMyReviews = async () => {
      const userId = auth?.currentUser?.uid;
      if (!userId) return;
      
      setActiveTab('reviews');
      setLoadingReviews(true);
      try {
          const q = query(collection(db, 'reviews'), where('resident_id', '==', userId));
          const snap = await getDocs(q);
          const fetched = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
          fetched.sort((a, b) => (b.created_at?.seconds || 0) - (a.created_at?.seconds || 0));
          setMyReviewsList(fetched);
      } catch (error) {
          console.error("Erro ao buscar avaliações:", error);
          toast.error("Erro ao carregar histórico.");
      } finally {
          setLoadingReviews(false);
      }
  };

  useEffect(() => {
    const fetchData = async () => {
        try {
            setLoading(true);
            const user = auth.currentUser;
            let userProfile = null;

            if (user) {
                const profileSnap = await getDoc(doc(db, 'profiles', user.uid));
                if (profileSnap.exists()) {
                    userProfile = profileSnap.data();
                    setMyProfile(userProfile);
                }
            }

            const q = query(collection(db, 'profiles'), where('type', '==', 'provider'), where('verified', '==', true));
            const snap = await getDocs(q);
            const allProviders = snap.docs.map(d => ({ id: d.id, ...d.data() }));

            const validProviders = allProviders.filter(provider => {
                return provider.type === 'provider' && provider.verified === true;
            });

          // Ranking Multi-Critério: Plano (Peso) + Nota (Desempate)
            setProviders(validProviders.sort((a, b) => {
                const power = { 'platinum': 3, 'gold': 2, 'bronze': 1, 'free': 0 };
                
                // Se os planos forem diferentes, ordena por plano
                if (power[b.plan_type] !== power[a.plan_type]) {
                    return (power[b.plan_type] || 0) - (power[a.plan_type] || 0);
                }
                
                // Se o plano for o mesmo, o desempate é pela nota (rating)
                return (parseFloat(b.rating) || 0) - (parseFloat(a.rating) || 0);
            }));

        } catch (error) { 
            console.error("Erro ao buscar dados:", error); 
        } finally { 
            setLoading(false); 
        }
    };
    fetchData();
  }, []);

  const toggleFavorite = async (providerId) => {
      const userId = auth?.currentUser?.uid;
      if (!userId) return toast.error("Você precisa estar logado para favoritar.");

      const currentFavorites = myProfile?.favorites || [];
      const isFav = currentFavorites.includes(providerId);

      const newFavorites = isFav 
          ? currentFavorites.filter(id => id !== providerId) 
          : [...currentFavorites, providerId];
          
      setMyProfile(prev => ({ ...prev, favorites: newFavorites }));

      try {
          const userRef = doc(db, 'profiles', userId);
          await updateDoc(userRef, {
              favorites: isFav ? arrayRemove(providerId) : arrayUnion(providerId)
          });
          // Notificação elegante
          if(isFav) toast("Removido da agenda.", { icon: '🧹', style: { borderRadius: '10px', background: '#1e293b', color: '#fff' }});
          else toast.success("Salvo na sua agenda!", { style: { borderRadius: '10px', background: '#1e293b', color: '#fff' }});
          
      } catch (error) {
          toast.error("Erro ao salvar favorito. Verifique sua conexão.");
          setMyProfile(prev => ({ ...prev, favorites: currentFavorites }));
      }
  };

  const filtered = useMemo(() => {
    return providers.filter(p => {
        const matchesCategory = filter === 'all' || 
                               (p.categories && p.categories.includes(filter)) || 
                               p.category === filter;
                               
        const matchesSearch = (p.company_name || p.name || '').toLowerCase().includes(searchTerm.toLowerCase());
        const isFavorited = myProfile?.favorites?.includes(p.id);
        const matchesFavorites = showFavorites ? isFavorited : true;
        
        return matchesCategory && matchesSearch && matchesFavorites;
    });
  }, [providers, filter, searchTerm, showFavorites, myProfile?.favorites]);

  if (loading) {
      return (
          <div className="min-h-screen bg-[#020617] flex items-center justify-center">
              <Loader2 className="animate-spin text-blue-500" size={50}/>
          </div>
      );
  }

  return (
    <div className="min-h-screen bg-[#020617] text-slate-100 flex flex-col font-sans selection:bg-blue-500/30">
      
      {/* NOVO: Provedor de Toasts Globais */}
      <Toaster position="top-center" reverseOrder={false} />

      {selectedProvider && (
        <ProviderModal 
            provider={selectedProvider} 
            onClose={() => setSelectedProvider(null)} 
            toggleFavorite={toggleFavorite}
            residentFavorites={myProfile?.favorites || []} 
        />
      )}
      
      <header className="h-24 bg-slate-950/80 backdrop-blur-2xl border-b border-white/5 flex items-center justify-between px-10 sticky top-0 z-40">
        
        <div className="flex items-center gap-5">
            <div className="w-12 h-12 bg-white rounded-2xl p-2 flex items-center justify-center shadow-[0_0_20px_rgba(255,255,255,0.1)]">
                <img src="/logo2.png" alt="Condomus Pro Logo" className="w-full h-full object-contain" />
            </div>
            <h1 className="text-2xl font-black tracking-tighter text-white">CONDOMUS<span className="text-blue-500 ml-1">PRO</span></h1>
        </div>

        <div className="flex items-center gap-4 sm:gap-6">
            
            <button 
                onClick={() => { 
                    setActiveTab('marketplace'); 
                    setShowFavorites(!showFavorites);
                    if (showFavorites) {
                        setSearchTerm('');
                        setFilter('all');
                    }
                }}
                className={`flex items-center gap-2 px-5 py-3 rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all border ${
                    (showFavorites && activeTab === 'marketplace')
                    ? 'bg-white/10 border-white/20 text-white shadow-[0_0_20px_rgba(255,255,255,0.1)]'
                    : 'bg-white/5 border-white/10 text-slate-400 hover:text-white hover:bg-white/10'
                }`}
            >
                <Heart size={16} className={(showFavorites && activeTab === 'marketplace') ? 'fill-red-500 text-red-500' : ''}/>
                <span className="hidden lg:block">
                    {(showFavorites && activeTab === 'marketplace') ? 'Ver Todos' : 'Meus Favoritos'}
                </span>
            </button>

            <button 
                onClick={() => activeTab === 'reviews' ? setActiveTab('marketplace') : loadMyReviews()}
                className={`flex items-center gap-2 px-5 py-3 rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all border ${
                    activeTab === 'reviews'
                    ? 'bg-yellow-500/10 border-yellow-500/30 text-yellow-500 shadow-[0_0_20px_rgba(234,179,8,0.2)]' 
                    : 'bg-white/5 border-white/10 text-slate-400 hover:text-white hover:bg-white/10'
                }`}
            >
                <Star size={16} className={activeTab === 'reviews' ? 'fill-yellow-500' : ''}/>
                <span className="hidden lg:block">Minhas Avaliações</span>
            </button>

            <div className="text-right hidden sm:block pl-6 border-l border-white/10 ml-2">
                <p className="text-white font-black text-xs uppercase tracking-widest">{myProfile?.name?.split(' ')[0]}</p>
                <p className="text-blue-500 text-[10px] font-black tracking-[0.2em]">MEMBRO EXCLUSIVO</p>
            </div>
            
            <button aria-label="Sair da conta" onClick={onLogout} className="bg-red-500/10 hover:bg-red-500/20 text-red-500 p-3.5 rounded-2xl transition-all border border-red-500/20 active:scale-90">
                <LogOut size={20}/>
            </button>
        </div>
      </header>
      
      <main className="flex-1 p-6 md:p-16 max-w-[1600px] mx-auto w-full">
            
            {activeTab === 'marketplace' && (
                <div className="animate-in fade-in duration-500">
                    
                    <div className="mb-20 relative animate-in fade-in slide-in-from-bottom-8 duration-700">
                        <div className="max-w-4xl space-y-6">
                            <div className="inline-flex items-center gap-2 px-4 py-2 bg-blue-500/10 rounded-full border border-blue-500/20">
                                <Zap size={14} className="text-blue-400 fill-blue-400"/>
                                <span className="text-[10px] font-black text-blue-400 uppercase tracking-widest">
                                    {showFavorites ? 'Sua Lista Salva' : 'Soluções para o seu lar'}
                                </span>
                            </div>
                            
                            {/* NOVO: Título Responsivo para Celular (Ajustado text-5xl sm:text-6xl) */}
                            <h2 className="text-5xl sm:text-6xl md:text-8xl font-black text-white tracking-tighter leading-[0.9]">
                                {showFavorites ? (
                                    <>Sua agenda de <br/> <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-500 to-pink-500">confiança.</span></>
                                ) : (
                                    <>Tudo o que você <br/> <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-500 to-indigo-400">precisa está aqui.</span></>
                                )}
                            </h2>
                            
                            <p className="text-slate-500 text-xl md:text-2xl max-w-2xl font-medium leading-relaxed">
                                {showFavorites 
                                    ? 'Acesso rápido aos profissionais que você favoritou e aprovou. Sua equipe pessoal pronta para atender.'
                                    : 'Conectamos você aos melhores prestadores de serviço, verificados e avaliados pelos seus vizinhos.'}
                            </p>
                        </div>
                    </div>

                    <div className="mb-20 space-y-12 animate-in fade-in duration-700 delay-150">
                        <div className="relative group max-w-5xl">
                            <div className="absolute inset-0 bg-blue-500/20 blur-[50px] opacity-0 group-focus-within:opacity-100 transition-all duration-500"></div>
                            <Search className="absolute left-8 top-1/2 -translate-y-1/2 text-slate-600 group-focus-within:text-blue-500 transition-colors" size={28}/>
                            <input 
                                type="text" 
                                placeholder="O que você precisa hoje? (Ex: Pintor, Diarista, Eletricista...)" 
                                value={searchTerm} 
                                onChange={e => setSearchTerm(e.target.value)} 
                                className="w-full bg-slate-900/50 backdrop-blur-md border-2 border-slate-800 text-white pl-20 pr-8 py-8 rounded-[2.5rem] focus:border-blue-600 outline-none shadow-2xl transition-all text-xl font-medium placeholder:text-slate-700 relative z-10"
                            />
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-5 mb-20">
                            
                            <button 
                                onClick={() => setFilter('all')} 
                                className={`w-full relative flex items-center gap-4 p-4 rounded-[2rem] border transition-all duration-500 overflow-hidden ${
                                    filter === 'all' 
                                    ? 'bg-blue-600/90 border-blue-400 shadow-[0_20px_50px_rgba(37,99,235,0.3)] scale-[1.05] z-10' 
                                    : 'bg-white/5 backdrop-blur-md border-white/10 hover:border-blue-500/50 hover:bg-white/10'
                                }`}
                            >
                                <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent opacity-50"></div>
                                <div className={`w-12 h-12 rounded-[1.25rem] flex items-center justify-center text-2xl shadow-2xl transition-all duration-500 relative z-10 ${
                                    filter === 'all' ? 'bg-white/20 rotate-12' : 'bg-slate-800/50 group-hover:bg-blue-500/20 group-hover:-rotate-12'
                                }`}>🏠</div>
                                <span className={`text-[11px] font-black uppercase tracking-[0.25em] relative z-10 transition-colors ${filter === 'all' ? 'text-white' : 'text-slate-400 group-hover:text-blue-400'}`}>
                                    Todos
                                </span>
                            </button>

                            {residentCategories
                                .filter(cat => cat.id !== 'all' && cat.label.toUpperCase() !== 'TODOS')
                                .map(cat => (
                                    <div key={cat.id} className="relative group"> 
                                        
                                        <div className="absolute -top-12 left-1/2 -translate-x-1/2 px-3 py-1.5 bg-blue-600 text-white text-[10px] font-black uppercase tracking-widest rounded-lg opacity-0 group-hover:opacity-100 transition-all duration-300 pointer-events-none whitespace-nowrap z-50 shadow-xl border border-blue-400">
                                            {cat.label}
                                            <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-blue-600 rotate-45"></div>
                                        </div>

                                        <button 
                                            onClick={() => setFilter(cat.id)} 
                                            className={`w-full relative flex items-center gap-4 p-4 rounded-[2rem] border transition-all duration-500 overflow-hidden ${
                                                filter === cat.id 
                                                ? 'bg-blue-600/90 border-blue-400 shadow-[0_20px_50px_rgba(37,99,235,0.3)] scale-[1.05] z-10' 
                                                : 'bg-white/5 backdrop-blur-md border-white/10 hover:border-blue-500/50 hover:bg-white/10'
                                            }`}
                                        >
                                            <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent opacity-30"></div>
                                            <div className={`w-12 h-12 rounded-[1.25rem] flex items-center justify-center text-2xl shadow-2xl transition-all duration-500 relative z-10 ${
                                                filter === cat.id ? 'bg-white/20 rotate-12' : 'bg-slate-800/50 group-hover:bg-blue-500/20 group-hover:-rotate-12'
                                            }`}>{cat.icon}</div>
                                            <span className={`text-[11px] font-black uppercase tracking-[0.25em] relative z-10 truncate max-w-[80px] transition-colors ${
                                                filter === cat.id ? 'text-white' : 'text-slate-400 group-hover:text-blue-400'
                                            }`}>{cat.label}</span>
                                            {filter === cat.id && <div className="absolute -inset-1 bg-blue-400/20 blur-xl animate-pulse"></div>}
                                        </button>
                                    </div>
                            ))}
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-10 animate-in fade-in duration-700 delay-300">
                        
                        {filtered.length === 0 ? (
                            <div className="col-span-full py-32 text-center animate-in zoom-in duration-500">
                                <div className="text-8xl mb-6">{showFavorites ? '💔' : '🔍'}</div>
                                <h3 className="text-2xl font-black text-slate-300 uppercase tracking-widest">
                                    {showFavorites ? 'Nenhum favorito ainda' : 'Nenhum profissional encontrado'}
                                </h3>
                                <p className="text-slate-500 mt-2 font-medium mb-8">
                                    {showFavorites 
                                        ? 'Você ainda não salvou nenhum prestador. Clique no coração no perfil de um profissional para adicioná-lo aqui.' 
                                        : 'Tente buscar por termos diferentes ou selecione outra categoria.'}
                                </p>
                                
                                <button 
                                    onClick={() => { setShowFavorites(false); setSearchTerm(''); setFilter('all'); }} 
                                    className="px-8 py-4 bg-blue-600 hover:bg-blue-500 text-white font-black rounded-2xl uppercase tracking-widest text-xs transition-all active:scale-95 shadow-[0_10px_40px_-10px_rgba(37,99,235,0.5)]"
                                >
                                    {showFavorites ? 'Explorar Profissionais' : 'Limpar Filtros'}
                                </button>
                            </div>
                        ) : (
                            filtered.map(p => (
                                <div key={p.id} onClick={() => setSelectedProvider(p)} className="group bg-slate-900/40 rounded-[3rem] border border-white/5 p-8 hover:bg-slate-900 hover:border-blue-500/50 hover:shadow-[0_40px_80px_-20px_rgba(0,0,0,0.5)] transition-all duration-500 cursor-pointer flex flex-col relative overflow-hidden active:scale-[0.98]">
                                    
                                    {p.plan_type === 'platinum' && (
                                        <div className="absolute top-0 right-0 bg-gradient-to-l from-blue-600 to-indigo-600 text-white text-[10px] font-black px-6 py-2 rounded-bl-3xl uppercase tracking-widest shadow-lg">PREMIUM CHOICE</div>
                                    )}

                                    <div className="flex items-center gap-6 mb-8">
                                        <div className="w-24 h-24 rounded-[2rem] bg-slate-800 overflow-hidden border-2 border-slate-700 group-hover:border-blue-500 transition-all shrink-0 shadow-2xl">
                                            {p.avatar_url ? <img src={p.avatar_url} alt="Avatar" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"/> : <div className="w-full h-full flex items-center justify-center text-4xl font-black text-slate-700">{p.name?.charAt(0)}</div>}
                                        </div>
                                        <div className="flex-1 space-y-1">
                                            <div className="flex items-center gap-2">
                                                <h3 className="font-black text-white text-2xl tracking-tighter group-hover:text-blue-400 transition-colors line-clamp-1">{p.company_name || p.name}</h3>
                                                <CheckCircle size={18} className="text-blue-500 shrink-0" fill="currentColor"/>
                                            </div>
                                            <p className="text-blue-500/70 text-[10px] font-black uppercase tracking-[0.2em]">{p.category}</p>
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
                                        "{p.description || 'Especialista verificado focado em alta qualidade e atendimento rápido para sua residência.'}"
                                    </p>
                                    
                                    <div className="mt-auto pt-6 border-t border-white/5 flex items-center justify-between">
                                        <div className="flex flex-col">
                                            <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest mb-1">Custo Médio</span>
                                            <span className="text-emerald-500 font-black text-sm uppercase">Sob Consulta</span>
                                        </div>
                                        <div className="flex items-center gap-3 bg-blue-600/10 text-blue-400 px-6 py-3 rounded-2xl font-black text-xs group-hover:bg-blue-600 group-hover:text-white transition-all duration-300">
                                            VER PERFIL <ChevronRight size={18}/>
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            )}

            {/* TELA 2: HISTÓRICO DE AVALIAÇÕES (AGORA COM O SNAPSHOT DE DADOS) */}
            {activeTab === 'reviews' && (
                <div className="animate-in fade-in slide-in-from-bottom-8 duration-700 max-w-4xl mx-auto">
                    
                    <div className="mb-12 text-center">
                        <div className="inline-flex items-center gap-2 px-4 py-2 bg-yellow-500/10 rounded-full border border-yellow-500/20 mb-6">
                            <Star size={14} className="text-yellow-500 fill-yellow-500"/>
                            <span className="text-[10px] font-black text-yellow-500 uppercase tracking-widest">Seu Histórico de Feedback</span>
                        </div>
                        <h2 className="text-5xl md:text-6xl font-black text-white tracking-tighter mb-4">Minhas Avaliações</h2>
                        <p className="text-slate-400 text-lg">As avaliações que você fez ajudam toda a comunidade a escolher os melhores profissionais.</p>
                    </div>

                    {loadingReviews ? (
                        <div className="py-20 flex justify-center"><Loader2 className="animate-spin text-yellow-500" size={40}/></div>
                    ) : myReviewsList.length === 0 ? (
                        <div className="py-20 text-center bg-slate-900/40 rounded-[3rem] border border-white/5">
                            <div className="text-6xl mb-4">⭐</div>
                            <h3 className="text-2xl font-black text-white">Nenhuma avaliação ainda</h3>
                            <p className="text-slate-500 mt-2">Você ainda não avaliou nenhum prestador. Contrate um serviço e deixe sua opinião!</p>
                        </div>
                    ) : (
                        <div className="space-y-6">
                            {myReviewsList.map(review => {
                                // NOVO: Uso inteligente do Snapshot (Se não tiver o provider_name, busca no fallback)
                                const reviewedProvider = providers.find(p => p.id === review.provider_id);
                                const displayName = review.provider_name || reviewedProvider?.company_name || reviewedProvider?.name || 'Profissional Removido';
                                const displayAvatar = review.provider_avatar || reviewedProvider?.avatar_url;
                                
                                return (
                                    <div key={review.id} className="bg-slate-900/60 p-8 rounded-[2rem] border border-white/5 hover:border-yellow-500/30 transition-all flex flex-col md:flex-row gap-6 items-start">
                                        <div className="w-16 h-16 rounded-2xl bg-slate-800 flex items-center justify-center shrink-0 border border-slate-700 overflow-hidden">
                                            {displayAvatar ? (
                                                <img src={displayAvatar} className="w-full h-full object-cover"/>
                                            ) : (
                                                <span className="text-2xl font-black text-slate-600">{displayName.charAt(0)}</span>
                                            )}
                                        </div>
                                        <div className="flex-1">
                                            <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-3 gap-2">
                                                <h4 className="text-xl font-black text-white tracking-tighter">{displayName}</h4>
                                                <div className="flex items-center gap-1 text-yellow-400">
                                                    {[...Array(5)].map((_, i) => (
                                                        <Star key={i} size={16} fill={i < review.rating ? 'currentColor' : 'none'} className={i < review.rating ? '' : 'text-slate-700'}/>
                                                    ))}
                                                </div>
                                            </div>
                                            <p className="text-slate-300 italic">"{review.comment}"</p>
                                            <div className="mt-4 pt-4 border-t border-white/5 text-[10px] font-black uppercase tracking-widest text-slate-500 flex items-center gap-2">
                                                <Clock size={12}/> 
                                                {review.created_at?.toDate ? review.created_at.toDate().toLocaleDateString('pt-BR') : 'Data Indisponível'}
                                            </div>
                                        </div>
                                    </div>
                                )
                            })}
                        </div>
                    )}
                </div>
            )}
      </main>

      <footer className="py-12 border-t border-white/5 text-center text-slate-600">
        <p className="text-[10px] font-black uppercase tracking-[0.5em]">© 2026 CONDOMUS PRO • O Futuro da Vida em Condomínio</p>
      </footer>
    </div>
  );
};

export default ResidentArea;