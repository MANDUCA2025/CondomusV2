// src/services/supabase.js
// 👻 ARQUIVO FANTASMA (Tapa-buraco)
// Serve apenas para o Vite não travar as telas antigas enquanto terminamos a migração para o Firebase.

export const supabase = {
  auth: {
    getUser: async () => ({ data: { user: null }, error: null }),
    signOut: async () => {}
  },
  from: (table) => ({
    select: () => ({
      eq: () => ({
        single: async () => ({ data: null, error: null }),
        order: () => ({ limit: async () => ({ data: [], error: null }) })
      }),
      or: () => ({
        order: async () => ({ data: [], error: null })
      }),
      order: async () => ({ data: [], error: null })
    }),
    insert: async () => ({ data: null, error: null }),
    update: () => ({ eq: async () => ({ data: null, error: null }) }),
    delete: () => ({ eq: async () => ({ data: null, error: null }) })
  })
};