import { 
  collection, 
  doc, 
  getDoc, 
  getDocs, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  query, 
  where, 
  orderBy, 
  onSnapshot,
  Timestamp,
  setDoc,
  serverTimestamp,
  getDocFromServer
} from 'firebase/firestore';
import { initializeApp, deleteApp } from 'firebase/app';
import { 
  getAuth,
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  GoogleAuthProvider, 
  signInWithPopup,
  sendPasswordResetEmail
} from 'firebase/auth';
import { auth, db, firebaseConfig } from '../firebase';
import { whatsappService } from './whatsapp.service';
import { 
  Usuario, 
  Cliente, 
  Unidade, 
  Tecnico, 
  Equipamento, 
  Chamado, 
  EquipamentoCliente, 
  Proposta, 
  Meta, 
  Lead, 
  AcaoComercial, 
  MotivoPerda, 
  AgendaComercial,
  Produto,
  ConfiguracaoEmpresa,
  Conversation,
  ChatMessage,
  WhatsAppConfig,
  WhatsAppTemplate,
  Reminder,
  Notification
} from '../types';

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId: string | undefined;
    email: string | null | undefined;
    emailVerified: boolean | undefined;
    isAnonymous: boolean | undefined;
    tenantId: string | null | undefined;
    providerInfo: {
      providerId: string;
      displayName: string | null;
      email: string | null;
      photoUrl: string | null;
    }[];
  }
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData.map(provider => ({
        providerId: provider.providerId,
        displayName: provider.displayName,
        email: provider.email,
        photoUrl: provider.photoURL
      })) || []
    },
    operationType,
    path
  }
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Helper to convert Firestore data to app types
const mapDoc = (doc: any) => {
  const data = doc.data();
  const mapped: any = { id: doc.id, ...data };
  
  const dateFields = [
    'createdAt', 'updatedAt', 'data', 'dataEnvio', 'dataAprovacao', 
    'dataFechamento', 'dataInstalacao', 'contratoInicio', 'contratoVencimento'
  ];

  dateFields.forEach(field => {
    if (data[field]) {
      mapped[field] = data[field].toDate?.()?.toISOString() || data[field];
    }
  });

  return mapped;
};

// Helper to sanitize data before sending to Firestore
const sanitizeData = (data: any): any => {
  if (data === null || data === undefined) return data;
  
  if (Array.isArray(data)) {
    return data
      .map(item => sanitizeData(item))
      .filter(item => item !== undefined);
  }
  
  // Check if it's a plain object (not a Date, not a Firestore FieldValue/Timestamp)
  if (typeof data === 'object' && (data.constructor === Object || data.constructor === undefined)) {
    const sanitized: any = {};
    
    Object.keys(data).forEach(key => {
      // Skip metadata fields at any level if they are null/undefined
      if (key === 'id' || key === 'createdAt' || key === 'updatedAt') return;
      
      const value = data[key];
      const sanitizedValue = sanitizeData(value);
      if (sanitizedValue !== undefined) {
        sanitized[key] = sanitizedValue;
      }
    });
    return sanitized;
  }
  
  return data;
};

