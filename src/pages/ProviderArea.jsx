// ==========================================================================
// ARQUIVO: ProviderArea.jsx
// DESCRIÇÃO: Portal do Parceiro / Painel de Negócios (Premium UI)
// VERSÃO: 3.3 (Preview Modal Integrado e Acessível na Vitrine)
// ==========================================================================

import React, { useState, useEffect, useRef } from 'react';
import { 
  LogOut, Briefcase, Star, CheckCircle, TrendingUp, Eye, Clock, 
  Building2, FileText, Phone, Instagram, Globe, MapPin, Camera, 
  Upload, MessageSquare, Wrench, X, Loader2, ShieldAlert, Crown, Rocket, MousePointerClick, CreditCard, Lock, User, Calendar, ExternalLink, Mail
} from 'lucide-react';
import { Card, Badge } from '../components/UiKit';
import { residentCategories } from '../data/mockData';

// --- IMPORTAÇÕES FIREBASE ---
import { auth, db, storage } from '../services/firebase';
import { doc, getDoc, updateDoc, setDoc } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import imageCompression from 'browser-image-compression';

// ==========================================================================
// MOCK DE DADOS PARA VENDAS E ENGAJAMENTO (COM CORES BLINDADAS PARA TAILWIND)
// ==========================================================================
const availablePlans = [
    { 
        id: 'free', name: 'Básico', price: 'Grátis', desc: 'Presença no app por 7 dias.', 
        theme: { bg: 'bg-slate-800', border: 'border-slate-700', text: 'text-slate-400', button: 'bg-slate-700 hover:bg-slate-600', icon: 'text-slate-500' },
        features: ['Visível em TODOS os condomínios da base durante período de teste', 'Sem galeria de fotos', 'Sem foto de capa', 'Sem selo de verificação'] 
    },
    { 
        id: 'bronze', name: 'Bronze', price: 'R$ 29,90', desc: 'Ideal para autônomos.', 
        theme: { bg: 'bg-amber-900/40', border: 'border-amber-700/50', text: 'text-amber-500', button: 'bg-amber-600 hover:bg-amber-500', icon: 'text-amber-500' },
        features: ['Visível em até 5 condomínios da região', 'Galeria com 2 fotos', 'Sem foto de capa', 'Suporte padrão'] 
    },
    { 
        id: 'gold', name: 'Gold', price: 'R$ 59,90', desc: 'Destaque regional.', 
        theme: { bg: 'bg-yellow-900/40', border: 'border-yellow-500/50', text: 'text-yellow-400', button: 'bg-yellow-500 hover:bg-yellow-400 text-slate-900', icon: 'text-yellow-400' },
        features: ['Visível em até 15 condomínios da região', 'Galeria com 5 fotos', 'Sem foto de capa', 'Selo Profissional Gold', 'Métricas de cliques'] 
    },
    { 
        id: 'platinum', name: 'Platinum', price: 'R$ 99,90', desc: 'Domine seu mercado.', 
        theme: { bg: 'bg-cyan-900/20', border: 'border-cyan-400', text: 'text-cyan-400', button: 'bg-cyan-500 hover:bg-cyan-400 text-slate-950', icon: 'text-cyan-400', glow: 'shadow-[0_0_40px_rgba(34,211,238,0.3)] scale-105 z-10' },
        features: ['Visível em TODOS os condomínios', 'Galeria Ilimitada', 'Foto de Capa Premium 🌟', 'Selo Premium Choice', 'Relatórios completos'] 
    }
];

