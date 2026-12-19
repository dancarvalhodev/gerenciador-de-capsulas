// O único arquivo que conversa com o Firebase. Explicado em docs/firebase.md.
import { initializeApp } from "firebase/app";
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from "firebase/auth";
import {
  getFirestore,
  collection,
  doc,
  onSnapshot,
  addDoc,
  updateDoc,
  deleteDoc,
  setDoc,
  increment,
  writeBatch,
} from "firebase/firestore";
import { firebaseConfig } from "./config.js";

// Vai até a casa pelo endereço e pega o porteiro (login) e o armário (dados).
const conexaoFirebase = initializeApp(firebaseConfig);
const porteiro = getAuth(conexaoFirebase);
const armario = getFirestore(conexaoFirebase);

/* ---------- login (o porteiro) ---------- */

// Chama `quandoMudar` agora e sempre que alguém entra ou sai (null = ninguém logado).
// Devolve a função que para de observar.
export function observarLogin(quandoMudar) {
  return onAuthStateChanged(porteiro, quandoMudar);
}

// Abre a janelinha do Google.
export function entrarComGoogle() {
  return signInWithPopup(porteiro, new GoogleAuthProvider());
}

export function sairDaConta() {
  return signOut(porteiro);
}

/* ---------- preferências: a gaveta users/{idDoUsuario} ---------- */

// Chama `quandoMudar` com o conteúdo da gaveta, agora e a cada mudança.
// Devolve a função que para de observar.
export function observarPreferencias(idDoUsuario, quandoMudar, quandoFalhar) {
  const gaveta = doc(armario, "users", idDoUsuario);
  return onSnapshot(
    gaveta,
    (conteudo) => {
      quandoMudar(conteudo.data() || {}); // gaveta que ainda não existe = {}
    },
    quandoFalhar,
  );
}

// `merge: true` altera só os campos enviados e mantém o resto da gaveta.
export function salvarPreferencias(idDoUsuario, preferencias) {
  const gaveta = doc(armario, "users", idDoUsuario);
  return setDoc(gaveta, preferencias, { merge: true });
}

/* ---------- cápsulas: as fichas em users/{idDoUsuario}/capsulas ---------- */

// "Tire 1" em vez de "agora é 5": o armário faz a conta e nenhuma mudança se perde.
export function somarNoArmario(quantidade) {
  return increment(quantidade);
}

// Devolve as ações sobre as fichas da pessoa: observar, criar, atualizar, excluir e trocarTodas.
export function acessarCapsulasDoUsuario(idDoUsuario) {
  const pastaDeCapsulas = collection(armario, "users", idDoUsuario, "capsulas");

  // Chama `quandoMudar` com a lista de fichas, agora e a cada mudança.
  // Devolve a função que para de observar.
  function observar(quandoMudar, quandoFalhar) {
    return onSnapshot(
      pastaDeCapsulas,
      (pasta) => {
        // O id fica do lado de fora da ficha; aqui ele é juntado aos dados.
        const lista = pasta.docs.map((ficha) => ({ id: ficha.id, ...ficha.data() }));
        quandoMudar(lista);
      },
      quandoFalhar,
    );
  }

  function criar(dados) {
    return addDoc(pastaDeCapsulas, dados);
  }

  function atualizar(id, camposAlterados) {
    return updateDoc(doc(pastaDeCapsulas, id), camposAlterados);
  }

  function excluir(id) {
    return deleteDoc(doc(pastaDeCapsulas, id));
  }

  // Joga fora as fichas atuais e guarda as novas numa viagem só: ou tudo acontece, ou nada.
  function trocarTodas(idsAtuais, fichasNovas) {
    const lote = writeBatch(armario);
    for (const id of idsAtuais) {
      lote.delete(doc(pastaDeCapsulas, id));
    }
    for (const dados of fichasNovas) {
      lote.set(doc(pastaDeCapsulas), dados); // doc() sem id: o armário inventa um id novo
    }
    return lote.commit();
  }

  return { observar, criar, atualizar, excluir, trocarTodas };
}