export const databaseService = {
  // Auth
  async signInWithEmail(email: string, password: string) {
    try {
      const result = await signInWithEmailAndPassword(auth, email, password);
      return result.user;
    } catch (error) {
      console.error('Error signing in:', error);
      throw error;
    }
  },

  async signUpWithEmail(email: string, password: string, nome: string) {
    try {
      const result = await createUserWithEmailAndPassword(auth, email, password);
      await this.syncProfile(result.user, nome);
      return result.user;
    } catch (error) {
      console.error('Error signing up:', error);
      throw error;
    }
  },

  async signInWithGoogle() {
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      await this.syncProfile(result.user);
      return result.user;
    } catch (error) {
      console.error('Error signing in with Google:', error);
      throw error;
    }
  },

  async signOut() {
    try {
      await signOut(auth);
    } catch (error) {
      console.error('Error signing out:', error);
      throw error;
    }
  },

  onAuthStateChange(callback: (user: any) => void) {
    return auth.onAuthStateChanged(callback);
  },

  async syncProfile(user: any, nome?: string) {
    // 1. First check if a document exists with the UID
    const userDocRef = doc(db, 'usuarios', user.uid);
    const snap = await getDoc(userDocRef);
    
    if (snap.exists()) {
      const existingUser = mapDoc(snap) as Usuario;
      
      // If client role, try to find and link clienteId if not already set
      if (existingUser.role === 'cliente' && !existingUser.clienteId) {
        const q = query(collection(db, 'clientes'), where('usuarioId', '==', user.uid));
        const clientSnap = await getDocs(q);
        if (!clientSnap.empty) {
          const clienteId = clientSnap.docs[0].id;
          await updateDoc(userDocRef, { clienteId, updatedAt: serverTimestamp() });
          existingUser.clienteId = clienteId;
        }
      }

      // Force update role for admins if needed
      if ((user.email === 'Tercariol92@gmail.com' || user.email === 'jefferson@mundotechsolucoes.com.br') && existingUser.role !== 'admin') {
        await updateDoc(userDocRef, { role: 'admin', updatedAt: serverTimestamp() });
        return { ...existingUser, role: 'admin' };
      }
      return existingUser;
    }

    // 2. If not found by UID, check if there's a pre-registered user with this email
    const q = query(collection(db, 'usuarios'), where('email', '==', user.email));
    const querySnap = await getDocs(q);

    if (!querySnap.empty) {
      const existingDoc = querySnap.docs[0];
      const existingData = existingDoc.data();
      
      // Create a new document with the UID and delete the old one (or just update the old one if we want to keep the ID, but it's better to use UID as ID)
      const newUser: Usuario = {
        ...existingData,
        id: user.uid,
        updatedAt: new Date().toISOString()
      } as Usuario;

      await setDoc(userDocRef, {
        ...sanitizeData(newUser),
        updatedAt: serverTimestamp()
      });

      // Delete the old pre-registered document if it had a different ID
      if (existingDoc.id !== user.uid) {
        await deleteDoc(existingDoc.ref);
      }

      return newUser;
    }

    // 3. If still not found, create a new profile
    const newUser: Usuario = {
      id: user.uid,
      nome: nome || user.displayName || user.email?.split('@')[0] || 'Usuário',
      email: user.email || '',
      role: (user.email === 'Tercariol92@gmail.com' || user.email === 'jefferson@mundotechsolucoes.com.br') ? 'admin' : 'cliente',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    // If new user is a client, try to find a matching Cliente record by email or usuarioId
    if (newUser.role === 'cliente') {
      const q = query(collection(db, 'clientes'), where('emailPrincipal', '==', newUser.email));
      const clientSnap = await getDocs(q);
      if (!clientSnap.empty) {
        newUser.clienteId = clientSnap.docs[0].id;
        // Also update the Cliente record to point to this usuarioId if it doesn't already
        if (!clientSnap.docs[0].data().usuarioId) {
          await updateDoc(doc(db, 'clientes', newUser.clienteId), { usuarioId: newUser.id });
        }
      }
    }

    await setDoc(userDocRef, {
      ...newUser,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
    return newUser;
  },

  // Usuários
  async getUsuario(id: string) {
    try {
      const snap = await getDoc(doc(db, 'usuarios', id));
      if (!snap.exists()) return null;
      return mapDoc(snap) as Usuario;
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, `usuarios/${id}`);
    }
  },

  async getUsuarios() {
    try {
      const snap = await getDocs(query(collection(db, 'usuarios'), orderBy('nome')));
      return snap.docs.map(mapDoc) as Usuario[];
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'usuarios');
    }
  },

  async createUsuario(usuario: Omit<Usuario, 'id' | 'createdAt' | 'updatedAt'>) {
    try {
      const sanitized = sanitizeData(usuario);
      const docRef = await addDoc(collection(db, 'usuarios'), {
        ...sanitized,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
      return { id: docRef.id, ...usuario };
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'usuarios');
    }
  },

  async adminCreateUser(email: string, password: string, userData: Omit<Usuario, 'id' | 'createdAt' | 'updatedAt'>) {
    // Create a secondary app instance to create the user without signing out the admin
    const secondaryApp = initializeApp(firebaseConfig, "SecondaryAdminApp");
    const secondaryAuth = getAuth(secondaryApp);
    
    try {
      // 1. Create the user in Firebase Auth
      const userCredential = await createUserWithEmailAndPassword(secondaryAuth, email, password);
      const uid = userCredential.user.uid;
      
      // 2. Create the profile in Firestore using the main app's db instance
      const sanitized = sanitizeData(userData);
      await setDoc(doc(db, 'usuarios', uid), {
        ...sanitized,
        id: uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
      
      // 3. Sign out of the secondary app and delete it
      await signOut(secondaryAuth);
      await deleteApp(secondaryApp);
      
      return { id: uid, ...userData };
    } catch (error) {
      // Clean up secondary app if it exists
      try { await deleteApp(secondaryApp); } catch (e) {}
      console.error('Error in adminCreateUser:', error);
      throw error;
    }
  },

  async resetUserPassword(email: string) {
    try {
      await sendPasswordResetEmail(auth, email);
    } catch (error) {
      console.error('Error sending password reset email:', error);
      throw error;
    }
  },

  async updateUsuario(id: string, usuario: Partial<Usuario>) {
    try {
      const sanitized = sanitizeData(usuario);
      const docRef = doc(db, 'usuarios', id);
      await updateDoc(docRef, {
        ...sanitized,
        updatedAt: serverTimestamp()
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `usuarios/${id}`);
    }
  },

  async deleteUsuario(id: string) {
    try {
      await deleteDoc(doc(db, 'usuarios', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `usuarios/${id}`);
    }
  },

  // Leads
  async getLeads() {
    try {
      const snap = await getDocs(query(collection(db, 'leads'), orderBy('createdAt', 'desc')));
      return snap.docs.map(mapDoc) as Lead[];
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'leads');
    }
  },

  async createLead(lead: Omit<Lead, 'id' | 'createdAt' | 'updatedAt'>) {
    try {
      const sanitized = sanitizeData(lead);
      const docRef = await addDoc(collection(db, 'leads'), {
        ...sanitized,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
      return { id: docRef.id, ...lead };
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'leads');
    }
  },

  async updateLead(id: string, lead: Partial<Lead>) {
    try {
      const sanitized = sanitizeData(lead);
      const docRef = doc(db, 'leads', id);
      const updateData: any = {
        ...sanitized,
        updatedAt: serverTimestamp()
      };

      if (lead.status === 'Fechado') {
        updateData.dataFechamento = new Date().toISOString();
      }

      await updateDoc(docRef, updateData);

      // If status is "Fechado", create a client
      if (lead.status === 'Fechado') {
        const leadSnap = await getDoc(docRef);
        if (leadSnap.exists()) {
          const leadData = leadSnap.data() as Lead;
          await this.convertLeadToCliente(leadData);
        }
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `leads/${id}`);
    }
  },

  async convertLeadToCliente(leadData: Lead) {
    // Check if client already exists for this lead to avoid duplicates
    const clientsRef = collection(db, 'clientes');
    const q = query(clientsRef, where('nomeFantasia', '==', leadData.empresa || leadData.nome));
    const clientSnap = await getDocs(q);
    
    if (clientSnap.empty) {
      return await this.createCliente({
        nomeFantasia: leadData.empresa || leadData.nome,
        razaoSocial: leadData.empresa || leadData.nome,
        responsavelNome: leadData.nome,
        emailPrincipal: leadData.email || '',
        celularWhatsapp: leadData.whatsapp || leadData.telefone || '',
        status: 'Ativo',
        origemLead: leadData.origem || 'Conversão de Lead',
        vendedorResponsavel: leadData.responsavelId || '',
        usuarioId: leadData.responsavelId || '',
        integraSenior: false,
        integraTotvs: false,
        integraSecullum: false,
        tipoPessoa: 'Jurídica',
        cnpj: '',
        rua: '',
        numero: '',
        bairro: '',
        cidade: leadData.cidade || '',
        estado: leadData.estado || 'SP',
        cep: '',
        telefoneFixo: leadData.telefone || '',
        pais: 'Brasil',
        possuiContrato: false,
        suporteAtivo: false,
        usaEquipamento: false,
        equipamentoQuantidade: 0,
        possuiCatraca: false,
        possuiFacial: false,
        possuiPonto: false,
        usaSoftware: false,
        inadimplente: false,
        observacoesComerciais: 'Convertido automaticamente a partir de lead fechado.'
      });
    }
    return mapDoc(clientSnap.docs[0]) as Cliente;
  },

  async deleteLead(id: string) {
    try {
      await deleteDoc(doc(db, 'leads', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `leads/${id}`);
    }
  },

  // Ações Comerciais
  async getAcoesComerciais(leadId?: string, clienteId?: string) {
    try {
      let q = query(collection(db, 'acoes_comerciais'), orderBy('data', 'desc'));
      if (leadId) q = query(q, where('leadId', '==', leadId));
      if (clienteId) q = query(q, where('clienteId', '==', clienteId));
      
      const snap = await getDocs(q);
      return snap.docs.map(mapDoc) as AcaoComercial[];
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'acoes_comerciais');
    }
  },

  async createAcaoComercial(acao: Omit<AcaoComercial, 'id' | 'createdAt'>) {
    try {
      const sanitized = sanitizeData(acao);
      const docRef = await addDoc(collection(db, 'acoes_comerciais'), {
        ...sanitized,
        createdAt: serverTimestamp()
      });
      return { id: docRef.id, ...acao };
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'acoes_comerciais');
    }
  },

  // Motivos de Perda
  async getMotivosPerda() {
    try {
      const snap = await getDocs(query(collection(db, 'motivos_perda'), orderBy('descricao')));
      return snap.docs.map(mapDoc) as MotivoPerda[];
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'motivos_perda');
    }
  },

  // Agenda Comercial
  async getAgendaComercial() {
    try {
      const snap = await getDocs(query(collection(db, 'agenda_comercial'), orderBy('data')));
      return snap.docs.map(mapDoc) as AgendaComercial[];
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'agenda_comercial');
    }
  },

  async createAgendaTask(task: Omit<AgendaComercial, 'id' | 'createdAt' | 'updatedAt'>) {
    try {
      const sanitized = sanitizeData(task);
      const docRef = await addDoc(collection(db, 'agenda_comercial'), {
        ...sanitized,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
      return { id: docRef.id, ...task };
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'agenda_comercial');
    }
  },

  // Clientes
  async getClientes() {
    try {
      const snap = await getDocs(query(collection(db, 'clientes'), orderBy('nomeFantasia')));
      return snap.docs.map(mapDoc) as Cliente[];
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'clientes');
    }
  },

  async getClienteById(id: string) {
    try {
      const docRef = doc(db, 'clientes', id);
      const snap = await getDoc(docRef);
      if (snap.exists()) {
        return mapDoc(snap) as Cliente;
      }
      return null;
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, `clientes/${id}`);
    }
  },

  async createCliente(cliente: Omit<Cliente, 'id' | 'createdAt' | 'updatedAt'>) {
    try {
      const sanitized = sanitizeData(cliente);
      const docRef = await addDoc(collection(db, 'clientes'), {
        ...sanitized,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
      return { id: docRef.id, ...cliente };
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'clientes');
    }
  },

  async updateCliente(id: string, cliente: Partial<Cliente>) {
    try {
      const sanitized = sanitizeData(cliente);
      const docRef = doc(db, 'clientes', id);
      await updateDoc(docRef, {
        ...sanitized,
        updatedAt: serverTimestamp()
      });
      return { id, ...cliente };
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `clientes/${id}`);
    }
  },

  async deleteCliente(id: string) {
    try {
      await deleteDoc(doc(db, 'clientes', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `clientes/${id}`);
    }
  },

  // Equipamentos do Cliente
  async getEquipamentosCliente(clienteId?: string) {
    try {
      let q;
      if (clienteId) {
        q = query(collection(db, 'equipamentos_cliente'), where('clienteId', '==', clienteId), orderBy('createdAt', 'desc'));
      } else {
        q = query(collection(db, 'equipamentos_cliente'), orderBy('createdAt', 'desc'));
      }
      
      const snap = await getDocs(q);
      return snap.docs.map(mapDoc) as EquipamentoCliente[];
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'equipamentos_cliente');
    }
  },

  async getEquipamentoClienteById(id: string) {
    try {
      const docRef = doc(db, 'equipamentos_cliente', id);
      const snap = await getDoc(docRef);
      if (snap.exists()) {
        return mapDoc(snap) as EquipamentoCliente;
      }
      return null;
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, `equipamentos_cliente/${id}`);
    }
  },

  async createEquipamentoCliente(equipamento: Omit<EquipamentoCliente, 'id' | 'createdAt' | 'updatedAt'>) {
    try {
      const sanitized = sanitizeData(equipamento);
      const docRef = await addDoc(collection(db, 'equipamentos_cliente'), {
        ...sanitized,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
      return { id: docRef.id, ...equipamento };
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'equipamentos_cliente');
    }
  },

  async deleteEquipamentoCliente(id: string) {
    try {
      await deleteDoc(doc(db, 'equipamentos_cliente', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `equipamentos_cliente/${id}`);
    }
  },

  // Atendimento (WhatsApp)
  onConversationsChange(callback: (conversations: Conversation[]) => void) {
    const q = query(collection(db, 'conversations'), orderBy('lastMessageAt', 'desc'));
    return onSnapshot(q, async (snap) => {
      const conversations = snap.docs.map(mapDoc) as Conversation[];
      
      // Enrich with joins
      const enriched = await Promise.all(conversations.map(async (conv) => {
        const [client, lead, ticket] = await Promise.all([
          conv.clientId ? this.getClienteById(conv.clientId) : Promise.resolve(null),
          conv.leadId ? this.getLeadById(conv.leadId) : Promise.resolve(null),
          conv.ticketId ? this.getChamadoById(conv.ticketId) : Promise.resolve(null)
        ]);
        return {
          ...conv,
          client: client || undefined,
          lead: lead || undefined,
          ticket: ticket || undefined
        };
      }));
      
      callback(enriched);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'conversations');
    });
  },

  onMessagesChange(conversationId: string, callback: (messages: ChatMessage[]) => void) {
    const q = query(
      collection(db, 'conversations', conversationId, 'messages'), 
      orderBy('timestamp', 'asc')
    );
    return onSnapshot(q, (snap) => {
      callback(snap.docs.map(mapDoc) as ChatMessage[]);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, `conversations/${conversationId}/messages`);
    });
  },

  async sendMessage(conversationId: string, message: Omit<ChatMessage, 'id' | 'timestamp' | 'status'>) {
    try {
      const msgData = {
        ...sanitizeData(message),
        conversationId,
        status: 'sent',
        timestamp: serverTimestamp()
      };
      
      const docRef = await addDoc(collection(db, 'conversations', conversationId, 'messages'), msgData);
      
      // Update conversation last message
      await updateDoc(doc(db, 'conversations', conversationId), {
        lastMessageAt: serverTimestamp(),
        lastMessageBody: message.body || (message.type === 'image' ? '📷 Imagem' : '📎 Arquivo'),
        updatedAt: serverTimestamp()
      });
      
      return { id: docRef.id, ...msgData };
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `conversations/${conversationId}/messages`);
    }
  },

  async updateConversation(id: string, data: Partial<Conversation>) {
    try {
      const sanitized = sanitizeData(data);
      await updateDoc(doc(db, 'conversations', id), {
        ...sanitized,
        updatedAt: serverTimestamp()
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `conversations/${id}`);
    }
  },

  async getWhatsAppConfig() {
    try {
      const snap = await getDocs(collection(db, 'whatsapp_config'));
      if (snap.empty) return null;
      return mapDoc(snap.docs[0]) as WhatsAppConfig;
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, 'whatsapp_config');
    }
  },

  async getWhatsAppTemplates() {
    try {
      const snap = await getDocs(collection(db, 'whatsapp_templates'));
      return snap.docs.map(mapDoc) as WhatsAppTemplate[];
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'whatsapp_templates');
    }
  },

  async updateEquipamentoCliente(id: string, data: Partial<EquipamentoCliente>) {
    try {
      const sanitized = sanitizeData(data);
      const docRef = doc(db, 'equipamentos_cliente', id);
      await updateDoc(docRef, {
        ...sanitized,
        updatedAt: serverTimestamp()
      });
      return { id, ...data };
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `equipamentos_cliente/${id}`);
    }
  },

  // Unidades
  async getUnidades(clienteId?: string) {
    try {
      let q;
      if (clienteId) {
        q = query(collection(db, 'unidades'), where('clienteId', '==', clienteId), orderBy('nome'));
      } else {
        q = query(collection(db, 'unidades'), orderBy('nome'));
      }
      const snap = await getDocs(q);
      return snap.docs.map(mapDoc) as Unidade[];
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'unidades');
    }
  },

  async getUnidadeById(id: string) {
    try {
      const docRef = doc(db, 'unidades', id);
      const snap = await getDoc(docRef);
      if (snap.exists()) {
        return mapDoc(snap) as Unidade;
      }
      return null;
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, `unidades/${id}`);
    }
  },

  async createUnidade(unidade: Omit<Unidade, 'id' | 'createdAt' | 'updatedAt'>) {
    try {
      const sanitized = sanitizeData(unidade);
      const docRef = await addDoc(collection(db, 'unidades'), {
        ...sanitized,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
      return { id: docRef.id, ...unidade };
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'unidades');
    }
  },

  async updateUnidade(id: string, unidade: Partial<Unidade>) {
    try {
      const sanitized = sanitizeData(unidade);
      const docRef = doc(db, 'unidades', id);
      await updateDoc(docRef, {
        ...sanitized,
        updatedAt: serverTimestamp()
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `unidades/${id}`);
    }
  },

  async deleteUnidade(id: string) {
    try {
      await deleteDoc(doc(db, 'unidades', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `unidades/${id}`);
    }
  },

  // Equipamentos
  async getEquipamentos(unidadeId?: string) {
    try {
      let q = query(collection(db, 'equipamentos'), orderBy('nome'));
      if (unidadeId) q = query(q, where('unidadeId', '==', unidadeId));
      const snap = await getDocs(q);
      return snap.docs.map(mapDoc) as Equipamento[];
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'equipamentos');
    }
  },

  // Chamados
  async getChamados(clienteId?: string) {
    try {
      let q = query(collection(db, 'chamados'));
      if (clienteId) q = query(q, where('clienteId', '==', clienteId));
      
      const snap = await getDocs(q);
      let chamados = snap.docs.map(mapDoc) as Chamado[];

      // Sort in memory to avoid index requirement
      chamados.sort((a, b) => {
        const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        return dateB - dateA;
      });

      // Perform joins
      const enrichedChamados = await Promise.all(chamados.map(async (c) => {
        const [cliente, tecnico, unidade, equipamento] = await Promise.all([
          c.clienteId ? this.getClienteById(c.clienteId) : Promise.resolve(null),
          c.tecnicoId ? this.getTecnicoById(c.tecnicoId) : Promise.resolve(null),
          c.unidadeId ? this.getUnidadeById(c.unidadeId) : Promise.resolve(null),
          c.equipamentoClienteId ? this.getEquipamentoClienteById(c.equipamentoClienteId) : Promise.resolve(null)
        ]);
        return {
          ...c,
          cliente: cliente || undefined,
          tecnico: tecnico || undefined,
          unidade: unidade || undefined,
          equipamentoCliente: equipamento || undefined
        };
      }));

      return enrichedChamados;
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'chamados');
    }
  },

  async getChamadosByTecnico(tecnicoId: string) {
    try {
      const q = query(
        collection(db, 'chamados'), 
        where('tecnicoId', '==', tecnicoId)
      );
      const snap = await getDocs(q);
      let chamados = snap.docs.map(mapDoc) as Chamado[];

      // Sort in memory
      chamados.sort((a, b) => {
        const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        return dateB - dateA;
      });

      // Perform joins
      const enrichedChamados = await Promise.all(chamados.map(async (c) => {
        const [cliente, tecnico, unidade, equipamento] = await Promise.all([
          c.clienteId ? this.getClienteById(c.clienteId) : Promise.resolve(null),
          c.tecnicoId ? this.getTecnicoById(c.tecnicoId) : Promise.resolve(null),
          c.unidadeId ? this.getUnidadeById(c.unidadeId) : Promise.resolve(null),
          c.equipamentoClienteId ? this.getEquipamentoClienteById(c.equipamentoClienteId) : Promise.resolve(null)
        ]);
        return {
          ...c,
          cliente: cliente || undefined,
          tecnico: tecnico || undefined,
          unidade: unidade || undefined,
          equipamentoCliente: equipamento || undefined
        };
      }));

      return enrichedChamados;
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'chamados');
    }
  },

  async getChamadosByEquipamentoCliente(equipamentoClienteId: string) {
    try {
      const q = query(
        collection(db, 'chamados'), 
        where('equipamentoClienteId', '==', equipamentoClienteId)
      );
      const snap = await getDocs(q);
      let chamados = snap.docs.map(mapDoc) as Chamado[];

      // Sort in memory
      chamados.sort((a, b) => {
        const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        return dateB - dateA;
      });

      return chamados;
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'chamados');
    }
  },

  async getReminders(): Promise<Reminder[]> {
    try {
      const snap = await getDocs(collection(db, 'reminders'));
      return snap.docs.map(mapDoc) as Reminder[];
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'reminders');
      return [];
    }
  },

  async createReminder(reminder: Omit<Reminder, 'id' | 'createdAt'>): Promise<string | undefined> {
    try {
      const sanitized = sanitizeData(reminder);
      const docRef = await addDoc(collection(db, 'reminders'), {
        ...sanitized,
        createdAt: serverTimestamp()
      });
      return docRef.id;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'reminders');
    }
  },

  async updateReminder(id: string, reminder: Partial<Reminder>): Promise<void> {
    try {
      const sanitized = sanitizeData(reminder);
      await updateDoc(doc(db, 'reminders', id), sanitized);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `reminders/${id}`);
    }
  },

  async getNotifications(userId: string): Promise<Notification[]> {
    try {
      const q = query(collection(db, 'notifications'), where('userId', '==', userId), orderBy('createdAt', 'desc'));
      const snap = await getDocs(q);
      return snap.docs.map(mapDoc) as Notification[];
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'notifications');
      return [];
    }
  },

  async getChamadoById(id: string) {
    try {
      const docRef = doc(db, 'chamados', id);
      const snap = await getDoc(docRef);
      if (snap.exists()) {
        const c = mapDoc(snap) as Chamado;
        const [cliente, tecnico, unidade, equipamento] = await Promise.all([
          c.clienteId ? this.getClienteById(c.clienteId) : Promise.resolve(null),
          c.tecnicoId ? this.getTecnicoById(c.tecnicoId) : Promise.resolve(null),
          c.unidadeId ? this.getUnidadeById(c.unidadeId) : Promise.resolve(null),
          c.equipamentoClienteId ? this.getEquipamentoClienteById(c.equipamentoClienteId) : Promise.resolve(null)
        ]);
        return {
          ...c,
          cliente: cliente || undefined,
          tecnico: tecnico || undefined,
          unidade: unidade || undefined,
          equipamentoCliente: equipamento || undefined
        } as Chamado;
      }
      return null;
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, `chamados/${id}`);
    }
  },

  async createChamado(chamado: Omit<Chamado, 'id' | 'createdAt' | 'updatedAt' | 'cliente' | 'tecnico' | 'equipamentoCliente'>) {
    try {
      const sanitized = sanitizeData(chamado);
      const docRef = await addDoc(collection(db, 'chamados'), {
        ...sanitized,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
      const result = { id: docRef.id, ...chamado };

      // Trigger WhatsApp: Chamado Aberto
      if (chamado.clienteId) {
        this.getClienteById(chamado.clienteId).then(cliente => {
          if (cliente?.celularWhatsapp) {
            whatsappService.sendChamadoAberto(cliente.celularWhatsapp, cliente.nomeFantasia || 'Cliente');
          }
        });
      }

      return result;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'chamados');
    }
  },

  async updateChamado(id: string, chamado: Partial<Chamado>) {
    try {
      const sanitized = sanitizeData(chamado);
      const docRef = doc(db, 'chamados', id);
      await updateDoc(docRef, {
        ...sanitized,
        updatedAt: serverTimestamp()
      });

      // Trigger WhatsApp based on status change
      if (chamado.status || chamado.statusTecnico || chamado.dataInicioAtendimento) {
        this.getChamadoById(id).then(updatedTicket => {
          if (updatedTicket && updatedTicket.cliente?.celularWhatsapp) {
            const phone = updatedTicket.cliente.celularWhatsapp;
            const name = updatedTicket.cliente.nomeFantasia || 'Cliente';

            if (chamado.status === 'concluido') {
              whatsappService.sendAtendimentoFinalizado(phone, name);
            } else if (chamado.status === 'aguardando_cliente') {
              whatsappService.sendAguardandoRetorno(phone, name);
            } else if (chamado.statusTecnico === 'a_caminho') {
              whatsappService.sendTecnicoACaminho(phone, name, updatedTicket.tempoEstimado || 'em breve');
            }
            
            if (chamado.dataInicioAtendimento) {
              const date = new Date(chamado.dataInicioAtendimento);
              whatsappService.sendAtendimentoAgendado(
                phone, 
                name, 
                date.toLocaleDateString('pt-BR'), 
                date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
              );
            }
          }
        });
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `chamados/${id}`);
    }
  },

  // Propostas
  async deleteProposta(id: string): Promise<void> {
    try {
      await deleteDoc(doc(db, 'propostas', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `propostas/${id}`);
    }
  },

  async getPropostas() {
    try {
      const snap = await getDocs(query(collection(db, 'propostas'), orderBy('createdAt', 'desc')));
      return snap.docs.map(mapDoc) as Proposta[];
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'propostas');
    }
  },

  async createProposta(proposta: Omit<Proposta, 'id' | 'createdAt' | 'updatedAt' | 'cliente' | 'lead'>) {
    try {
      const sanitized = sanitizeData(proposta);
      const docRef = await addDoc(collection(db, 'propostas'), {
        ...sanitized,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
      return { id: docRef.id, ...proposta };
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'propostas');
    }
  },

  async getPropostaById(id: string) {
    try {
      const docRef = doc(db, 'propostas', id);
      const snap = await getDoc(docRef);
      if (snap.exists()) {
        return mapDoc(snap) as Proposta;
      }
      return null;
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, `propostas/${id}`);
    }
  },

  async updateProposta(id: string, proposta: Partial<Proposta>) {
    try {
      const sanitized = sanitizeData(proposta);
      const docRef = doc(db, 'propostas', id);
      
      const updateData: any = {
        ...sanitized,
        updatedAt: serverTimestamp()
      };

      if (proposta.status === 'Aprovado') {
        updateData.dataAprovacao = new Date().toISOString();
      }

      await updateDoc(docRef, updateData);

      // Se aprovado e for um Lead, converter em Cliente
      if (proposta.status === 'Aprovado') {
        const snap = await getDoc(docRef);
        if (snap.exists()) {
          const currentProposta = snap.data() as Proposta;
          if (currentProposta.leadId && !currentProposta.clienteId) {
            const leadRef = doc(db, 'leads', currentProposta.leadId);
            const leadSnap = await getDoc(leadRef);
            if (leadSnap.exists()) {
              const leadData = leadSnap.data() as Lead;
              const newCliente = await this.convertLeadToCliente(leadData);
              
              // Atualizar Proposta com o novo Cliente
              if (newCliente) {
                await updateDoc(docRef, {
                  clienteId: newCliente.id,
                  updatedAt: serverTimestamp()
                });
                
                // Atualizar Lead para Fechado
                await updateDoc(leadRef, {
                  status: 'Fechado',
                  updatedAt: serverTimestamp()
                });
              }
            }
          }
        }
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `propostas/${id}`);
    }
  },

  // Metas
  async getMetas() {
    try {
      const snap = await getDocs(query(collection(db, 'metas'), orderBy('ano', 'desc'), orderBy('mes', 'desc')));
      return snap.docs.map(mapDoc) as Meta[];
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'metas');
    }
  },

  // Técnicos
  async getTecnicos() {
    try {
      const snap = await getDocs(query(collection(db, 'tecnicos'), orderBy('nome')));
      return snap.docs.map(mapDoc) as Tecnico[];
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'tecnicos');
    }
  },

  async getTecnicoById(id: string) {
    try {
      const docRef = doc(db, 'tecnicos', id);
      const snap = await getDoc(docRef);
      if (snap.exists()) {
        return mapDoc(snap) as Tecnico;
      }
      return null;
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, `tecnicos/${id}`);
    }
  },

  async createTecnico(tecnico: Omit<Tecnico, 'id' | 'createdAt' | 'updatedAt'>) {
    try {
      const sanitized = sanitizeData(tecnico);
      const docRef = await addDoc(collection(db, 'tecnicos'), {
        ...sanitized,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
      return { id: docRef.id, ...tecnico };
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'tecnicos');
    }
  },

  async updateTecnico(id: string, tecnico: Partial<Tecnico>) {
    try {
      const sanitized = sanitizeData(tecnico);
      const docRef = doc(db, 'tecnicos', id);
      await updateDoc(docRef, {
        ...sanitized,
        updatedAt: serverTimestamp()
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `tecnicos/${id}`);
    }
  },

  async deleteTecnico(id: string) {
    try {
      await deleteDoc(doc(db, 'tecnicos', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `tecnicos/${id}`);
    }
  },

  // Produtos
  async getProdutos() {
    try {
      const snap = await getDocs(query(collection(db, 'produtos'), orderBy('nome')));
      return snap.docs.map(mapDoc) as Produto[];
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'produtos');
    }
  },

  async createProduto(produto: Omit<Produto, 'id' | 'createdAt' | 'updatedAt'>) {
    try {
      const sanitized = sanitizeData(produto);
      const docRef = await addDoc(collection(db, 'produtos'), {
        ...sanitized,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
      return { id: docRef.id, ...produto };
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'produtos');
    }
  },

  async updateProduto(id: string, produto: Partial<Produto>) {
    try {
      const sanitized = sanitizeData(produto);
      const docRef = doc(db, 'produtos', id);
      await updateDoc(docRef, {
        ...sanitized,
        updatedAt: serverTimestamp()
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `produtos/${id}`);
    }
  },

  async deleteProduto(id: string) {
    try {
      await deleteDoc(doc(db, 'produtos', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `produtos/${id}`);
    }
  },

  // Configuração da Empresa
  async getConfiguracaoEmpresa() {
    try {
      const docRef = doc(db, 'configuracoes', 'empresa');
      // Use getDocFromServer to bypass cache and ensure rules are checked correctly
      const snap = await getDocFromServer(docRef);
      if (snap.exists()) {
        return mapDoc(snap) as ConfiguracaoEmpresa;
      }
      return null;
    } catch (error) {
      console.error('Error in getConfiguracaoEmpresa:', error);
      handleFirestoreError(error, OperationType.GET, 'configuracoes/empresa');
    }
  },

  async updateConfiguracaoEmpresa(config: Partial<ConfiguracaoEmpresa>) {
    try {
      const sanitized = sanitizeData(config);
      const docRef = doc(db, 'configuracoes', 'empresa');
      await setDoc(docRef, {
        ...sanitized,
        updatedAt: serverTimestamp()
      }, { merge: true });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, 'configuracoes/empresa');
    }
  },

  // Customer Portal Specific Methods
  async getChamadosByCliente(clienteId: string) {
    try {
      const q = query(collection(db, 'chamados'), where('clienteId', '==', clienteId));
      const snap = await getDocs(q);
      const chamados = snap.docs.map(mapDoc) as Chamado[];
      
      // Sort in memory
      chamados.sort((a, b) => {
        const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        return dateB - dateA;
      });

      // Enrich with basic joins needed for portal
      return await Promise.all(chamados.map(async (c) => {
        const [unidade, equipamento, tecnico] = await Promise.all([
          c.unidadeId ? this.getUnidadeById(c.unidadeId) : Promise.resolve(null),
          c.equipamentoClienteId ? this.getEquipamentoClienteById(c.equipamentoClienteId) : Promise.resolve(null),
          c.tecnicoId ? this.getTecnicoById(c.tecnicoId) : Promise.resolve(null)
        ]);
        return {
          ...c,
          unidade: unidade || undefined,
          equipamentoCliente: equipamento || undefined,
          tecnico: tecnico || undefined
        };
      }));
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'chamados');
    }
  },

  async getEquipamentosByCliente(clienteId: string) {
    try {
      const q = query(collection(db, 'equipamentos_cliente'), where('clienteId', '==', clienteId));
      const snap = await getDocs(q);
      return snap.docs.map(mapDoc) as EquipamentoCliente[];
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'equipamentos_cliente');
    }
  },

  async getUnidadesByCliente(clienteId: string) {
    try {
      const q = query(collection(db, 'unidades'), where('clienteId', '==', clienteId));
      const snap = await getDocs(q);
      return snap.docs.map(mapDoc) as Unidade[];
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'unidades');
    }
  }
};
