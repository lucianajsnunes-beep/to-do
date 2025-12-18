// ---------------------------
// Funções de Login / Registro
// ---------------------------

function registrar() {
  const username = document.getElementById("regUser").value.trim();
  const senha = document.getElementById("regpass").value.trim();
  const senha2 = document.getElementById("regpass2").value.trim();

  if (!username || !senha || !senha2) {
    alert("Preencha todos os campos!");
    return;
  }

  if (senha !== senha2) {
    alert("As senhas não coincidem!");
    return;
  }

  let usuarios = JSON.parse(localStorage.getItem("USUARIOS")) || {};

  if (usuarios[username]) {
    alert("Usuário já existe!");
    return;
  }

  usuarios[username] = senha;
  localStorage.setItem("USUARIOS", JSON.stringify(usuarios));
  localStorage.setItem("LOGADO", username);

  alert("Cadastro realizado com sucesso!");
  window.location.href = "/formulario/index.html";
}

function login() {
  const username = document.getElementById("loginUser").value.trim();
  const senha = document.getElementById("loginpass").value.trim();

  if (!username || !senha) {
    alert("Preencha todos os campos!");
    return;
  }

  let usuarios = JSON.parse(localStorage.getItem("USUARIOS")) || {};

  if (usuarios[username] && usuarios[username] === senha) {
    localStorage.setItem("LOGADO", username);
    alert("Login efetuado com sucesso!");
    window.location.href = "/Formulário/index.html";
  } else {
    alert("Usuário ou senha incorretos!");
  }
}

function logout() {
  localStorage.removeItem("LOGADO");
  window.location.href = "/login/index.html";
}

// Mostrar/esconder caixas
function showRegister() {
  document.getElementById("loginBox").classList.add("hidden");
  document.getElementById("registerBox").classList.remove("hidden");
}

function showlogin() {
  document.getElementById("registerBox").classList.add("hidden");
  document.getElementById("loginBox").classList.remove("hidden");
}

// Redirecionar se já estiver logado
document.addEventListener("DOMContentLoaded", () => {
  const userLogado = localStorage.getItem("LOGADO");
  if (userLogado) {
    window.location.href = "/formulario/index.html";
  }
});