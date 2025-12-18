// ---------------------------
// Funções de Tarefas (localStorage)
// ---------------------------

function getTarefas() {
  const tarefasJSON = localStorage.getItem("TAREFAS") || "[]";
  try {
    return JSON.parse(tarefasJSON);
  } catch (e) {
    console.error("Erro ao parsear TAREFAS:", e);
    return [];
  }
}

function saveTarefas(tarefas) {
  localStorage.setItem("TAREFAS", JSON.stringify(tarefas));
}

function adicionarTarefa(titulo, prioridade) {
  const tarefas = getTarefas();
  const novaTarefa = {
    id: Date.now(),
    titulo,
    prioridade,
    concluida: false
  };
  tarefas.push(novaTarefa);
  saveTarefas(tarefas);
  mostrarTarefas();
}

function removerTarefa(idTarefa) {
  const tarefas = getTarefas();
  const idx = tarefas.findIndex(t => t.id === idTarefa);
  if (idx === -1) return;
  tarefas.splice(idx, 1);
  saveTarefas(tarefas);
  mostrarTarefas();
}

function alternarConclusao(idTarefa) {
  const tarefas = getTarefas();
  const novas = tarefas.map(t => t.id === idTarefa ? {...t, concluida: !t.concluida} : t);
  saveTarefas(novas);
  mostrarTarefas();
}

// ---------------------------
// Mostrar tarefas no DOM
// ---------------------------

function mostrarTarefas() {
  const lista = document.getElementById("task-list");
  lista.innerHTML = "";

  const tarefas = getTarefas();

  if (tarefas.length === 0) {
    const vazio = document.createElement("li");
    vazio.textContent = "Nenhuma tarefa. Adicione a primeira!";
    vazio.style.opacity = "0.7";
    vazio.style.padding = "10px";
    lista.appendChild(vazio);
    return;
  }

  tarefas.forEach(tarefa => {
    const li = document.createElement("li");
    li.className = "task-item";
    if (tarefa.concluida) li.classList.add("concluida");
    li.dataset.id = tarefa.id;

    const tituloSpan = document.createElement("div");
    tituloSpan.className = "task-title";
    tituloSpan.textContent = `${tarefa.titulo} [${tarefa.prioridade}]`;

    const actions = document.createElement("div");
    actions.className = "task-actions";

    const btnConcluir = document.createElement("button");
    btnConcluir.className = "btn btn-concluir";
    btnConcluir.textContent = tarefa.concluida ? "Desfazer" : "Concluir";
    btnConcluir.addEventListener("click", () => alternarConclusao(tarefa.id));

    const btnRemover = document.createElement("button");
    btnRemover.className = "btn btn-remover";
    btnRemover.textContent = "Remover";
    btnRemover.addEventListener("click", () => {
      if (confirm(`Remover a tarefa: "${tarefa.titulo}" ?`)) removerTarefa(tarefa.id);
    });

    actions.appendChild(btnConcluir);
    actions.appendChild(btnRemover);
    li.appendChild(tituloSpan);
    li.appendChild(actions);
    lista.appendChild(li);
  });
}

// ---------------------------
// Fetch API externa
// ---------------------------

function fetchApiData() {
  const output = document.getElementById("api-output");
  output.textContent = "A carregar dados externos...";

  fetch("https://api.adviceslip.com/advice")
    .then(response => {
      if (!response.ok) throw new Error("Resposta da rede não ok");
      return response.json();
    })
    .then(data => {
      const texto = data?.slip?.advice || JSON.stringify(data);
      output.innerHTML = `<strong>Fato / Conselho:</strong> ${texto}`;
    })
    .catch(err => {
      console.error("Erro na fetch:", err);
      output.textContent = "Não foi possível carregar dados externos.";
    });
}

function fetchTempo(lat, lon) {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true`;

  fetch(url)
    .then(res => res.json())
    .then(data => {
      const temp = data.current_weather.temperature;
      document.getElementById("weather-output").textContent = `Temperatura: ${temp}°C`;
    })
    .catch(err => {
      console.error("Erro a obter tempo:", err);
      document.getElementById("weather-output").textContent = "Erro ao carregar dados meteorológicos.";
    });
}

// Exemplo: tempo de Lisboa
fetchTempo(38.72, -9.14);

  

// ---------------------------
// Exportar Tarefas
// ---------------------------

function exportarTarefasTxt() {
  const tarefas = getTarefas();
  if (!tarefas.length) { alert("Não há tarefas para exportar!"); return; }

  let conteudo = "RELATÓRIO DE TAREFAS\n======================\n\n";
  tarefas.forEach((t, i) => {
    conteudo += `${i+1}. ${t.titulo}\n   Prioridade: ${t.prioridade}\n   Estado: ${t.concluida ? "Concluída ✅" : "Pendente ⏳"}\n   ID: ${t.id}\n\n`;
  });
  conteudo += `Total: ${tarefas.length} tarefas\n`;
  conteudo += `Gerado em: ${new Date().toLocaleString()}\n`;

  const blob = new Blob([conteudo], { type: "text/plain" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "tarefas_relatorio.txt";
  link.click();
  URL.revokeObjectURL(url);
}

function exportarTarefasCsv() {
  const tarefas = getTarefas();
  if (!tarefas.length) { alert("Não há tarefas para exportar!"); return; }

  let conteudo = "ID,Título,Prioridade,Estado\n";
  tarefas.forEach(t => {
    const tituloSeguro = `"${t.titulo.replace(/"/g,'""')}"`;
    const estado = t.concluida ? "Concluída" : "Pendente";
    conteudo += `${t.id},${tituloSeguro},${t.prioridade},${estado}\n`;
  });

  const blob = new Blob([conteudo], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "tarefas_relatorio.csv";
  link.click();
  URL.revokeObjectURL(url);
}

// ---------------------------
// Inicialização e eventos
// ---------------------------

document.addEventListener("DOMContentLoaded", () => {
  const USER_LOGADO = localStorage.getItem("LOGADO");

  const welcomeSection = document.getElementById("welcome-section");
  const taskSection = document.getElementById("task-section");
  const listSection = document.getElementById("list-section");
  const startBtn = document.getElementById("start-btn");
  const userNameSpan = document.getElementById("user-name");

  if (USER_LOGADO) {
    userNameSpan.textContent = USER_LOGADO;
  } else {
    // Se não houver login, mostra mensagem e esconde botão "Começar"
    welcomeSection.querySelector("h2").textContent = "Faça login para acessar as tarefas";
    startBtn.style.display = "none";
  }

  startBtn.addEventListener("click", () => {
    welcomeSection.classList.add("hidden");
    taskSection.classList.remove("hidden");
    listSection.classList.remove("hidden");
  });

  document.getElementById("sair").addEventListener("click", () => {
    localStorage.removeItem("LOGADO");
    alert("Você saiu. Recarregue a página para testar sem login.");
    window.location.href = "/login/index.html";
  });

  document.getElementById("form-tarefa").addEventListener("submit", (e) => {
    e.preventDefault();
    const titulo = document.getElementById("titulo-tarefa").value.trim();
    const prioridade = document.getElementById("priority").value;
    if (titulo) {
      adicionarTarefa(titulo, prioridade);
      document.getElementById("titulo-tarefa").value = "";
    }
  });

  document.getElementById("btn-exportar").addEventListener("click", exportarTarefasTxt);
  document.getElementById("btn-exportar-csv").addEventListener("click", exportarTarefasCsv);

  mostrarTarefas();
  fetchApiData();
});