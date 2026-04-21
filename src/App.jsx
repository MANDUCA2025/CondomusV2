import React, { useState } from 'react';
import AccessPortal from './pages/AccessPortal';

function App() {
  const [userType, setUserType] = useState(null);
  const [userId, setUserId] = useState(null);

  const handleLogin = (type, uid) => {
    setUserType(type);
    setUserId(uid);
  };

  // Enquanto não estiver logado, mostra a tela de acesso
  if (!userType) {
    return <AccessPortal onLogin={handleLogin} />;
  }

  // TEMPORÁRIO:
  // depois nós trocamos isso pelo dashboard real de cada perfil
  return (
    <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center px-6">
      <div className="max-w-xl w-full rounded-3xl border border-white/10 bg-white/[0.04] p-8 text-center shadow-2xl">
        <h1 className="text-3xl font-black mb-4">Login realizado com sucesso</h1>
        <p className="text-slate-300 mb-2">
          <span className="font-bold text-white">Tipo de usuário:</span> {userType}
        </p>
        <p className="text-slate-300">
          <span className="font-bold text-white">UID:</span> {userId}
        </p>
      </div>
    </div>
  );
}

export default App;