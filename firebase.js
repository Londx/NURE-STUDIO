// firebase.js — Nure Studio (Auth + Firestore)
// Use no index.html assim: <script type="module" src="firebase.js"></script>

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getAnalytics } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-analytics.js";
import {
  getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword,
  signOut, onAuthStateChanged, updateProfile
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import {
  getFirestore, collection, addDoc, doc, getDoc, setDoc, deleteDoc, getDocs, query, where, serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

// 1) COLE AQUI o firebaseConfig do seu projeto
//    Console Firebase → Configurações do projeto (engrenagem) → Seus apps → app Web (</>)
const firebaseConfig = {
  apiKey: "AIzaSyB0hLho-9Zh1IZBNqWEunps1ZUEEudBUSk",
  authDomain: "nure-studio.firebaseapp.com",
  projectId: "nure-studio",
  storageBucket: "nure-studio.firebasestorage.app",
  messagingSenderId: "717812343325",
  appId: "1:717812343325:web:670512584032400974dcf4",
  measurementId: "G-GTECTQ3HRN"
};

const app = initializeApp(firebaseConfig);
try { getAnalytics(app); } catch (e) { /* analytics é opcional */ }
const auth = getAuth(app);
const db = getFirestore(app);

// Espera o Firebase restaurar a sessão (importante ao recarregar a página)
const ready = new Promise((res) => {
  const un = onAuthStateChanged(auth, (u) => { un(); res(u); });
});

// Modelos que pedem confirmação de presença (texto do botão no catálogo)
const RSVP = ["Confirmar presença", "Eu vou!"];

// Tradução dos erros mais comuns do Auth
function msgErro(e) {
  const m = {
    "auth/email-already-in-use": "Esse e-mail já está cadastrado.",
    "auth/invalid-credential": "E-mail ou senha incorretos.",
    "auth/wrong-password": "E-mail ou senha incorretos.",
    "auth/user-not-found": "E-mail ou senha incorretos.",
    "auth/weak-password": "A senha precisa ter pelo menos 6 caracteres.",
    "auth/invalid-email": "E-mail inválido.",
    "auth/too-many-requests": "Muitas tentativas. Tente novamente em instantes.",
    "permission-denied": "Sem permissão para essa operação."
  };
  return m[e && e.code] || "Algo deu errado. Tente novamente.";
}

// API simples para o resto do site usar: window.nureDB.*
window.nureDB = {
  msgErro,

  async cadastrar(nome, email, senha) {
    const c = await createUserWithEmailAndPassword(auth, email, senha);
    await updateProfile(c.user, { displayName: nome });
    await setDoc(doc(db, "usuarios", c.user.uid), {
      nome, email, criadoEm: serverTimestamp()
    });
    return { name: nome, email, uid: c.user.uid };
  },

  async entrar(email, senha) {
    const c = await signInWithEmailAndPassword(auth, email, senha);
    return {
      name: c.user.displayName || email.split("@")[0],
      email: c.user.email,
      uid: c.user.uid
    };
  },

  sair() { return signOut(auth); },

  // Pedido personalizado (exige login)
  async salvarPedido(o, metodo) {
    await ready;
    if (!auth.currentUser) throw Object.assign(new Error("login"), { code: "auth/no-user" });
    const rsvp = RSVP.includes(o.btn);

    // Convite público: qualquer pessoa com o link consegue abrir
    const conv = await addDoc(collection(db, "convites"), {
      uid: auth.currentUser.uid,
      modelo: o.p.n,
      categoria: o.p.c,
      emoji: o.e || "",
      nome: o.nm,
      titulo: o.tit,
      mensagem: o.msg,
      data: o.dt,
      fonte: o.ft || "",
      cor: o.ci || 0,
      rsvp,
      criadoEm: serverTimestamp()
    });

    const ped = await addDoc(collection(db, "pedidos"), {
      uid: auth.currentUser.uid,
      conviteId: conv.id,
      rsvp,
      email: auth.currentUser.email,
      modelo: o.p.n,
      categoria: o.p.c,
      preco: o.p.p,
      nome: o.nm,
      titulo: o.tit,
      mensagem: o.msg,
      data: o.dt,
      cor: o.cor,
      pagamento: metodo,
      status: "pago (demonstração)",
      criadoEm: serverTimestamp()
    });
    return { pedidoId: ped.id, conviteId: conv.id };
  },

  // Pedidos do usuário logado
  // Rascunhos: progresso da edição, salvo na conta da pessoa
  async salvarRascunho(d, id) {
    await ready;
    if (!auth.currentUser) throw Object.assign(new Error("login"), { code: "auth/no-user" });
    const dados = { ...d, uid: auth.currentUser.uid, atualizadoEm: serverTimestamp() };
    if (id) { await setDoc(doc(db, "rascunhos", id), dados); return id; }
    const ref = await addDoc(collection(db, "rascunhos"), dados);
    return ref.id;
  },

  async meusRascunhos() {
    await ready;
    if (!auth.currentUser) return [];
    const q = query(collection(db, "rascunhos"), where("uid", "==", auth.currentUser.uid));
    const snap = await getDocs(q);
    return snap.docs
      .map(d => ({ id: d.id, ...d.data() }))
      .sort((a, b) => (b.atualizadoEm?.seconds || 0) - (a.atualizadoEm?.seconds || 0));
  },

  async excluirRascunho(id) {
    await ready;
    return deleteDoc(doc(db, "rascunhos", id));
  },

  async meusPedidos() {
    await ready;
    if (!auth.currentUser) return [];
    const q = query(collection(db, "pedidos"), where("uid", "==", auth.currentUser.uid));
    const snap = await getDocs(q);
    return snap.docs
      .map(d => ({ id: d.id, ...d.data() }))
      .sort((a, b) => (b.criadoEm?.seconds || 0) - (a.criadoEm?.seconds || 0));
  },

  // Abre um convite pelo id (público, não precisa de login)
  async getConvite(id) {
    const s = await getDoc(doc(db, "convites", id));
    return s.exists() ? { id: s.id, ...s.data() } : null;
  },

  // Convidado confirma presença (público)
  confirmarPresenca(id, r) {
    return addDoc(collection(db, "convites", id, "rsvps"), {
      nome: r.nome,
      pessoas: r.pessoas,
      msg: r.msg || "",
      criadoEm: serverTimestamp()
    });
  },

  // Dono do convite vê quem confirmou
  async listarConfirmacoes(id) {
    await ready;
    const snap = await getDocs(collection(db, "convites", id, "rsvps"));
    return snap.docs
      .map(d => ({ id: d.id, ...d.data() }))
      .sort((a, b) => (a.criadoEm?.seconds || 0) - (b.criadoEm?.seconds || 0));
  },

  // Formulário "Projeto exclusivo" (visitante pode enviar, sem login)
  salvarProjeto(p) {
    return addDoc(collection(db, "projetos"), { ...p, criadoEm: serverTimestamp() });
  }
};

// Se a sessão do Firebase acabar, limpa o cache local do site
onAuthStateChanged(auth, (u) => {
  if (!u) { try { localStorage.removeItem("nure_user"); } catch (e) {} }
});