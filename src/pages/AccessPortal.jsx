// ==========================================================================
// ARQUIVO: src/pages/AccessPortal.jsx
// DESCRIÇÃO: Tela de Login e Cadastro
// ==========================================================================

import React, { useState, useEffect, useRef } from 'react';
import { auth, db, storage } from '../services/firebase';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  GoogleAuthProvider,
  signInWithPopup,
  signOut
} from 'firebase/auth';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { doc, setDoc, getDoc, collection, getDocs, query, where } from 'firebase/firestore';
import {
  Lock,
  User,
  Building2,
  Wrench,
  Loader2,
  ArrowRight,
  Star,
  Zap,
  Users,
  ShieldAlert,
  Mail,
  Eye,
  EyeOff,
  Camera,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';

const isValidCPF = (cpf) => {
  cpf = cpf.replace(/[^\d]+/g, '');
  if (cpf.length !== 11 || !!cpf.match(/(\d)\1{10}/)) return false;

  let sum = 0;
  let rest;

  for (let i = 1; i <= 9; i++) {
    sum += parseInt(cpf.substring(i - 1, i), 10) * (11 - i);
  }

  rest = (sum * 10) % 11;
  if (rest === 10 || rest === 11) rest = 0;
  if (rest !== parseInt(cpf.substring(9, 10), 10)) return false;

  sum = 0;
  for (let i = 1; i <= 10; i++) {
    sum += parseInt(cpf.substring(i - 1, i), 10) * (12 - i);
  }

  rest = (sum * 10) % 11;
  if (rest === 10 || rest === 11) rest = 0;
  if (rest !== parseInt(cpf.substring(10, 11), 10)) return false;

  return true;
};

const isValidCNPJ = (cnpj) => {
  cnpj = cnpj.replace(/[^\d]+/g, '');
  if (cnpj.length !== 14 || !!cnpj.match(/(\d)\1{13}/)) return false;

  let size = cnpj.length - 2;
  let numbers = cnpj.substring(0, size);
  let digits = cnpj.substring(size);
  let sum = 0;
  let pos = size - 7;

  for (let i = size; i >= 1; i--) {
    sum += Number(numbers.charAt(size - i)) * pos--;
    if (pos < 2) pos = 9;
  }

  let result = sum % 11 < 2 ? 0 : 11 - (sum % 11);
  if (result !== parseInt(digits.charAt(0), 10)) return false;

  size += 1;
  numbers = cnpj.substring(0, size);
  sum = 0;
  pos = size - 7;

  for (let i = size; i >= 1; i--) {
    sum += Number(numbers.charAt(size - i)) * pos--;
    if (pos < 2) pos = 9;
  }

  result = sum % 11 < 2 ? 0 : 11 - (sum % 11);
  if (result !== parseInt(digits.charAt(1), 10)) return false;

  return true;
};

const isValidEmail = (email) => /\S+@\S+\.\S+/.test(email);

const getPasswordStrength = (password) => {
  if (!password) {
    return {
      score: 0,
      label: '',
      barClass: 'bg-slate-800',
      textClass: 'text-slate-500'
    };
  }

  let score = 0;
  if (password.length >= 6) score += 1;
  if (password.length >= 8) score += 1;
  if (/[A-Z]/.test(password)) score += 1;
  if (/[0-9]/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;

  if (score <= 1) {
    return { score: 1, label: 'Muito fraca', barClass: 'bg-red-500', textClass: 'text-red-400' };
  }
  if (score === 2) {
    return { score: 2, label: 'Fraca', barClass: 'bg-orange-500', textClass: 'text-orange-400' };
  }
  if (score === 3 || score === 4) {
    return { score: 3, label: 'Média', barClass: 'bg-yellow-500', textClass: 'text-yellow-400' };
  }
  return { score: 4, label: 'Forte', barClass: 'bg-emerald-500', textClass: 'text-emerald-400' };
};

const AccessPortal = ({ onLogin }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [signupStep, setSignupStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [type, setType] = useState('resident');
  const [cpf, setCpf] = useState('');

  const [condoId, setCondoId] = useState('');
  const [unit, setUnit] = useState('');
  const [block, setBlock] = useState('');
  const [condosList, setCondosList] = useState([]);
  const [condoSearch, setCondoSearch] = useState('');
  const [showCondoResults, setShowCondoResults] = useState(false);
  const [category, setCategory] = useState('');
  const condoSearchRef = useRef(null);

  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);

  const [touched, setTouched] = useState({
    name: false,
    email: false,
    password: false,
    cpf: false,
    condoSearch: false,
    block: false,
    unit: false,
    category: false
  });

  const [submitAttemptStep1, setSubmitAttemptStep1] = useState(false);
  const [submitAttemptStep2, setSubmitAttemptStep2] = useState(false);
  const [submitAttemptLogin, setSubmitAttemptLogin] = useState(false);

  const allSpecialties = [
    { id: 'eletrica', label: 'Elétrica' },
    { id: 'hidraulica', label: 'Hidráulica' },
    { id: 'pedreiro', label: 'Pedreiro' },
    { id: 'pintura', label: 'Pintura' },
    { id: 'climatizacao', label: 'Climatização' },
    { id: 'marcenaria', label: 'Marcenaria' },
    { id: 'serralheria', label: 'Serralheria' },
    { id: 'vidracaria', label: 'Vidraçaria' },
    { id: 'gesso', label: 'Gesso/Drywall' },
    { id: 'piscineiro', label: 'Piscineiro' },
    { id: 'redes', label: 'Redes de Proteção' },
    { id: 'reformas', label: 'Reformas Gerais' },
    { id: 'limpeza', label: 'Limpeza/Diarista' },
    { id: 'marido_aluguel', label: 'Marido de Aluguel' },
    { id: 'impermeabilizacao', label: 'Impermeabilização' },
    { id: 'baba', label: 'Babá' },
    { id: 'cuidador', label: 'Cuidador de Idosos' },
    { id: 'pet', label: 'Passeador/Pet Sitter' },
    { id: 'professor', label: 'Aulas Particulares' },
    { id: 'personal', label: 'Personal Trainer' },
    { id: 'beleza', label: 'Beleza/Estética' },
    { id: 'churrasqueiro', label: 'Churrasqueiro' },
    { id: 'informatica', label: 'Técnico TI/Redes' },
    { id: 'seguranca_eletronica', label: 'Câmeras/Alarmes' }
  ];

  const passwordStrength = getPasswordStrength(password);

  const resetSignupFlow = () => {
    setSignupStep(1);
    setShowCondoResults(false);
    setSubmitAttemptStep1(false);
    setSubmitAttemptStep2(false);
    setTouched({
      name: false,
      email: false,
      password: false,
      cpf: false,
      condoSearch: false,
      block: false,
      unit: false,
      category: false
    });
    setEmail('');
    setPassword('');
    setName('');
    setType('resident');
    setCpf('');
    setCondoId('');
    setUnit('');
    setBlock('');
    setCondoSearch('');
    setCategory('');
    setImageFile(null);
    setPreviewUrl(null);
  };

  const handleSwitchToLogin = () => {
    setIsLogin(true);
    setSubmitAttemptLogin(false);
    setShowSuccessModal(false);
    resetSignupFlow();
  };

  const handleSwitchToSignup = () => {
    setIsLogin(false);
    setSubmitAttemptLogin(false);
    resetSignupFlow();
  };

  const handleCpfChange = (value) => {
    const onlyNumbers = value.replace(/\D/g, '');
    if (onlyNumbers.length <= 11) {
      setCpf(onlyNumbers.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4'));
    } else {
      setCpf(onlyNumbers.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, '$1.$2.$3/$4-$5'));
    }
  };

  useEffect(() => {
    const loadCondos = async () => {
      try {
        const q = query(collection(db, 'condominiums'), where('status', '==', 'active'));
        const querySnapshot = await getDocs(q);
        const condos = querySnapshot.docs.map((item) => ({
          id: item.id,
          ...item.data()
        }));
        setCondosList(condos);
      } catch (error) {
        console.error('Erro ao carregar condomínios:', error);
      }
    };

    loadCondos();
  }, []);

  useEffect(() => {
  const handleClickOutside = (event) => {
    if (condoSearchRef.current && !condoSearchRef.current.contains(event.target)) {
      setShowCondoResults(false);
    }
  };

  document.addEventListener('mousedown', handleClickOutside);

  return () => {
    document.removeEventListener('mousedown', handleClickOutside);
  };
}, []);

  const setFieldTouched = (fieldName) => {
    setTouched((prev) => ({ ...prev, [fieldName]: true }));
  };

  const getFieldError = (fieldName) => {
    switch (fieldName) {
      case 'name':
        if (!name.trim()) return 'Preencha seu nome.';
        if (name.trim().length < 3) return 'Digite um nome mais completo.';
        return '';
      case 'email':
        if (!email.trim()) return 'Preencha seu e-mail.';
        if (!isValidEmail(email)) return 'Digite um e-mail válido.';
        return '';
      case 'password':
        if (!password.trim()) return 'Preencha sua senha.';
        if (password.length < 6) return 'A senha deve ter pelo menos 6 caracteres.';
        return '';
      case 'cpf': {
        if (type !== 'provider') return '';
        if (!cpf.trim()) return 'Preencha o CPF ou CNPJ.';
        const cleanDoc = cpf.replace(/\D/g, '');
        const isCnpj = cleanDoc.length > 11;
        if (isCnpj) return isValidCNPJ(cleanDoc) ? '' : 'CNPJ inválido.';
        return isValidCPF(cleanDoc) ? '' : 'CPF inválido.';
      }
      case 'category':
        if (type !== 'provider') return '';
        if (!category) return 'Selecione a área de atuação principal.';
        return '';
      case 'condoSearch':
        if (type !== 'resident') return '';
        if (!condoSearch.trim()) return 'Digite o nome do condomínio.';
        if (!condoId) return 'Selecione um condomínio da lista.';
        return '';
      case 'block':
        if (type !== 'resident') return '';
        if (!block.trim()) return 'Preencha o bloco.';
        return '';
      case 'unit':
        if (type !== 'resident') return '';
        if (!unit.trim()) return 'Preencha a unidade.';
        return '';
      default:
        return '';
    }
  };

  const shouldShowFieldError = (fieldName) => {
    if (isLogin) return submitAttemptLogin || touched[fieldName];
    if (signupStep === 1) return submitAttemptStep1 || touched[fieldName];
    return submitAttemptStep2 || touched[fieldName];
  };

  const getInputStateClasses = (fieldName) => {
    const show = shouldShowFieldError(fieldName);
    const error = getFieldError(fieldName);
    const base =
      'w-full bg-slate-900/50 border text-white rounded-xl outline-none font-medium transition-all duration-200';

    if (!show) return `${base} border-slate-800 focus:border-blue-500`;
    if (error) return `${base} border-red-500/70 focus:border-red-400`;
    return `${base} border-emerald-500/70 focus:border-emerald-400`;
  };

  const getFieldStatus = (fieldName) => {
    const show = shouldShowFieldError(fieldName);
    if (!show) return 'idle';
    return getFieldError(fieldName) ? 'error' : 'valid';
  };

  const renderFieldStatusIcon = (fieldName, customRightClass = 'right-4') => {
    const status = getFieldStatus(fieldName);
    if (status === 'idle') return null;

    if (status === 'error') {
      return (
        <AlertCircle
          size={18}
          className={`absolute ${customRightClass} top-3.5 text-red-400 pointer-events-none`}
        />
      );
    }

    return (
      <CheckCircle2
        size={18}
        className={`absolute ${customRightClass} top-3.5 text-emerald-400 pointer-events-none`}
      />
    );
  };

  const renderFieldMessage = (fieldName) => {
    const show = shouldShowFieldError(fieldName);
    if (!show) return null;

    const error = getFieldError(fieldName);
    if (error) return <p className="mt-1.5 text-[11px] text-red-400 px-1">{error}</p>;
    return <p className="mt-1.5 text-[11px] text-emerald-400 px-1">Campo válido.</p>;
  };

  const renderPasswordStrength = () => {
    if (!password) return null;

    const barWidthClass =
      passwordStrength.score === 1
        ? 'w-1/4'
        : passwordStrength.score === 2
          ? 'w-2/4'
          : passwordStrength.score === 3
            ? 'w-3/4'
            : 'w-full';

    return (
      <div className="mt-2 px-1">
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-[10px] uppercase tracking-[0.12em] font-bold text-slate-500">
            Força da senha
          </span>
          <span className={`text-[11px] font-bold ${passwordStrength.textClass}`}>
            {passwordStrength.label}
          </span>
        </div>

        <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-300 ${barWidthClass} ${passwordStrength.barClass}`}
          ></div>
        </div>

        {!isLogin && (
          <p className="mt-1.5 text-[10px] text-slate-500">
            Use letras maiúsculas, números e símbolos.
          </p>
        )}
      </div>
    );
  };

  const canProceedStep1 =
    name.trim().length >= 3 &&
    isValidEmail(email) &&
    password.trim().length >= 6;

  const canFinishStep2 =
    type === 'resident'
      ? Boolean(condoId) && block.trim().length > 0 && unit.trim().length > 0
      : cpf.trim().length > 0 &&
        getFieldError('cpf') === '' &&
        category.trim().length > 0;

  const step1Title = 'Dados de acesso';
  const step2Title = 'Perfil';
  const step2Subtitle =
    type === 'resident' ? 'Informações do imóvel' : 'Informações profissionais';

  const handleNextSignupStep = () => {
    setSubmitAttemptStep1(true);

    if (getFieldError('name')) return toast.error(getFieldError('name'));
    if (getFieldError('email')) return toast.error(getFieldError('email'));
    if (getFieldError('password')) return toast.error(getFieldError('password'));

    setSignupStep(2);
  };

  const handleGoogleAuth = async () => {
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    setLoading(true);

    try {
      await signOut(auth);
      const result = await signInWithPopup(auth, provider);
      const user = result.user;
      const docSnap = await getDoc(doc(db, 'profiles', user.uid));

      if (docSnap.exists()) {
        const profile = docSnap.data();

        if (profile.type !== 'admin' && !profile.verified) {
          throw new Error('Seu cadastro social ainda está em análise.');
        }

        toast.success(`Bem-vindo, ${user.displayName?.split(' ')[0] || 'usuário'}!`);
        onLogin(profile.type, user.uid);
      } else {
        setIsLogin(false);
        setSignupStep(2);
        setName(user.displayName || '');
        setEmail(user.email || '');

        toast('Conta Google autenticada! Agora, complete seu perfil para finalizar o cadastro.', {
          icon: '🚀',
          duration: 6000
        });
      }
    } catch (err) {
      toast.error(err.message || 'Falha no login social.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async () => {
    if (!email) return toast.error('Digite seu e-mail primeiro.');

    try {
      await sendPasswordResetEmail(auth, email);
      toast.success('E-mail de recuperação enviado!');
    } catch {
      toast.error('Erro ao enviar recuperação.');
    }
  };

  const handleAuth = async (e) => {
    e.preventDefault();
    setLoading(true);

    if (isLogin) setSubmitAttemptLogin(true);
    else setSubmitAttemptStep2(true);

    const toastId = toast.loading(isLogin ? 'Autenticando...' : 'Criando conta...');

    try {
      if (isLogin) {
        if (getFieldError('email')) throw new Error(getFieldError('email'));
        if (getFieldError('password')) throw new Error(getFieldError('password'));

        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;
        const docSnap = await getDoc(doc(db, 'profiles', user.uid));

        if (!docSnap.exists()) throw new Error('Perfil não encontrado.');

        const profile = docSnap.data();
        if (profile.type !== 'admin' && !profile.verified) {
          throw new Error('Seu cadastro ainda está em análise.');
        }

        toast.success(`Bem-vindo, ${profile.name?.split(' ')[0] || 'usuário'}!`, { id: toastId });
        onLogin(profile.type, user.uid);
      } else {
        if (type === 'provider') {
          if (getFieldError('cpf')) throw new Error(getFieldError('cpf'));
          if (getFieldError('category')) throw new Error(getFieldError('category'));
        }

        if (type === 'resident') {
          if (getFieldError('condoSearch')) throw new Error(getFieldError('condoSearch'));
          if (getFieldError('block')) throw new Error(getFieldError('block'));
          if (getFieldError('unit')) throw new Error(getFieldError('unit'));
        }

        let finalImageUrl = '';
        if (imageFile) {
          const storageRef = ref(storage, `avatars/${Date.now()}_${imageFile.name}`);
          await uploadBytes(storageRef, imageFile);
          finalImageUrl = await getDownloadURL(storageRef);
        }

        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;

        const profileData = {
          id: user.uid,
          name,
          email,
          type,
          avatar_url: finalImageUrl,
          verified: false,
          created_at: new Date().toISOString(),
          plan_type: type === 'provider' ? 'free' : 'permanent',
          plan_status: 'active',
          condo_limit: type === 'provider' ? 9999 : 1,
          allowed_condos: []
        };

        if (type === 'resident') {
          Object.assign(profileData, { unit, block, condo_id: condoId });
        } else {
          Object.assign(profileData, {
            company_name: name,
            cpf_cnpj: cpf,
            category,
            specialties: [category],
            services_count: 0,
            rating: 5.0
          });
        }

        await setDoc(doc(db, 'profiles', user.uid), profileData);

        toast.dismiss(toastId);
        setShowSuccessModal(true);
      }
    } catch (error) {
      toast.error(error.message, { id: toastId });
    } finally {
      setLoading(false);
    }
  };

  const filteredCondos = condosList.filter((c) => {
    return (
      c.name?.toLowerCase().includes(condoSearch.toLowerCase()) ||
      c.neighborhood?.toLowerCase().includes(condoSearch.toLowerCase())
    );
  });

  return (
    <>
      <style>
        {`
          @keyframes fadeInStep {
            from {
              opacity: 0;
              transform: translateY(8px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }
        `}
      </style>

      <div className="min-h-screen lg:h-screen bg-[#020617] flex font-sans selection:bg-blue-500/30 overflow-x-hidden lg:overflow-hidden relative">
        <Toaster position="top-center" />

        <div className="hidden lg:flex w-1/2 relative bg-[#0B1120] items-center justify-center overflow-hidden border-r border-white/5">
          <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-5"></div>
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808010_1px,transparent_1px),linear-gradient(to_bottom,#80808010_1px,transparent_1px)] bg-[size:40px_40px]"></div>
          <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-b from-blue-500/5 via-transparent to-transparent"></div>
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[520px] h-[520px] bg-blue-600/8 rounded-full blur-[110px]"></div>

          <div className="relative z-10 text-center px-10 max-w-2xl">
            <div className="mx-auto w-64 h-64 mb-8 relative group">
              <div className="absolute inset-6 bg-blue-500 rounded-[4rem] blur-[90px] opacity-25 group-hover:opacity-45 group-hover:scale-105 transition-all duration-500"></div>
              <div className="relative bg-gradient-to-br from-slate-900/95 to-slate-950/95 border border-white/10 w-full h-full rounded-[3rem] flex items-center justify-center shadow-[0_0_40px_rgba(0,0,0,0.50)] backdrop-blur-xl p-6">
                <img
                  src="/logo2.png"
                  alt="Logo"
                  className="w-40 h-40 object-contain drop-shadow-[0_0_32px_rgba(59,130,246,0.60)] transform group-hover:scale-110 transition-all duration-500"
                />
              </div>
            </div>

            <h1 className="text-5xl font-black text-white tracking-tight mb-3 drop-shadow-[0_0_18px_rgba(255,255,255,0.08)] transition-all duration-300 hover:tracking-[0.02em]">
              CONDOMUS
            </h1>

            <p className="text-base text-blue-100/80 font-medium max-w-xl mx-auto leading-7 mb-6 tracking-[0.01em]">
              Serviços de confiança dentro do seu condomínio.
            </p>

            <div className="flex flex-wrap justify-center gap-2.5 text-[11px] font-bold text-slate-400">
              <span className="group flex items-center gap-2 bg-slate-900/70 px-3.5 py-2 rounded-xl border border-white/5 shadow-lg hover:border-blue-500/30 hover:bg-slate-900/90 hover:shadow-[0_0_20px_rgba(59,130,246,0.12)] transition-all duration-300">
                <Star size={15} className="text-blue-500 transition-transform duration-300 group-hover:scale-110" />
                Marketplace de Serviços
              </span>

              <span className="group flex items-center gap-2 bg-slate-900/70 px-3.5 py-2 rounded-xl border border-white/5 shadow-lg hover:border-emerald-500/30 hover:bg-slate-900/90 hover:shadow-[0_0_20px_rgba(16,185,129,0.12)] transition-all duration-300">
                <Zap size={15} className="text-emerald-500 transition-transform duration-300 group-hover:scale-110" />
                Prestadores Verificados
              </span>

              <span className="group flex items-center gap-2 bg-slate-900/70 px-3.5 py-2 rounded-xl border border-white/5 shadow-lg hover:border-purple-500/30 hover:bg-slate-900/90 hover:shadow-[0_0_20px_rgba(168,85,247,0.12)] transition-all duration-300">
                <Users size={15} className="text-purple-500 transition-transform duration-300 group-hover:scale-110" />
                Comunidade do Condomínio
              </span>
            </div>
          </div>
        </div>

        <div className="w-full lg:w-1/2 flex items-center justify-center p-4 lg:p-5 bg-[#020617] relative">
          <div className="max-w-md w-full relative z-10 rounded-[1.75rem] border border-white/5 bg-white/[0.02] backdrop-blur-[2px] p-1">
            <div className="lg:hidden text-center mb-7">
              <div className="w-16 h-16 bg-slate-900 rounded-3xl mx-auto flex items-center justify-center border border-slate-800 mb-3 shadow-lg shadow-blue-900/20">
                <img src="/logo2.png" alt="Logo" className="w-10 h-10 object-contain" />
              </div>
              <h1 className="text-3xl font-black text-white tracking-tighter">CONDOMUS</h1>
            </div>

            <div className="text-left mb-5 px-1 pt-1">
              <h2 className="text-3xl lg:text-[2rem] font-bold text-white mb-1.5 tracking-tight">
                {isLogin ? 'Acesse sua conta' : 'Crie sua conta'}
              </h2>
              <p className="text-slate-400 text-base leading-6">
                {isLogin
                  ? 'Entre com seus dados para continuar na plataforma.'
                  : signupStep === 1
                    ? 'Comece preenchendo seus dados de acesso.'
                    : 'Agora complete as informações do seu perfil.'}
              </p>
            </div>

            {!isLogin && (
              <div className="mb-4 px-1">
                <div className="flex items-center gap-3">
                  <div className="flex-1">
                    <div className={`h-1.5 rounded-full transition-all duration-300 ${signupStep >= 1 ? 'bg-blue-500' : 'bg-slate-800'}`}></div>
                    <p className="mt-1.5 text-[9px] uppercase tracking-[0.18em] font-black text-slate-500">
                      Etapa 1 — {step1Title}
                    </p>
                  </div>

                  <div className="flex-1">
                    <div className={`h-1.5 rounded-full transition-all duration-300 ${signupStep >= 2 ? 'bg-emerald-500' : 'bg-slate-800'}`}></div>
                    <p className="mt-1.5 text-[9px] uppercase tracking-[0.18em] font-black text-slate-500 text-right">
                      Etapa 2 — {step2Title}
                    </p>
                  </div>
                </div>
              </div>
            )}

            <form onSubmit={handleAuth} className="space-y-4">
              <div className="flex bg-slate-900/90 p-1 rounded-2xl border border-white/5 shadow-xl backdrop-blur-md">
                <button
                  type="button"
                  onClick={handleSwitchToLogin}
                  className={`flex-1 py-2.5 text-xs font-black uppercase tracking-wider rounded-xl transition-all duration-300 ${
                    isLogin
                      ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/50'
                      : 'text-slate-500 hover:text-slate-300'
                  }`}
                >
                  Entrar
                </button>

                <button
                  type="button"
                  onClick={handleSwitchToSignup}
                  className={`flex-1 py-2.5 text-xs font-black uppercase tracking-wider rounded-xl transition-all duration-300 ${
                    !isLogin
                      ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-900/50'
                      : 'text-slate-500 hover:text-slate-300'
                  }`}
                >
                  Criar conta
                </button>
              </div>

              {isLogin && (
                <>
                  <div className="space-y-3">
                    <div>
                      <div className="relative group">
                        <Mail className="absolute left-4 top-3.5 text-slate-500 group-focus-within:text-blue-500 transition-colors" size={18} />
                        <input
                          type="email"
                          placeholder="E-mail"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          onBlur={() => setFieldTouched('email')}
                          className={`${getInputStateClasses('email')} pl-11 pr-12 py-3.5`}
                          required
                        />
                        {renderFieldStatusIcon('email')}
                      </div>
                      {renderFieldMessage('email')}
                    </div>

                    <div>
                      <div className="relative group">
                        <Lock className="absolute left-4 top-3.5 text-slate-500 group-focus-within:text-blue-500 transition-colors" size={18} />
                        <input
                          type={showPassword ? 'text' : 'password'}
                          placeholder="Senha"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          onBlur={() => setFieldTouched('password')}
                          className={`${getInputStateClasses('password')} pl-11 pr-20 py-3.5`}
                          required
                        />
                        {renderFieldStatusIcon('password', 'right-12')}
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-4 top-3.5 text-slate-500 hover:text-white transition-colors"
                        >
                          {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                      </div>
                      {renderFieldMessage('password')}
                      {renderPasswordStrength()}
                    </div>
                  </div>

                  <div className="text-right px-1">
                    <button
                      type="button"
                      onClick={handleResetPassword}
                      className="text-[10px] font-black text-slate-500 uppercase tracking-widest hover:text-blue-500 transition-colors"
                    >
                      Esqueci minha senha
                    </button>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-4 text-xs font-black uppercase tracking-[0.2em] text-white rounded-2xl bg-gradient-to-r from-blue-600 via-blue-500 to-indigo-600 hover:from-blue-500 hover:via-blue-400 hover:to-indigo-500 transition-all duration-300 shadow-xl shadow-blue-600/30 hover:shadow-blue-500/40 hover:-translate-y-[2px] active:scale-[0.98] flex items-center justify-center gap-3 group disabled:opacity-70 disabled:cursor-not-allowed"
                  >
                    {loading ? (
                      <Loader2 className="animate-spin" />
                    ) : (
                      <>
                        Entrar na plataforma
                        <ArrowRight size={18} className="group-hover:translate-x-2 transition-transform" />
                      </>
                    )}
                  </button>
                </>
              )}

              {!isLogin && signupStep === 1 && (
                <div style={{ animation: 'fadeInStep 0.35s ease' }}>
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-3">
                      <div
  onClick={() => setType('resident')}
  className={`cursor-pointer border p-3.5 rounded-2xl flex flex-col items-center text-center gap-1.5 transition-all duration-300 ${
    type === 'resident'
      ? 'border-emerald-500 bg-emerald-500/10 text-emerald-400 shadow-[0_0_20px_rgba(16,185,129,0.15)]'
      : 'border-slate-800 bg-slate-900/50 text-slate-500'
  }`}
>
  <User size={22} />
  <span className="text-[11px] font-bold uppercase tracking-wider">Morador</span>
  <span className="text-[10px] leading-4 font-medium text-slate-400">
    Serviços para o seu condomínio
  </span>
</div>

                      <div
  onClick={() => setType('provider')}
  className={`cursor-pointer border p-3.5 rounded-2xl flex flex-col items-center text-center gap-1.5 transition-all duration-300 ${
    type === 'provider'
      ? 'border-blue-500 bg-blue-500/10 text-blue-400 shadow-[0_0_20px_rgba(59,130,246,0.15)]'
      : 'border-slate-800 bg-slate-900/50 text-slate-500'
  }`}
>
  <Wrench size={22} />
  <span className="text-[11px] font-bold uppercase tracking-wider">Prestador</span>
  <span className="text-[10px] leading-4 font-medium text-slate-400">
    Divulgue seus serviços
  </span>
</div>
                    </div>

                    <div>
                      <div className="relative group">
                        <User className="absolute left-4 top-3.5 text-slate-500 group-focus-within:text-blue-500 transition-colors" size={18} />
                        <input
                          type="text"
                          placeholder={type === 'resident' ? 'Nome completo' : 'Nome da empresa / profissional'}
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          onBlur={() => setFieldTouched('name')}
                          className={`${getInputStateClasses('name')} pl-11 pr-12 py-3.5`}
                          required
                        />
                        {renderFieldStatusIcon('name')}
                      </div>
                      {renderFieldMessage('name')}
                    </div>

                    <div className="space-y-3">
                      <div>
                        <div className="relative group">
                          <Mail className="absolute left-4 top-3.5 text-slate-500 group-focus-within:text-blue-500 transition-colors" size={18} />
                          <input
                            type="email"
                            placeholder="E-mail"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            onBlur={() => setFieldTouched('email')}
                            className={`${getInputStateClasses('email')} pl-11 pr-12 py-3.5`}
                            required
                          />
                          {renderFieldStatusIcon('email')}
                        </div>
                        {renderFieldMessage('email')}
                      </div>

                      <div>
                        <div className="relative group">
                          <Lock className="absolute left-4 top-3.5 text-slate-500 group-focus-within:text-blue-500 transition-colors" size={18} />
                          <input
                            type={showPassword ? 'text' : 'password'}
                            placeholder="Senha"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            onBlur={() => setFieldTouched('password')}
                            className={`${getInputStateClasses('password')} pl-11 pr-20 py-3.5`}
                            required
                          />
                          {renderFieldStatusIcon('password', 'right-12')}
                          <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-4 top-3.5 text-slate-500 hover:text-white transition-colors"
                          >
                            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                          </button>
                        </div>
                        {renderFieldMessage('password')}
                        {renderPasswordStrength()}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleNextSignupStep}
                      disabled={!canProceedStep1}
                      className={`w-full py-4 text-xs font-black uppercase tracking-[0.2em] rounded-2xl flex items-center justify-center gap-3 group transition-all duration-300 ${
                        canProceedStep1
                          ? 'text-white bg-gradient-to-r from-blue-600 via-blue-500 to-indigo-600 hover:from-blue-500 hover:via-blue-400 hover:to-indigo-500 shadow-xl shadow-blue-600/30 hover:shadow-blue-500/40 hover:-translate-y-[2px] active:scale-[0.98]'
                          : 'text-slate-500 bg-slate-800/70 border border-slate-700 cursor-not-allowed'
                      }`}
                    >
                      Continuar
                      <ArrowRight size={18} className={canProceedStep1 ? 'group-hover:translate-x-2 transition-transform' : ''} />
                    </button>
                  </div>
                </div>
              )}

              {!isLogin && signupStep === 2 && (
                <div style={{ animation: 'fadeInStep 0.35s ease' }}>
                  <div className="space-y-4">
                    <div className="px-1">
                      <p className="text-[10px] uppercase tracking-[0.18em] font-black text-slate-500 mb-1">
                        {step2Title}
                      </p>
                      <h3 className="text-sm font-bold text-white">
                        {step2Subtitle}
                      </h3>
                    </div>

                    <div className="flex flex-col items-center mb-1">
                      <div
                        className="relative group cursor-pointer"
                        onClick={() => document.getElementById('avatar-input')?.click()}
                      >
                        <div className="w-20 h-20 rounded-3xl bg-slate-900 border-2 border-dashed border-slate-700 flex items-center justify-center overflow-hidden group-hover:border-blue-500 transition-all shadow-xl">
                          {previewUrl ? (
                            <img src={previewUrl} className="w-full h-full object-cover" alt="Preview" />
                          ) : (
                            <Camera size={28} className="text-slate-600 group-hover:text-blue-500" />
                          )}
                        </div>

                        <div className="absolute -bottom-2 -right-2 bg-blue-600 p-1.5 rounded-xl text-white shadow-lg">
                          <Zap size={12} />
                        </div>
                      </div>

                      <input
                        id="avatar-input"
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            if (previewUrl) URL.revokeObjectURL(previewUrl);
                            setImageFile(file);
                            setPreviewUrl(URL.createObjectURL(file));
                          }
                        }}
                      />

                      <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mt-2 text-center">
                        Foto de perfil (opcional)
                      </p>
                    </div>

                    {type === 'provider' && (
                      <div className="space-y-3">
                        <div>
                          <div className="relative group">
                            <ShieldAlert className="absolute left-4 top-3.5 text-slate-500" size={18} />
                            <input
                              type="text"
                              placeholder="CPF ou CNPJ"
                              value={cpf}
                              onChange={(e) => handleCpfChange(e.target.value)}
                              onBlur={() => setFieldTouched('cpf')}
                              className={`${getInputStateClasses('cpf')} pl-11 pr-12 py-3.5`}
                              required
                            />
                            {renderFieldStatusIcon('cpf')}
                          </div>
                          {renderFieldMessage('cpf')}
                        </div>

                        <div>
                          <div className="relative group">
                            <Wrench className="absolute left-4 top-3.5 text-slate-500" size={18} />
                            <select
                              value={category}
                              onChange={(e) => setCategory(e.target.value)}
                              onBlur={() => setFieldTouched('category')}
                              className={`${getInputStateClasses('category')} pl-11 pr-12 py-3.5 appearance-none cursor-pointer`}
                              required
                            >
                              <option value="">Área de atuação principal...</option>
                              {[...allSpecialties]
                                .sort((a, b) => a.label.localeCompare(b.label))
                                .map((spec) => (
                                  <option key={spec.id} value={spec.id}>
                                    {spec.label}
                                  </option>
                                ))}
                            </select>
                            {renderFieldStatusIcon('category')}
                          </div>
                          {renderFieldMessage('category')}
                        </div>

                        <p className="text-[9px] text-slate-500 uppercase font-black tracking-widest px-2">
                          * Você poderá adicionar mais categorias depois.
                        </p>
                      </div>
                    )}

                    {type === 'resident' && (
                      <div className="space-y-3">
                        <div ref={condoSearchRef}>
  <div className="relative group">
    <Building2 className="absolute left-4 top-3.5 text-slate-500 group-focus-within:text-blue-500 transition-colors" size={18} />
    <input
      type="text"
      placeholder="Digite o nome do seu condomínio..."
      value={condoSearch}
      onFocus={() => setShowCondoResults(true)}
      onBlur={() => setFieldTouched('condoSearch')}
      onChange={(e) => {
        setCondoSearch(e.target.value);
        setCondoId('');
        setShowCondoResults(true);
      }}
      className={`${getInputStateClasses('condoSearch')} pl-11 pr-12 py-3.5`}
      required={!isLogin}
    />
    {renderFieldStatusIcon('condoSearch')}

    {showCondoResults && condoSearch.length > 0 && (
      <div className="absolute z-[100] w-full mt-2 bg-slate-900/95 border border-slate-700 rounded-2xl shadow-2xl max-h-56 overflow-y-auto custom-scrollbar backdrop-blur-md">
        {filteredCondos.length > 0 ? (
          filteredCondos.map((c) => (
            <button
              type="button"
              key={c.id}
              onClick={() => {
                setCondoId(c.id);
                setCondoSearch(c.name);
                setShowCondoResults(false);
                setFieldTouched('condoSearch');
              }}
              className={`w-full text-left px-4 py-3 border-b border-white/5 last:border-0 transition-colors hover:bg-blue-600/15 ${
                condoId === c.id ? 'bg-blue-600/20' : ''
              }`}
            >
              <div className="text-sm font-bold text-white">{c.name}</div>
              <div className="text-[11px] text-slate-400">
                {c.neighborhood || 'Bairro não informado'}
              </div>
            </button>
          ))
        ) : (
          <div className="p-3 text-slate-500 text-xs italic">
            Nenhum condomínio encontrado...
          </div>
        )}
      </div>
    )}
  </div>

  {condoId && (
    <p className="mt-1.5 text-[11px] text-emerald-400 px-1">
      Condomínio selecionado com sucesso.
    </p>
  )}

  {!condoId && renderFieldMessage('condoSearch')}
</div>

                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <div className="relative">
                              <input
                                type="text"
                                placeholder="Bloco"
                                value={block}
                                onChange={(e) => setBlock(e.target.value)}
                                onBlur={() => setFieldTouched('block')}
                                className={`${getInputStateClasses('block')} pr-12 py-3.5 px-4 text-center`}
                                required={!isLogin}
                              />
                              {renderFieldStatusIcon('block')}
                            </div>
                            {renderFieldMessage('block')}
                          </div>

                          <div>
                            <div className="relative">
                              <input
                                type="text"
                                placeholder="Apto/Unid"
                                value={unit}
                                onChange={(e) => setUnit(e.target.value)}
                                onBlur={() => setFieldTouched('unit')}
                                className={`${getInputStateClasses('unit')} pr-12 py-3.5 px-4 text-center`}
                                required={!isLogin}
                              />
                              {renderFieldStatusIcon('unit')}
                            </div>
                            {renderFieldMessage('unit')}
                          </div>
                        </div>
                      </div>
                    )}

                    <div className="grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => setSignupStep(1)}
                        className="w-full py-4 text-xs font-black uppercase tracking-[0.2em] text-slate-200 rounded-2xl bg-slate-900/80 border border-slate-700 hover:bg-slate-800 transition-all duration-300"
                      >
                        Voltar
                      </button>

                      <button
                        type="submit"
                        disabled={loading || !canFinishStep2}
                        className={`w-full py-4 text-xs font-black uppercase tracking-[0.2em] rounded-2xl flex items-center justify-center gap-3 transition-all duration-300 ${
                          canFinishStep2 && !loading
                            ? 'text-white bg-gradient-to-r from-blue-600 via-blue-500 to-indigo-600 hover:from-blue-500 hover:via-blue-400 hover:to-indigo-500 shadow-xl shadow-blue-600/30 hover:shadow-blue-500/40 hover:-translate-y-[2px] active:scale-[0.98]'
                            : 'text-slate-500 bg-slate-800/70 border border-slate-700 cursor-not-allowed'
                        }`}
                      >
                        {loading ? <Loader2 className="animate-spin" /> : 'Finalizar cadastro'}
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </form>

            <div className="px-1">
  <p className="text-[10px] text-slate-500 text-center font-medium">
    🔒 Seus dados são protegidos e verificados pela plataforma.
  </p>
</div>

            <div className="mt-5 space-y-4">
              <div className="relative flex items-center justify-center">
                <div className="w-full h-[1px] bg-slate-800"></div>
                <span className="absolute bg-[#020617] px-4 text-[9px] font-black text-slate-600 uppercase tracking-[0.28em]">
                  Ou continue com
                </span>
              </div>

              <button
                type="button"
                onClick={handleGoogleAuth}
                disabled={loading}
                className="w-full py-3.5 rounded-2xl border border-slate-800 bg-slate-900/40 hover:bg-slate-900 hover:border-slate-600 text-white font-bold transition-all flex items-center justify-center gap-3 active:scale-[0.98] group disabled:opacity-70 disabled:cursor-not-allowed"
              >
                <svg className="w-5 h-5 group-hover:scale-110 transition-transform" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.66l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                </svg>

                <span className="text-[11px] uppercase tracking-[0.2em]">Continuar com Google</span>
              </button>
            </div>
          </div>
        </div>

        {showSuccessModal && (
          <div className="fixed inset-0 z-[999] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
            <div className="bg-slate-900 border border-slate-700 rounded-3xl p-8 w-full max-w-md text-center shadow-2xl">
              <div className="w-20 h-20 mx-auto mb-6 flex items-center justify-center rounded-full bg-emerald-500/20">
                <CheckCircle2 className="text-emerald-400" size={40} />
              </div>

              <h3 className="text-2xl font-bold text-white mb-2">
                Cadastro enviado!
              </h3>

              <p className="text-slate-400 text-sm leading-relaxed mb-6">
                Seu cadastro foi recebido e está em análise pela equipe do Condomus.
                Assim que for aprovado você poderá acessar a plataforma normalmente.
              </p>

              <button
                onClick={() => {
                  setShowSuccessModal(false);
                  setIsLogin(true);
                  resetSignupFlow();
                }}
                className="w-full py-3 rounded-xl font-bold text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 transition-all"
              >
                Voltar para login
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default AccessPortal;