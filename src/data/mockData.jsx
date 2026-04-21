import React from 'react';
import { 
  Search, Zap, Droplets, BrickWall, PaintBucket, Wind, Hammer, 
  Key, BoxSelect, Layers, Sparkles, LifeBuoy, ShieldAlert, 
  Construction, ScanLine, Pipette, Baby, HeartHandshake, Dog, 
  BookOpen, Dumbbell, Scissors, Flame, Laptop, Wrench
} from 'lucide-react';

// ==========================================================================
// 1. CATEGORIAS TOTAIS (O Coração do Marketplace Condomus Pro)
// ==========================================================================
export const residentCategories = [
  { id: 'all', label: 'Todos', icon: <Search size={16}/> },
  
  // --- GRUPO: MANUTENÇÃO BRUTA (Foco B2B / Síndico + Morador) ---
  { id: 'eletrica', label: 'Elétrica', icon: <Zap size={16}/> },
  { id: 'hidraulica', label: 'Hidráulica', icon: <Droplets size={16}/> },
  { id: 'pedreiro', label: 'Pedreiro', icon: <BrickWall size={16}/> },
  { id: 'pintura', label: 'Pintura', icon: <PaintBucket size={16}/> },
  { id: 'climatizacao', label: 'Climatização', icon: <Wind size={16}/> },
  { id: 'marcenaria', label: 'Marcenaria', icon: <Hammer size={16}/> },
  { id: 'serralheria', label: 'Serralheria', icon: <Key size={16}/> },
  { id: 'vidracaria', label: 'Vidraçaria', icon: <BoxSelect size={16}/> },
  { id: 'gesso', label: 'Gesso/Drywall', icon: <Layers size={16}/> },
  { id: 'piscineiro', label: 'Piscineiro', icon: <LifeBuoy size={16}/> },
  { id: 'redes', label: 'Redes de Proteção', icon: <ShieldAlert size={16}/> },
  { id: 'reformas', label: 'Reformas Gerais', icon: <Construction size={16}/> },

  // --- GRUPO: SERVIÇOS DOMÉSTICOS (Foco Morador) ---
  { id: 'limpeza', label: 'Limpeza/Diarista', icon: <Sparkles size={16}/> },
  { id: 'marido_aluguel', label: 'Marido de Aluguel', icon: <Wrench size={16}/> },
  { id: 'impermeabilizacao', label: 'Impermeabilização', icon: <Pipette size={16}/> },
  
  // --- GRUPO: CUIDADOS E FAMÍLIA ---
  { id: 'baba', label: 'Babá', icon: <Baby size={16}/> },
  { id: 'cuidador', label: 'Cuidador de Idosos', icon: <HeartHandshake size={16}/> },
  { id: 'pet', label: 'Passeador/Pet Sitter', icon: <Dog size={16}/> },
  { id: 'professor', label: 'Aulas Particulares', icon: <BookOpen size={16}/> },

  // --- GRUPO: BEM-ESTAR E TECNOLOGIA ---
  { id: 'personal', label: 'Personal Trainer', icon: <Dumbbell size={16}/> },
  { id: 'beleza', label: 'Beleza/Estética', icon: <Scissors size={16}/> },
  { id: 'churrasqueiro', label: 'Churrasqueiro', icon: <Flame size={16}/> },
  { id: 'informatica', label: 'Técnico TI/Redes', icon: <Laptop size={16}/> },
  { id: 'seguranca_eletronica', label: 'Câmeras/Alarmes', icon: <ScanLine size={16}/> },
];

// ==========================================================================
// 2. PRESTADORES DE DEMONSTRAÇÃO (Variedade Real)
// ==========================================================================
export const initialResidentProviders = [
  { 
    id: "demo_1", 
    categories: ['eletrica', 'seguranca_eletronica'],
    company_name: "Volt & Security Engenharia", 
    name: "Carlos Silva", 
    rating: "4.9", 
    services_count: 154, 
    verified: true, 
    avatar_url: "https://images.unsplash.com/photo-1540344299620-3d5f1423f2c0?w=150", 
    cover_url: "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=800",
    description: "Engenheiro eletricista focado em automação predial e quadros de força.",
    phone: "5511999999999",
    plan_type: 'platinum'
  },
  { 
    id: "demo_2", 
    categories: ['personal', 'cuidador'],
    company_name: "BioFit Saúde", 
    name: "Juliana Mendes", 
    rating: "5.0", 
    services_count: 92, 
    verified: true, 
    avatar_url: "https://images.unsplash.com/photo-1594381898411-846e7d193883?w=150", 
    description: "Personal Trainer pós-graduada em reabilitação e cuidados com idosos.",
    phone: "5511988888888",
    plan_type: 'gold'
  },
  { 
    id: "demo_3", 
    categories: ['limpeza', 'marido_aluguel'],
    company_name: "Mão na Roda Services", 
    name: "Ricardo Neves", 
    rating: "4.7", 
    services_count: 210, 
    verified: true, 
    avatar_url: "https://images.unsplash.com/photo-1560250097-0b93528c311a?w=150", 
    description: "Pequenos reparos, montagem de móveis e limpeza pesada.",
    phone: "5511977777777",
    plan_type: 'bronze'
  },
  { 
    id: "demo_4", 
    categories: ['pet', 'baba'],
    company_name: "Cuidado Amigo", 
    name: "Ana Cláudia", 
    rating: "4.9", 
    services_count: 56, 
    verified: true, 
    avatar_url: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150", 
    description: "Amor e responsabilidade no cuidado com seus filhos e pets.",
    phone: "5511966666666",
    plan_type: 'gold'
  }
];

// ==========================================================================
// 3. ESTATÍSTICAS E PENDÊNCIAS
// ==========================================================================
export const initialPendingResidents = [
  { 
    id: "pending_res_1", 
    name: "Sindicato Teste", 
    email: "sindicoteste03@gmail.com",
    cpf: "000.000.000-00", 
    phone: "(11) 98888-7777", 
    block: "Torre Sul", 
    unit: "1502", 
    created_at: new Date().toISOString() 
  },
];

export const dashboardStats = {
  activeResidents: 312,
  pendingApprovals: 8,
  totalProviders: 145,
  verifiedB2B: 24
};