import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  StyleSheet,
  ScrollView,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  
} from "react-native";

import { initializeApp, getApps } from "firebase/app";
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
} from "firebase/auth";

import {
  getFirestore,
  collection,
  addDoc,
  getDocs,
} from "firebase/firestore";

import api from "./src/api"; 

const firebaseConfig = {
  apiKey: "AIzaSyBl8aDDFIZSviPDaqPzgicys8JAMNNoEVM",
  authDomain: "connect-91559.firebaseapp.com",
  projectId: "connect-91559",
  storageBucket: "connect-91559.firebasestorage.app",
  messagingSenderId: "279194264893",
  appId: "1:279194264893:web:797e4c893b550c3406d154"
};

console.log("APP CARREGOU ✅");


const app = !getApps().length ? initializeApp(firebaseConfig) : getApps()[0];
const auth = getAuth(app);
const db = getFirestore(app);

export default function App() {
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [usuarioLogado, setUsuarioLogado] = useState(null);
  const [usuariosCadastrados, setUsuariosCadastrados] = useState([]);

  const [contatos, setContatos] = useState([]);
  const [nomeContato, setNomeContato] = useState("");
  const [emailContato, setEmailContato] = useState("");
  const [telefoneContato, setTelefoneContato] = useState("");
  const [editandoId, setEditandoId] = useState(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (usuarioAtual) => {
      setUsuarioLogado(usuarioAtual);
      if (usuarioAtual) {
        buscarUsuarios();
        carregarContatos();
      }
    });
    return () => unsubscribe();
  }, []);

  const cadastrar = async () => {
    if (!email || !senha) return Alert.alert("Preencha todos os campos!");
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, senha);
      await addDoc(collection(db, "usuarios"), { email: cred.user.email });
      Alert.alert("Cadastro realizado!");
      setEmail("");
      setSenha("");
      buscarUsuarios();
    } catch (error) {
      Alert.alert("Erro", error.message);
    }
  };

  const login = async () => {
    if (!email || !senha) return Alert.alert("Preencha todos os campos!");
    try {
      await signInWithEmailAndPassword(auth, email, senha);
      Alert.alert("Login realizado!");
      setEmail("");
      setSenha("");
      carregarContatos();
    } catch (error) {
      Alert.alert("Erro no login", error.message);
    }
  };

  const sair = async () => {
    await signOut(auth);
    setUsuariosCadastrados([]);
    setContatos([]);
  };

  const buscarUsuarios = async () => {
    const snap = await getDocs(collection(db, "usuarios"));
    setUsuariosCadastrados(snap.docs.map((d) => d.data().email));
  };

  const carregarContatos = async () => {
    const resposta = await api.get("/clientes");
    setContatos(resposta.data);
  };

  const salvarContato = async () => {
    if (!nomeContato || !telefoneContato)
      return Alert.alert("Nome e telefone são obrigatórios.");

    if (editandoId) {
      await api.put(`/clientes/${editandoId}`, {
        nome: nomeContato,
        email: emailContato,
        telefone: telefoneContato,
      });
      Alert.alert("Contato alterado!");
    } else {
      await api.post("/clientes", {
        nome: nomeContato,
        email: emailContato,
        telefone: telefoneContato,
      });
      Alert.alert("Contato cadastrado!");
    }

    setNomeContato("");
    setEmailContato("");
    setTelefoneContato("");
    setEditandoId(null);
    carregarContatos();
  };

  const excluirContato = async (id) => {
    await api.delete(`/clientes/${id}`);
    Alert.alert("Contato removido.");
    carregarContatos();
  };

  const iniciarEdicao = (c) => {
    setEditandoId(c.id);
    setNomeContato(c.nome);
    setEmailContato(c.email);
    setTelefoneContato(c.telefone);
  };

  return (
    <KeyboardAvoidingView style={styles.wrap} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <View style={styles.container}>
        <Text style={styles.header}>Connect+</Text>

        {usuarioLogado ? (
          <>
            <Text style={styles.sub}>Logado como: {usuarioLogado.email}</Text>

            <TouchableOpacity style={styles.btnLogout} onPress={sair}>
              <Text style={styles.btnLogoutText}>Sair</Text>
            </TouchableOpacity>

            <Text style={styles.title}>Usuários cadastrados</Text>
            <ScrollView style={styles.box}>
              {usuariosCadastrados.map((u, i) => (
                <Text key={i} style={styles.item}>{u}</Text>
              ))}
            </ScrollView>

            <Text style={styles.title}>Contatos</Text>
            <FlatList
              data={contatos}
              keyExtractor={(i) => i.id}
              style={styles.lista}
              renderItem={({ item }) => (
                <View style={styles.line}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.name}>{item.nome}</Text>
                    <Text style={styles.desc}>{item.email}</Text>
                    <Text style={styles.desc}>{item.telefone}</Text>
                  </View>
                  <TouchableOpacity onPress={() => iniciarEdicao(item)} style={styles.smallBtn}>
                    <Text style={styles.smallBtnText}>Editar</Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => excluirContato(item.id)} style={[styles.smallBtn, { backgroundColor: "#f44" }]}>
                    <Text style={[styles.smallBtnText, { color: "#fff" }]}>Excluir</Text>
                  </TouchableOpacity>
                </View>
              )}
            />

            <Text style={styles.title}>{editandoId ? "Editar Contato" : "Novo Contato"}</Text>

            <TextInput style={styles.input} placeholder="Nome" value={nomeContato} onChangeText={setNomeContato} />
            <TextInput style={styles.input} placeholder="Email" value={emailContato} onChangeText={setEmailContato} />
            <TextInput style={styles.input} placeholder="Telefone" value={telefoneContato} onChangeText={setTelefoneContato} />

            <TouchableOpacity style={styles.btnPurple} onPress={salvarContato}>
              <Text style={styles.btnPurpleText}>{editandoId ? "Salvar Alteração" : "Cadastrar"}</Text>
            </TouchableOpacity>
          </>
        ) : (
          <>
            <TextInput style={styles.input} placeholder="Email" value={email} onChangeText={setEmail} />
            <TextInput style={styles.input} placeholder="Senha" secureTextEntry value={senha} onChangeText={setSenha} />

            <TouchableOpacity style={styles.btnPurple} onPress={login}>
              <Text style={styles.btnPurpleText}>Login</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.btnOutline} onPress={cadastrar}>
              <Text style={styles.btnOutlineText}>Criar Conta</Text>
            </TouchableOpacity>
          </>
        )}
      </View>
    </KeyboardAvoidingView>
  );
}

