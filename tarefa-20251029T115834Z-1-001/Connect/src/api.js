import { getFirestore, collection, getDocs, addDoc, doc, updateDoc, deleteDoc } from "firebase/firestore";
import { getApp, getApps, initializeApp } from "firebase/app";

let app;
try {
  app = getApps().length ? getApps()[0] : null;
} catch (e) {
  app = null;
}
const db = app ? getFirestore(app) : null;

const api = {

  get: async (path) => {
    if (!db) throw new Error("Firestore não inicializado.");
    if (path === "/clientes" || path === "clientes") {
      const snap = await getDocs(collection(db, "contatos"));
      const lista = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      return { data: lista };
    }

    throw new Error(`GET ${path} não suportado pelo adapter.`);
  },


  post: async (path, body) => {
    if (!db) throw new Error("Firestore não inicializado.");
    if (path === "/clientes" || path === "clientes") {
      const ref = await addDoc(collection(db, "contatos"), body);
      return { data: { id: ref.id, ...body } };
    }
    throw new Error(`POST ${path} não suportado pelo adapter.`);
  },

  put: async (path, body) => {
    if (!db) throw new Error("Firestore não inicializado.");
    const m = path.match(/\/?clientes\/(.+)/);
    if (m) {
      const id = m[1];
      const ref = doc(db, "contatos", id);
      await updateDoc(ref, body);
      return { data: { id, ...body } };
    }
    throw new Error(`PUT ${path} não suportado pelo adapter.`);
  },

  delete: async (path) => {
    if (!db) throw new Error("Firestore não inicializado.");
    const m = path.match(/\/?clientes\/(.+)/);
    if (m) {
      const id = m[1];
      await deleteDoc(doc(db, "contatos", id));
      return { data: { id } };
    }
    throw new Error(`DELETE ${path} não suportado pelo adapter.`);
  },
};

export default api;