// ==========================================================================
// COMPONENTE: TELA DE PLANOS (UPSELL ENGINE COM PSICOLOGIA DE CORES)
// ==========================================================================
const PlansScreen = ({ profile, fetchProfile }) => {
    const [processing, setProcessing] = useState(false);
    const currentPlan = profile?.plan_type || 'free';

    const handleUpgrade = async (planId) => {
        const userId = profile?.id || auth?.currentUser?.uid;
        if (!userId) return alert("Erro de sincronização: Seu ID de usuário ainda não carregou. Recarregue a página.");
        if(currentPlan === planId) return alert("Você já está neste plano!");
        if(!window.confirm(`Deseja simular o upgrade para o plano ${planId.toUpperCase()}?`)) return;
        
        setProcessing(true);
        try {
            await setDoc(doc(db, 'profiles', userId), { plan_type: planId, plan_status: 'active' }, { merge: true });
            alert("Sucesso! Plano atualizado para " + planId.toUpperCase());
            await fetchProfile();
        } catch (e) {
            alert("Erro ao atualizar plano: " + e.message);
        } finally {
            setProcessing(false);
        }
    };

    return (
        <div className="animate-in fade-in slide-in-from-bottom-8 duration-700 space-y-12">
            <div className="text-center max-w-3xl mx-auto space-y-4">
                <Badge type="info" className="px-4 py-1.5"><Crown size={14}/> Destaque seu Negócio</Badge>
                <h2 className="text-5xl font-black text-white tracking-tighter">Alcance mais clientes.</h2>
                <p className="text-slate-400 text-lg">Moradores confiam em profissionais verificados e com vitrines completas. Escolha o plano ideal para multiplicar seus orçamentos.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 pt-4">
                {availablePlans.map((plan) => {
                    const isActive = currentPlan === plan.id;
                    const isPlatinum = plan.id === 'platinum';

                    return (
                        <div key={plan.id} className={`relative flex flex-col p-8 rounded-[2.5rem] border transition-all duration-300 ${
                            isActive || isPlatinum ? `${plan.theme.bg} ${plan.theme.border} ${plan.theme.glow || ''}` : `bg-slate-900/40 border-slate-800 hover:${plan.theme.border} hover:bg-slate-900`
                        }`}>
                            
                            {/* Selo de Plano Atual */}
                            {isActive && (
                                <div className={`absolute -top-4 left-1/2 -translate-x-1/2 ${plan.theme.button} text-white text-[10px] font-black px-4 py-1.5 rounded-full uppercase tracking-widest shadow-lg border border-white/20`}>
                                    Seu Plano Atual
                                </div>
                            )}

                            {/* Destaque para o Platinum */}
                            {!isActive && isPlatinum && (
                                <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-[10px] font-black px-4 py-1.5 rounded-full uppercase tracking-widest shadow-lg border border-blue-400/50 animate-pulse">
                                    Mais Escolhido
                                </div>
                            )}
                            
                            <h3 className={`text-3xl font-black tracking-tighter mb-2 ${plan.theme.text}`}>{plan.name}</h3>
                            <p className="text-slate-400 text-sm h-10 font-medium">{plan.desc}</p>
                            
                            <div className="my-8">
                                <span className="text-4xl font-black text-white">{plan.price}</span>
                                {plan.price !== 'Grátis' && <span className="text-slate-500 font-bold">/mês</span>}
                            </div>

                            <ul className="space-y-4 mb-8 flex-1">
                                {plan.features.map((feat, i) => {
                                    // Pinta os itens negativos de cinza para gerar contraste (Ex: "Sem foto de capa")
                                    const isNegative = feat.toLowerCase().includes('sem ');
                                    return (
                                        <li key={i} className={`flex items-start gap-3 text-sm font-medium ${isNegative ? 'text-slate-600' : 'text-slate-300'}`}>
                                            <CheckCircle size={18} className={`shrink-0 mt-0.5 ${isNegative ? 'text-slate-700' : plan.theme.icon}`}/> 
                                            {feat}
                                        </li>
                                    );
                                })}
                            </ul>

                            <button 
                                onClick={() => handleUpgrade(plan.id)}
                                disabled={processing || isActive}
                                className={`w-full py-4 rounded-2xl font-black uppercase tracking-widest text-xs transition-all border border-white/10 ${
                                    isActive 
                                    ? 'bg-slate-800 text-slate-500 cursor-not-allowed border-slate-700' 
                                    : `${plan.theme.button} text-white shadow-lg active:scale-95`
                                }`}
                            >
                                {processing ? <Loader2 className="animate-spin mx-auto"/> : isActive ? 'Plano Ativo' : 'Escolher Plano'}
                            </button>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

// ==========================================================================
// COMPONENTE: TELA DE AVALIAÇÕES (REVIEWS SCREEN)
// ==========================================================================
const ReviewsScreen = ({ profile }) => {
    const reviews = profile?.reviews || [];
    const avgRating = profile?.rating || 0;
    const totalReviews = reviews.length;
    
    // Contagem fictícia para barras de progresso (baseado no total, se houver)
    const ratingDistribution = [
        { stars: 5, count: reviews.filter(r => r.rating === 5).length || (totalReviews > 0 ? 0 : 0) },
        { stars: 4, count: reviews.filter(r => r.rating === 4).length || 0 },
        { stars: 3, count: reviews.filter(r => r.rating === 3).length || 0 },
        { stars: 2, count: reviews.filter(r => r.rating === 2).length || 0 },
        { stars: 1, count: reviews.filter(r => r.rating === 1).length || 0 },
    ];

    return (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-5xl mx-auto space-y-8">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 bg-slate-900/50 p-8 rounded-[2rem] border border-white/5 shadow-2xl">
                <div>
                    <h2 className="text-3xl font-black text-white tracking-tighter flex items-center gap-3"><Star className="text-yellow-500" size={32} fill="currentColor"/> Reputação e Avaliações</h2>
                    <p className="text-slate-400 font-medium mt-2">O que os moradores estão dizendo sobre os seus serviços.</p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Resumo de Notas */}
                <Card className="bg-slate-900/40 border-white/5 rounded-[2.5rem] p-8 h-fit sticky top-32">
                    <div className="text-center mb-8">
                        <h3 className="text-7xl font-black text-white tracking-tighter">{avgRating > 0 ? avgRating.toFixed(1) : '0.0'}</h3>
                        <div className="flex justify-center text-yellow-500 my-3">
                            {[1,2,3,4,5].map(star => (
                                <Star key={star} size={24} fill={star <= avgRating ? "currentColor" : "none"} className={star <= avgRating ? "text-yellow-500" : "text-slate-700"} />
                            ))}
                        </div>
                        <p className="text-slate-500 font-black text-[10px] uppercase tracking-widest">{totalReviews} Avaliações no total</p>
                    </div>

                    <div className="space-y-3">
                        {ratingDistribution.map((item) => {
                            const percentage = totalReviews > 0 ? (item.count / totalReviews) * 100 : 0;
                            return (
                                <div key={item.stars} className="flex items-center gap-3 text-sm">
                                    <span className="text-slate-400 font-bold w-4">{item.stars}</span>
                                    <Star size={12} className="text-yellow-500" fill="currentColor"/>
                                    <div className="flex-1 h-2 bg-slate-950 rounded-full overflow-hidden">
                                        <div className="h-full bg-yellow-500 rounded-full" style={{ width: `${percentage}%` }}></div>
                                    </div>
                                    <span className="text-slate-500 font-bold text-xs w-6 text-right">{item.count}</span>
                                </div>
                            );
                        })}
                    </div>
                </Card>

                {/* Lista de Avaliações */}
                <div className="lg:col-span-2 space-y-4">
                    {reviews.length > 0 ? (
                        reviews.map((review, idx) => (
                            <Card key={idx} className="bg-slate-900/40 border-white/5 rounded-[2rem] p-6 hover:bg-slate-900 transition-colors">
                                <div className="flex justify-between items-start mb-4">
                                    <div className="flex items-center gap-4">
                                        <div className="w-12 h-12 bg-slate-800 rounded-full flex items-center justify-center text-slate-400 font-black text-lg">
                                            {review.authorName?.charAt(0) || <User size={20}/>}
                                        </div>
                                        <div>
                                            <h4 className="text-white font-bold">{review.authorName || 'Morador Anônimo'}</h4>
                                            <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest flex items-center gap-1 mt-1">
                                                <Calendar size={10}/> {review.date || 'Data não informada'}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex text-yellow-500">
                                        {[1,2,3,4,5].map(star => (
                                            <Star key={star} size={14} fill={star <= review.rating ? "currentColor" : "none"} className={star <= review.rating ? "text-yellow-500" : "text-slate-700"} />
                                        ))}
                                    </div>
                                </div>
                                <p className="text-slate-300 leading-relaxed text-sm bg-slate-950/50 p-4 rounded-xl border border-slate-800">
                                    "{review.comment || 'Nenhum comentário deixado pelo morador.'}"
                                </p>
                            </Card>
                        ))
                    ) : (
                        <div className="bg-slate-900/40 border-white/5 rounded-[2rem] p-12 text-center flex flex-col items-center justify-center h-full border-dashed border-2">
                            <MessageSquare size={48} className="text-slate-700 mb-4"/>
                            <h3 className="text-2xl font-black text-white mb-2">Nenhuma Avaliação Ainda</h3>
                            <p className="text-slate-400 font-medium">Continue prestando um ótimo serviço. Em breve, os moradores deixarão avaliações sobre o seu trabalho aqui.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

// ==========================================================================
// COMPONENTE: MODAL DE PREVIEW (VISÃO DO MORADOR)
// ==========================================================================
const PreviewModal = ({ profile, onClose }) => {
    return (
        <div className="fixed inset-0 bg-slate-950/90 backdrop-blur-md z-50 flex items-center justify-center p-4 sm:p-6 animate-in fade-in duration-300">
            <div className="bg-[#020617] w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-[2.5rem] border border-slate-800 shadow-2xl relative flex flex-col animate-in zoom-in-95 duration-300">
                
                {/* Botão Fechar Modal */}
                <button onClick={onClose} className="absolute top-4 right-4 z-20 bg-slate-950/50 hover:bg-red-500 text-white p-3 rounded-full backdrop-blur-md transition-all">
                    <X size={20}/>
                </button>

                {/* Capa */}
                <div className="h-48 w-full bg-slate-800 relative shrink-0">
                    {profile?.cover_url ? (
                        <img src={profile.cover_url} alt="Capa" className="w-full h-full object-cover" />
                    ) : (
                            <div className="absolute inset-0 bg-slate-800/30 flex items-center justify-center">
                                <Building2 size={64} className="text-slate-700/20" />
                            </div>
                        )}
                </div>

                {/* Conteúdo do Perfil */}
                <div className="p-8 pt-0 relative flex-1">
                    {/* Avatar Overlap */}
                    <div className="flex flex-col sm:flex-row items-center sm:items-end gap-6 -mt-16 mb-6">
                        <div className="w-32 h-32 shrink-0 rounded-[2rem] flex items-center justify-center border-4 border-[#020617] shadow-2xl overflow-hidden bg-slate-900 relative z-10">
                            {profile?.avatar_url ? <img src={profile.avatar_url} className="w-full h-full object-cover"/> : <User className="opacity-20 text-slate-500" size={48}/>}
                        </div>

                        <div className="flex-1 w-full text-center sm:text-left pt-2">
                            <h3 className="text-3xl font-black text-white tracking-tighter mb-2">{profile?.company_name || profile?.name || 'Nome do Prestador'}</h3>
                            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                                {(profile?.categories && profile.categories.length > 0) ? (
                                    profile.categories.map(catId => {
                                        const catLabel = residentCategories.find(c => c.id === catId)?.label || catId;
                                        return <Badge key={catId} type="info" className="text-[10px]">{catLabel}</Badge>;
                                    })
                                ) : (
                                    <Badge type="info" className="text-[10px]">{profile?.category || 'Serviços Gerais'}</Badge>
                                )}
                                {(profile?.plan_type === 'gold' || profile?.plan_type === 'platinum') && (
                                    <Badge type="warning" className="bg-yellow-500/10 text-yellow-500 border-yellow-500/20 text-[10px]"><Crown size={12} className="inline mr-1"/> Verificado</Badge>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Botões de Ação - BLINDADO CONTRA VAZAMENTO */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-8 w-full">
                        {/* WhatsApp Button */}
                        <button className="w-full flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white py-4 px-3 rounded-2xl transition-all shadow-lg shadow-emerald-900/20 overflow-hidden min-w-0">
                            <Phone size={16} className="shrink-0"/> 
                            <span className="truncate font-black uppercase tracking-widest text-[10px] sm:text-xs">
                                {profile?.phone || 'WhatsApp'}
                            </span>
                        </button>

                        {/* Instagram Button */}
                        <button className="w-full flex items-center justify-center gap-2 bg-pink-600 hover:bg-pink-500 text-white py-4 px-3 rounded-2xl transition-all shadow-lg shadow-pink-900/20 overflow-hidden min-w-0">
                            <Instagram size={16} className="shrink-0"/> 
                            <span className="truncate font-black uppercase tracking-widest text-[10px] sm:text-xs">
                                {profile?.instagram ? `@${profile.instagram.replace('@','')}` : 'Instagram'}
                            </span>
                        </button>

                        {/* Email Button */}
                        <button className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 text-white py-4 px-3 rounded-2xl transition-all shadow-lg shadow-blue-900/20 overflow-hidden min-w-0">
                            <Mail size={16} className="shrink-0"/> 
                            <span className="truncate font-black uppercase tracking-widest text-[10px] sm:text-xs">
                                {profile?.email || 'E-mail Corporativo'}
                            </span>
                        </button>
                    </div>

                    {/* Sobre */}
                    <div className="mb-8">
                        <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-3">Sobre o Profissional</h4>
                        <div className="bg-slate-900/50 p-6 rounded-[2rem] border border-slate-800">
                            <p className="text-slate-300 leading-relaxed text-sm">
                                {profile?.description || 'Este profissional ainda não adicionou uma descrição ao perfil.'}
                            </p>
                        </div>
                    </div>

                    {/* Galeria */}
                    <div>
                        <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-3">Galeria de Trabalhos</h4>
                        {profile?.portfolio && profile.portfolio.length > 0 ? (
                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                                {profile.portfolio.map((img, idx) => (
                                    <div key={idx} className="aspect-square bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden">
                                        <img src={img} alt="Trabalho" className="w-full h-full object-cover"/>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="bg-slate-900/30 border border-dashed border-slate-800 p-8 rounded-[2rem] text-center">
                                <Camera className="mx-auto text-slate-700 mb-2" size={32}/>
                                <p className="text-slate-500 text-sm font-medium">Nenhuma foto adicionada à galeria.</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

// ==========================================================================
// COMPONENTE: TELA DE PERFIL (BUSINESS PAGE EDITOR COM UPLOADS BLINDADOS)
// ==========================================================================
const ProfileScreen = ({ profile, setProfile, isEditing, setIsEditing, onSave, setIsPreviewOpen }) => {
  const avatarInputRef = useRef(null);
  const coverInputRef = useRef(null);
  const portfolioInputRef = useRef(null);
  const [uploading, setUploading] = useState(false);

  // Máscara Inteligente para WhatsApp (11) 99999-9999
  const handlePhoneChange = (e) => {
      let value = e.target.value.replace(/\D/g, ''); // Remove tudo que não for número
      if (value.length > 11) value = value.slice(0, 11); // Limita a 11 dígitos
      
      if (value.length > 2) {
          value = `(${value.slice(0, 2)}) ${value.slice(2)}`;
      }
      if (value.length > 9) {
          value = `${value.slice(0, 10)}-${value.slice(10)}`;
      }
      setProfile({...profile, phone: value});
  };

  // Variáveis blindadas contra "undefined"
  const currentPlan = profile?.plan_type || 'free';
  const currentPhotosCount = (profile?.portfolio || []).length;
  const isFree = currentPlan === 'free';
  
  const MAX_PHOTOS = { free: 0, bronze: 2, gold: 5, platinum: Infinity };
  const photoLimit = MAX_PHOTOS[currentPlan] || 0;

  // Upload robusto com COMPRESSÃO NÍVEL WHATSAPP
  const handleFileUpload = async (e, type) => {
      const originalFile = e.target.files[0];
      e.target.value = ''; 
      if (!originalFile) return;

      const userId = profile?.id || auth?.currentUser?.uid;
      if (!userId) return alert("Erro: ID não encontrado.");

      if (type === 'portfolio' && currentPhotosCount >= photoLimit) {
          return alert(`O plano ${currentPlan.toUpperCase()} permite no máximo ${photoLimit} fotos. Faça um upgrade!`);
      }
      if (type === 'cover' && currentPlan !== 'platinum') {
          return alert("A foto de capa é um recurso visual exclusivo do plano PLATINUM!");
      }

      setUploading(true);
      try {
          // A MÁGICA DA COMPRESSÃO ACONTECE AQUI
          const options = {
              maxSizeMB: 0.3, // Comprime para no máximo 300kb (Garante carregamento rápido)
              maxWidthOrHeight: 1280, // Mantém resolução HD
              useWebWorker: true,
              initialQuality: 0.8 // 80% de qualidade, imperceptível a olho nu
          };
          
          const compressedFile = await imageCompression(originalFile, options);
          console.log(`Comprimiu de ${(originalFile.size/1024/1024).toFixed(2)}MB para ${(compressedFile.size/1024/1024).toFixed(2)}MB`);

          // Salva no Storage
          const fileRef = ref(storage, `providers/${userId}/${type}/${Date.now()}_${compressedFile.name}`);
          await uploadBytes(fileRef, compressedFile);
          const url = await getDownloadURL(fileRef);
          const profileRef = doc(db, 'profiles', userId);

          if (type === 'avatar') {
              await setDoc(profileRef, { avatar_url: url }, { merge: true });
              setProfile({ ...profile, avatar_url: url });
          } else if (type === 'cover') {
              await setDoc(profileRef, { cover_url: url }, { merge: true });
              setProfile({ ...profile, cover_url: url });
          } else {
              const newPortfolio = [...(profile.portfolio || []), url];
              await setDoc(profileRef, { portfolio: newPortfolio }, { merge: true });
              setProfile({ ...profile, portfolio: newPortfolio });
          }
      } catch (error) { 
          alert("Erro ao enviar imagem: " + error.message); 
      } finally { 
          setUploading(false); 
      }
  };

  const hasAvatar = !!profile?.avatar_url;
  const hasDesc = !!profile?.description;
  const hasPortfolio = currentPhotosCount > 0;
  const profileStrength = 30 + (hasAvatar ? 30 : 0) + (hasDesc ? 20 : 0) + (hasPortfolio ? 20 : 0);

  return (
      <div className="animate-in fade-in duration-500 space-y-8">
        <input type="file" ref={avatarInputRef} onChange={(e) => handleFileUpload(e, 'avatar')} className="hidden" accept="image/*" />
        <input type="file" ref={portfolioInputRef} onChange={(e) => handleFileUpload(e, 'portfolio')} className="hidden" accept="image/*" />
        
        {uploading && (
            <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex items-center justify-center flex-col">
                <Loader2 className="animate-spin text-blue-500 mb-4" size={50}/>
                <p className="text-white font-black tracking-widest uppercase text-sm">Processando Imagem...</p>
            </div>
        )}

        {/* Header do Editor */}
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-6 bg-slate-900/50 p-6 rounded-[2rem] border border-white/5 shadow-2xl">
            <div>
                <h2 className="text-3xl font-black text-white tracking-tighter">Identidade Visual</h2>
                <p className="text-slate-400 font-medium mt-1">Sua vitrine para milhares de moradores.</p>
            </div>
            <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-6">
                <div className="hidden md:block text-right">
                    <p className="text-[10px] font-black text-emerald-400 uppercase tracking-widest mb-1">Força do Perfil: {profileStrength}%</p>
                    <div className="w-40 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                        <div className="h-full bg-emerald-500 shadow-[0_0_10px_#10b981]" style={{width: `${profileStrength}%`}}></div>
                    </div>
                </div>
                
                {/* BOTÃO NOVO DE PREVIEW DIRETO NA TELA DE VITRINE */}
                <div className="flex w-full sm:w-auto gap-4">
                    <button 
                        onClick={() => setIsPreviewOpen(true)}
                        className="flex-1 sm:flex-none px-6 py-4 rounded-2xl font-black uppercase tracking-widest text-xs transition-all flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-700 text-white shadow-xl border border-white/5 active:scale-95"
                    >
                        <ExternalLink size={18}/> Ver Perfil
                    </button>

                    <button 
                        onClick={() => { if(isEditing) onSave(); setIsEditing(!isEditing); }} 
                        className={`flex-1 sm:flex-none px-8 py-4 rounded-2xl font-black uppercase tracking-widest text-xs transition-all flex items-center justify-center gap-3 shadow-2xl active:scale-95 ${isEditing ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-900/50' : 'bg-blue-600 hover:bg-blue-500 text-white shadow-blue-900/50'}`}
                    >
                        {isEditing ? <><CheckCircle size={18}/> Salvar</> : <><Wrench size={18}/> Editar</>}
                    </button>
                </div>
            </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Informações Principais com Capa (Cover) */}
            <div className="lg:col-span-2 space-y-8">
                
                {/* Input Invisível da Capa */}
                <input type="file" ref={coverInputRef} onChange={(e) => handleFileUpload(e, 'cover')} className="hidden" accept="image/*" />

                <Card className="p-0 rounded-[2.5rem] bg-slate-900/40 border-white/5 overflow-hidden flex flex-col">
                    
                    {/* ÁREA DA CAPA (COVER) */}
                    <div className="relative h-48 w-full bg-slate-800 shrink-0">
                        {/* Imagem ou Gradiente Padrão */}
                        {profile?.cover_url ? (
                            <img src={profile.cover_url} alt="Capa" className="w-full h-full object-cover" />
                        ) : (
                            <div className="absolute inset-0 bg-slate-800/30 flex items-center justify-center">
                                <Building2 size={64} className="text-slate-700/20" />
                            </div>
                        )}

                        {/* Overlay de Edição da Capa */}
                        {isEditing && (
                            <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center opacity-0 hover:opacity-100 transition-all duration-300">
                                {currentPlan === 'platinum' ? (
                                    <button onClick={() => coverInputRef.current.click()} className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white px-6 py-3 rounded-xl font-black uppercase tracking-widest text-xs shadow-xl transition-all hover:scale-105">
                                        <Camera size={16}/> Alterar Foto de Capa
                                    </button>
                                ) : (
                                    <div className="flex flex-col items-center bg-slate-900/90 p-5 rounded-2xl border border-yellow-500/20 shadow-2xl">
                                        <Lock size={28} className="text-yellow-500 mb-2"/>
                                        <span className="text-[10px] font-black uppercase tracking-widest text-yellow-500 mb-1">Capa Exclusiva</span>
                                        <span className="text-[9px] text-slate-400 font-bold uppercase tracking-widest">Requer Plano Platinum</span>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>

                    {/* CONTEÚDO (Avatar e Infos) */}
                    <div className="p-8 pt-0 relative">
                        {/* Avatar Sobreposto (Overlap) */}
                        <div className="flex flex-col sm:flex-row items-center sm:items-end gap-6 -mt-16 mb-6">
                            <div onClick={() => isEditing && avatarInputRef.current.click()} className={`w-32 h-32 shrink-0 rounded-[2rem] flex items-center justify-center text-5xl border-4 shadow-2xl overflow-hidden bg-slate-950 relative z-10 ${isEditing ? 'cursor-pointer border-blue-500 border-dashed group' : 'border-[#0f172a]'}`}>
                                {profile?.avatar_url ? <img src={profile.avatar_url} className="w-full h-full object-cover"/> : <span className="opacity-20 text-4xl">📷</span>}
                                {isEditing && (
                                    <div className="absolute inset-0 bg-blue-600/80 backdrop-blur-sm flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-all">
                                        <Camera size={28} className="text-white mb-2"/>
                                        <span className="text-[9px] uppercase font-black tracking-widest text-white">Trocar Foto</span>
                                    </div>
                                )}
                            </div>

                            <div className="flex-1 w-full space-y-4 pt-2">
                                {isEditing ? (
                                    <div className="space-y-4">
                                        <input value={profile?.company_name || profile?.name || ''} onChange={e => setProfile({...profile, company_name: e.target.value})} placeholder="Nome de Exibição da Empresa" className="w-full bg-slate-950 text-white font-black text-2xl p-4 rounded-2xl border border-slate-700 focus:border-blue-500 outline-none transition-all placeholder:text-slate-600"/>
                                        
                                        <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800">
                                            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3 block">Áreas de Atuação (Selecione várias)</label>
                                            <div className="flex flex-wrap gap-2">
                                                {residentCategories
                                                    .filter(cat => cat.id !== 'all' && cat.label.toUpperCase() !== 'TODOS')
                                                    .map(cat => {
                                                        const isSelected = (profile?.categories || []).includes(cat.id);
                                                        return (
                                                            <button 
                                                                key={cat.id}
                                                                onClick={() => {
                                                                    const currentCats = profile?.categories || [];
                                                                    const newCats = isSelected ? currentCats.filter(id => id !== cat.id) : [...currentCats, cat.id];
                                                                    setProfile({...profile, categories: newCats});
                                                                }}
                                                                className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all border ${
                                                                    isSelected ? 'bg-blue-600 border-blue-500 text-white shadow-lg shadow-blue-900/50' : 'bg-slate-900 border-slate-700 text-slate-500 hover:border-blue-500/50 hover:text-blue-400'
                                                                }`}
                                                            >
                                                                {cat.label}
                                                            </button>
                                                        );
                                                })}
                                            </div>
                                        </div>

                                        <div className="inline-block bg-slate-950 px-4 py-2 rounded-xl border border-slate-800 text-slate-500 text-xs font-bold tracking-widest">
                                            CNPJ: {profile?.cpf_cnpj || 'Doc Pendente'}
                                        </div>
                                    </div>
                                ) : (
                                    <div>
                                        <h3 className="text-4xl font-black text-white tracking-tighter mb-4">{profile?.company_name || profile?.name || 'Sem Nome'}</h3>
                                        <div className="flex flex-wrap items-center gap-3">
                                            {(profile?.categories && profile.categories.length > 0) ? (
                                                profile.categories.map(catId => {
                                                    const catLabel = residentCategories.find(c => c.id === catId)?.label || catId;
                                                    return <Badge key={catId} type="info">{catLabel}</Badge>;
                                                })
                                            ) : (
                                                <Badge type="info">{profile?.category || 'Geral'}</Badge>
                                            )}
                                            
                                            {!isFree && <Badge type="warning" className="bg-yellow-500/10 text-yellow-500 border-yellow-500/20"><Crown size={12} className="inline mr-1"/> {currentPlan.toUpperCase()}</Badge>}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Carta de Apresentação */}
                        <div className="mt-6">
                            <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-3 block">Carta de Apresentação</label>
                            {isEditing ? (
                                <textarea value={profile?.description || ''} onChange={e => setProfile({...profile, description: e.target.value})} placeholder="Diga aos moradores por que você é o melhor profissional para o serviço..." className="w-full bg-slate-950 text-slate-300 p-6 rounded-[2rem] border border-slate-700 h-40 focus:border-blue-500 outline-none transition-all leading-relaxed resize-none"/>
                            ) : (
                                <div className="bg-slate-950/50 p-6 rounded-[2rem] border border-slate-800">
                                    <p className="text-slate-300 leading-relaxed font-medium italic">"{profile?.description || 'Sua descrição aparecerá aqui...'}"</p>
                                </div>
                            )}
                        </div>
                    </div>
                </Card>

                {/* Contatos Sociais (Unificados Edit/View) */}
                {isEditing ? (
                    // MODO EDIÇÃO: Mantém os inputs dentro dos Cards originais para facilitar a digitação
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-in fade-in duration-300">
                        <Card className="bg-slate-900/40 border-white/5 rounded-[2rem] p-6 space-y-2">
                            <label className="text-[10px] font-black text-emerald-500 uppercase tracking-widest flex items-center gap-2"><Phone size={14}/> WhatsApp Direto</label>
                            <input 
                                value={profile?.phone || ''} 
                                onChange={handlePhoneChange} 
                                className="w-full bg-slate-950 text-white p-4 rounded-xl border border-slate-800 focus:border-emerald-500 outline-none font-bold placeholder:text-slate-700" 
                                placeholder="(11) 99999-9999"
                            />
                        </Card>
                        <Card className="bg-slate-900/40 border-white/5 rounded-[2rem] p-6 space-y-2">
                            <label className="text-[10px] font-black text-pink-500 uppercase tracking-widest flex items-center gap-2"><Instagram size={14}/> Instagram</label>
                            <input 
                                value={profile?.instagram || ''} 
                                onChange={e => setProfile({...profile, instagram: e.target.value})} 
                                className="w-full bg-slate-950 text-white p-4 rounded-xl border border-slate-800 focus:border-pink-500 outline-none font-bold placeholder:text-slate-700" 
                                placeholder="@seu.perfil"
                            />
                        </Card>
                        <Card className="bg-slate-900/40 border-white/5 rounded-[2rem] p-6 space-y-2">
                            <label className="text-[10px] font-black text-blue-500 uppercase tracking-widest flex items-center gap-2"><Mail size={14}/> E-mail Profissional</label>
                            <input 
                                type="email"
                                value={profile?.email || ''} 
                                onChange={e => setProfile({...profile, email: e.target.value})} 
                                className="w-full bg-slate-950 text-white p-4 rounded-xl border border-slate-800 focus:border-blue-500 outline-none font-bold placeholder:text-slate-700" 
                                placeholder="contato@empresa.com"
                            />
                        </Card>
                    </div>
                ) : (
                    // MODO VISUALIZAÇÃO: Botões GRANDES e CLICÁVEIS (Estilo Imagem 01 Vencedora)
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 animate-in fade-in duration-500 mb-8">
                        {/* WhatsApp Button (Link Real) */}
                        <a 
                            href={`https://wa.me/55${profile?.phone?.replace(/\D/g, '')}`} 
                            target="_blank" 
                            rel="noopener noreferrer" 
                            className="flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white py-4 px-4 rounded-2xl font-black uppercase tracking-widest text-xs transition-all shadow-lg shadow-emerald-900/20 hover:scale-105 active:scale-95 overflow-hidden"
                        >
                            <Phone size={16} className="shrink-0 group-hover:animate-pulse"/> 
                            <span className="truncate">{profile?.phone || 'WhatsApp'}</span>
                        </a>

                        {/* Instagram Button (Link Real) */}
                        <a 
                            href={`https://instagram.com/${profile?.instagram?.replace('@','')}`} 
                            target="_blank" 
                            rel="noopener noreferrer" 
                            className="flex items-center justify-center gap-2 bg-pink-600 hover:bg-pink-500 text-white py-4 px-4 rounded-2xl font-black uppercase tracking-widest text-xs transition-all shadow-lg shadow-pink-900/20 hover:scale-105 active:scale-95 overflow-hidden"
                        >
                            <Instagram size={16} className="shrink-0"/> 
                            <span className="truncate">{profile?.instagram ? `@${profile.instagram.replace('@','')}` : 'Instagram'}</span>
                        </a>

                        {/* Email Button (Link Real mailto) */}
                        <a 
                            href={`mailto:${profile?.email}`} 
                            className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 text-white py-4 px-4 rounded-2xl font-black uppercase tracking-widest text-xs transition-all shadow-lg shadow-blue-900/20 hover:scale-105 active:scale-95 overflow-hidden"
                        >
                            <Mail size={16} className="shrink-0"/> 
                            <span className="truncate">{profile?.email || 'E-mail'}</span>
                        </a>
                    </div>
                )}
            </div>

            {/* Galeria de Fotos */}
            <div className="space-y-6 h-full">
                <Card className="h-full flex flex-col border-white/5 bg-slate-900/40 p-8 rounded-[2.5rem] relative overflow-hidden">
                    <div className="flex justify-between items-center mb-6">
                        <h4 className="text-xl font-black text-white flex items-center gap-3"><Camera className="text-blue-500"/> Galeria de Fotos</h4>
                        {!isFree && <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest bg-slate-950 px-3 py-1 rounded-full">{currentPhotosCount} / {currentPlan === 'platinum' ? '∞' : photoLimit}</span>}
                    </div>
                    
                    {isFree && (
                        <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm flex flex-col items-center justify-center p-8 text-center z-10">
                            <Lock size={48} className="text-slate-500 mb-6"/>
                            <h3 className="text-2xl font-black text-white mb-2">Recurso Premium</h3>
                            <p className="text-slate-400 font-medium mb-8">Faça upgrade para adicionar fotos e comprovar a qualidade do seu trabalho.</p>
                        </div>
                    )}

                    <div className={`grid grid-cols-2 gap-4 flex-1 content-start ${isFree ? 'opacity-20 pointer-events-none' : ''}`}>
                        {(profile?.portfolio || []).map((img, idx) => (
                            <div key={idx} className="aspect-square bg-slate-950 rounded-2xl flex items-center justify-center border border-slate-800 relative group overflow-hidden">
                                <img src={img} alt="Foto da Galeria" className="w-full h-full object-cover transition-transform group-hover:scale-110"/>
                                {isEditing && (
                                    <button 
                                        onClick={() => {
                                            const newPort = profile.portfolio.filter((_, i) => i !== idx);
                                            setProfile({...profile, portfolio: newPort});
                                        }} 
                                        className="absolute top-2 right-2 bg-red-500 p-2 rounded-xl text-white shadow-lg hover:scale-110 transition-transform"
                                    >
                                        <X size={14}/>
                                    </button>
                                )}
                            </div>
                        ))}
                        
                        {isEditing && currentPhotosCount < photoLimit && (
                            <div onClick={() => portfolioInputRef.current.click()} className="aspect-square border-2 border-dashed border-slate-700 bg-slate-950 hover:bg-slate-900 hover:border-blue-500 rounded-2xl flex flex-col items-center justify-center text-slate-500 hover:text-blue-400 transition-all cursor-pointer">
                                <Upload size={24} className="mb-2"/>
                                <span className="text-[10px] font-black uppercase tracking-widest">Adicionar Foto</span>
                            </div>
                        )}
                    </div>
                </Card>
            </div>
        </div>
      </div>
  );
};

// ==========================================================================
// COMPONENTE: DASHBOARD PRINCIPAL (SEM FOGUETE - COM LOGO)
// ==========================================================================
const DashboardScreen = ({ profile, setScreen }) => {
    const isProfileComplete = profile?.description && profile?.phone && profile?.avatar_url;
    const isFree = profile?.plan_type === 'free' || !profile?.plan_type;

    return (
      <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-6xl mx-auto space-y-8">
        
        {/* Banner de Boas-Vindas com Marca d'água Condomus Pro */}
        <div className="bg-gradient-to-r from-blue-900/40 to-indigo-900/20 border border-blue-500/20 rounded-[2.5rem] p-10 flex flex-col md:flex-row items-center justify-between gap-8 relative overflow-hidden">
            
            {/* Marca d'água Condomus Pro - Apenas a Logo Limpa */}
            <div className="absolute right-0 md:right-10 top-1/2 -translate-y-1/2 opacity-[0.05] pointer-events-none select-none z-0">
                <img src="/logo2.png" alt="Condomus Pro" className="w-80 h-80 object-contain grayscale" />
            </div>

            {/* Conteúdo do Banner - Agora z-10 para ficar na frente */}
            <div className="relative z-10">
                <h2 className="text-4xl font-black text-white tracking-tighter mb-2">
                    Olá, {profile?.company_name?.split(' ')[0] || profile?.name?.split(' ')[0] || 'Parceiro'} 👋
                </h2>
                <p className="text-slate-300 text-lg">Bem-vindo à sua central de negócios. Seu painel de controle está pronto.</p>
            </div>

            {/* Botão de Upsell */}
            {isFree && (
                <button onClick={() => setScreen('plans')} className="relative z-10 bg-gradient-to-r from-yellow-500 to-amber-500 text-slate-950 font-black px-8 py-4 rounded-2xl uppercase tracking-widest text-xs shadow-[0_0_30px_rgba(245,158,11,0.3)] hover:scale-105 transition-transform flex items-center gap-3 shrink-0">
                    <Crown size={18}/> Fazer Upgrade de Plano
                </button>
            )}
        </div>

        {/* RESTO DO DASHBOARD (Cards e Alerta dinâmicos) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="bg-slate-900/40 border-white/5 rounded-[2rem] p-8 hover:bg-slate-900 transition-colors group">
            <div className="flex justify-between items-start mb-4">
                <div className="p-3 bg-blue-500/10 text-blue-500 rounded-2xl group-hover:scale-110 transition-transform"><Eye size={24}/></div>
                <Badge type="info" className="text-[10px]">+12% essa semana</Badge>
            </div>
            <p className="text-slate-500 text-xs font-black uppercase tracking-widest">Visualizações do Perfil</p>
            <p className="text-4xl font-black text-white mt-2">{profile?.views || 0}</p>
          </Card>
          
          <Card className="bg-slate-900/40 border-white/5 rounded-[2rem] p-8 hover:bg-slate-900 transition-colors group">
            <div className="flex justify-between items-start mb-4">
                <div className="p-3 bg-emerald-500/10 text-emerald-500 rounded-2xl group-hover:scale-110 transition-transform"><MousePointerClick size={24}/></div>
                <Badge type="success" className="text-[10px] bg-emerald-500/10 text-emerald-400 border-emerald-500/20">Alta Conversão</Badge>
            </div>
            <p className="text-slate-500 text-xs font-black uppercase tracking-widest">Cliques no WhatsApp</p>
            <p className="text-4xl font-black text-white mt-2">{profile?.clicks || 0}</p>
          </Card>

          <Card onClick={() => setScreen('reviews')} className="cursor-pointer bg-slate-900/40 border-white/5 rounded-[2rem] p-8 hover:bg-slate-900 transition-colors group border-t-4 border-t-yellow-500">
            <div className="flex justify-between items-start mb-4">
                <div className="p-3 bg-yellow-500/10 text-yellow-500 rounded-2xl group-hover:scale-110 transition-transform"><Star size={24}/></div>
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Reputação</span>
            </div>
            <p className="text-slate-500 text-xs font-black uppercase tracking-widest">Nota Média ({profile?.reviews?.length || 0} Avaliações)</p>
            <div className="flex items-center gap-3 mt-2">
                <p className="text-4xl font-black text-white">{profile?.rating > 0 ? profile.rating.toFixed(1) : 'N/A'}</p>
                <div className="flex text-yellow-400">
                    <Star fill="currentColor" size={18}/><Star fill="currentColor" size={18}/><Star fill="currentColor" size={18}/>
                </div>
            </div>
          </Card>
        </div>

        {!isProfileComplete && (
            <div className="bg-amber-500/10 border border-amber-500/30 rounded-[2rem] p-6 flex items-start gap-4">
                <ShieldAlert className="text-amber-500 shrink-0 mt-1" size={24}/>
                <div>
                    <h4 className="text-amber-400 font-black text-lg">Perfil Incompleto</h4>
                    <p className="text-slate-300 text-sm mt-1 mb-4">Moradores tendem a ignorar perfis sem foto ou descrição. Adicione essas informações para transmitir segurança.</p>
                    <button onClick={() => setScreen('profile')} className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs px-6 py-2.5 rounded-xl uppercase tracking-widest transition-colors">Completar Agora</button>
                </div>
            </div>
        )}
      </div>
    );
};

// ==========================================================================
// ESTRUTURA PRINCIPAL (PROVIDER AREA)
// ==========================================================================
const ProviderArea = ({ onLogout }) => {
  const [screen, setScreen] = useState('dashboard');
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState({});
  const [isPreviewOpen, setIsPreviewOpen] = useState(false); // Estado para controlar o Preview Modal

  const fetchProfile = async () => {
      try {
          const user = auth.currentUser;
          if (user) {
              const docSnap = await getDoc(doc(db, 'profiles', user.uid));
              if (docSnap.exists()) {
                  setProfile({ id: docSnap.id, ...docSnap.data() });
              } else {
                  // Previne falhas se o doc não existir ainda
                  setProfile({ id: user.uid, type: 'provider', plan_type: 'free' });
              }
          }
      } catch (error) { console.error("Erro:", error); } finally { setLoading(false); }
  };

  useEffect(() => { fetchProfile(); }, []);

  const handleSaveProfile = async () => {
      try {
          // Pega as categorias selecionadas ou cria uma lista vazia
          const selectedCategories = profile.categories || [];
          
          await setDoc(doc(db, 'profiles', profile.id), {
              company_name: profile.company_name || '', 
              description: profile.description || '',
              phone: profile.phone || '', 
              instagram: profile.instagram || '',
              email: profile.email || '',
              portfolio: profile.portfolio || [],
              categories: selectedCategories, // Salva o Array com múltiplas áreas
              category: selectedCategories.length > 0 ? selectedCategories[0] : 'Geral' // Mantém a primeira como principal por segurança (Retrocompatibilidade)
          }, { merge: true });
          alert("Vitrine atualizada com sucesso!");
      } catch (error) { alert("Erro ao salvar: " + error.message); }
  };

  if (loading) return <div className="min-h-screen bg-[#020617] flex items-center justify-center"><Loader2 className="animate-spin text-blue-500" size={50}/></div>;

  return (
    <div className="min-h-screen bg-[#020617] text-slate-100 flex flex-col font-sans selection:bg-blue-500/30">
      
      {/* Modal de Visão do Morador (Preview) */}
      {isPreviewOpen && <PreviewModal profile={profile} onClose={() => setIsPreviewOpen(false)} />}

      <header className="h-24 bg-slate-950/80 backdrop-blur-2xl border-b border-white/5 flex items-center justify-between px-4 sm:px-10 sticky top-0 z-40">
        <div className="flex items-center gap-6 sm:gap-12">
            <div className="flex items-center gap-4 cursor-pointer" onClick={() => setScreen('dashboard')}>
                <div className="w-10 h-10 sm:w-12 sm:h-12 bg-white rounded-2xl p-2 flex items-center justify-center shadow-[0_0_20px_rgba(255,255,255,0.1)]">
                    <img src="/logo2.png" className="w-full h-full object-contain" />
                </div>
                <div className="hidden sm:block">
                    <h1 className="text-xl font-black tracking-tighter text-white leading-none">CONDOMUS<span className="text-blue-500 ml-1">PRO</span></h1>
                    <p className="text-[9px] font-black text-slate-500 uppercase tracking-[0.3em] mt-1">Partner Portal</p>
                </div>
            </div>
            
            <nav className="hidden md:flex gap-2 bg-slate-900/50 p-1.5 rounded-2xl border border-white/5">
                {[
                    {id: 'dashboard', label: 'Dashboard', icon: <TrendingUp size={16}/>},
                    {id: 'profile', label: 'Vitrine', icon: <Briefcase size={16}/>},
                    {id: 'reviews', label: 'Avaliações', icon: <Star size={16}/>},
                    {id: 'plans', label: 'Planos', icon: <Crown size={16}/>}
                ].map(item => (
                    <button key={item.id} onClick={() => setScreen(item.id)} className={`px-5 py-2.5 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all flex items-center gap-2 ${screen === item.id ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}>
                        {item.icon} {item.label}
                    </button>
                ))}
            </nav>
        </div>

        <div className="flex items-center gap-3 sm:gap-6">
            
            {/* Botão Ver Perfil Público agora visível para mobile e Desktop */}
            <button 
                onClick={() => setIsPreviewOpen(true)}
                className="flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-700 px-3 py-2.5 sm:px-4 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all"
            >
                <ExternalLink size={14}/>
                <span className="hidden lg:inline">Ver Perfil Público</span>
            </button>

            <div className="text-right hidden sm:block">
                <p className="text-white font-black text-xs uppercase tracking-widest">{profile?.company_name || profile?.name?.split(' ')[0] || 'Parceiro'}</p>
                <p className={`text-[10px] font-black tracking-[0.2em] mt-1 ${profile?.plan_type === 'platinum' ? 'text-blue-500' : profile?.plan_type === 'gold' ? 'text-yellow-500' : 'text-slate-500'}`}>PLANO {profile?.plan_type?.toUpperCase() || 'FREE'}</p>
            </div>
            <button onClick={onLogout} className="bg-white/5 hover:bg-red-500/10 text-slate-400 hover:text-red-500 p-3 sm:p-3.5 rounded-2xl transition-all border border-white/5">
                <LogOut size={20}/>
            </button>
        </div>
      </header>

      <main className="flex-1 p-4 sm:p-6 md:p-12 max-w-[1400px] mx-auto w-full">
        {screen === 'dashboard' && <DashboardScreen profile={profile} setScreen={setScreen} />}
        {screen === 'profile' && <ProfileScreen profile={profile} setProfile={setProfile} isEditing={isEditing} setIsEditing={setIsEditing} onSave={handleSaveProfile} setIsPreviewOpen={setIsPreviewOpen} />}
        {screen === 'plans' && <PlansScreen profile={profile} fetchProfile={fetchProfile} />}
        {screen === 'reviews' && <ReviewsScreen profile={profile} />}
      </main>
    </div>
  );
};

export default ProviderArea;