const PURPLE = "#8A4FFF";

const styles = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: "#fff" },
  container: { flex: 1, padding: 20, alignItems: "center" },
  header: { fontSize: 28, fontWeight: "700", color: PURPLE, marginBottom: 20 },
  sub: { color: "#333", marginBottom: 10 },
  title: { width: "100%", marginTop: 18, fontSize: 18, fontWeight: "700", color: PURPLE },
  box: { width: "100%", maxHeight: 90, backgroundColor: "#f8f4ff", borderRadius: 6, padding: 6, marginTop: 6 },
  item: { fontSize: 14, paddingVertical: 2 },
  input: { width: "100%", padding: 10, borderWidth: 1, borderColor: "#ccc", borderRadius: 6, marginTop: 10 },
  btnPurple: { backgroundColor: PURPLE, padding: 12, borderRadius: 8, width: "100%", marginTop: 12, alignItems: "center" },
  btnPurpleText: { color: "#fff", fontWeight: "700" },
  btnOutline: { padding: 12, borderColor: PURPLE, borderWidth: 2, borderRadius: 8, width: "100%", alignItems: "center", marginTop: 8 },
  btnOutlineText: { color: PURPLE, fontWeight: "700" },
  btnLogout: { backgroundColor: PURPLE, padding: 10, borderRadius: 8, width: "100%", marginBottom: 14, alignItems: "center" },
  btnLogoutText: { color: "#fff", fontWeight: "700" },
  lista: { width: "100%", maxHeight: 180, marginTop: 8 },
  line: { flexDirection: "row", padding: 10, borderBottomWidth: 1, borderColor: "#eee" },
  name: { fontWeight: "700" },
  desc: { fontSize: 13, color: "#555" },
  smallBtn: { backgroundColor: "#fff", borderColor: PURPLE, borderWidth: 2, padding: 6, borderRadius: 6, marginLeft: 6 },
  smallBtnText: { color: PURPLE, fontWeight: "700" },
});
