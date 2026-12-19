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
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
  collection,
  doc,
  onSnapshot,
  addDoc,
  updateDoc,
  deleteDoc,
  increment,
  writeBatch,
} from "firebase/firestore";
import { firebaseConfig } from "./config.js";

// Vai até a casa pelo endereço e pega o porteiro (login) e o armário (dados).
const conexaoFirebase = initializeApp(firebaseConfig);
const porteiro = getAuth(conexaoFirebase);
// Cópia do armário guardada no aparelho: o catálogo abre sem internet, e o que for mudado
// offline é levado ao armário de verdade quando a conexão voltar. Vale para várias abas.
const armario = initializeFirestore(conexaoFirebase, {
  localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
});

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
