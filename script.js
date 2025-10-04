let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
let currentIndex = 0, running = false, timerRunning = false;

const taskList = document.getElementById("taskList");
const doNowContainer = document.getElementById("doNowContainer");
const summaryPage = document.getElementById("summaryPage");
const summaryList = document.getElementById("summaryList");

function saveTasks() { localStorage.setItem("tasks", JSON.stringify(tasks)); }
function updateStats() {
  document.getElementById("totalTasks").innerText = tasks.length + " Task";
  document.getElementById("inProgress").innerText = tasks.filter(t=>t.status==="In Progress").length + " In progress";
  document.getElementById("doneTasks").innerText = tasks.filter(t=>t.status==="Done").length + " Done";
  document.getElementById("taskCounter").innerText = `(${currentIndex}/${tasks.length})`;
}


function renderTasks() {
  taskList.innerHTML = "";
  tasks.forEach((task, index) => {
    const li = document.createElement("li");
    li.className = "task";
    li.draggable = true;
    li.innerHTML = `
      <div>
        <strong>${task.name}</strong>
        <div class="meta">
          <span class="status">${task.status}</span>
          <span class="priority ${task.priority}">${task.priority}</span><br>
          Duration: ${task.duration} mins<br>
          Due: ${new Date(task.datetime).toLocaleString()}
        </div>
      </div>
      <div>
        <button onclick="completeTask(${index})" class="btn-purple">Complete</button>
        <button onclick="skipTask(${index})" class="btn-red">Skip</button>
      </div>
    `;
    taskList.appendChild(li);
  });
  updateStats();
}


function renderDoNow() {
  doNowContainer.innerHTML = "";
  if (currentIndex < tasks.length) {
    let task = tasks[currentIndex];
    let div = document.createElement("div");
    div.className = "task";
    div.innerHTML = `
      <div>
        <strong>${task.name}</strong>
        <div class="meta">
          <span class="status">${task.status}</span>
          <span class="priority ${task.priority}">${task.priority}</span><br>
          Duration: ${task.duration} mins<br>
          Due: ${new Date(task.datetime).toLocaleString()}
        </div>
      </div>
      <div>
        <button onclick="completeTask(${currentIndex})" class="btn-purple">Complete</button>
        <button onclick="skipTask(${currentIndex})" class="btn-red">Skip</button>
      </div>
    `;
    doNowContainer.appendChild(div);
  }
  updateStats();
}


function addTask(name, status, priority, datetime, duration) {
  tasks.push({ 
    name, 
    status, 
    priority, 
    datetime, 
    duration: parseInt(duration, 10), 
    completed: false, 
    executed: null 
  });
  saveTasks(); renderTasks(); renderDoNow();
}


document.getElementById("addTaskBtn").onclick = () => {
  document.getElementById("taskForm").classList.toggle("hidden");
};
document.getElementById("createTask").onclick = () => {
  const name = document.getElementById("taskName").value;
  const status = document.getElementById("taskStatus").value;
  const priority = document.getElementById("taskPriority").value;
  const datetime = document.getElementById("taskDateTime").value;
  const duration = document.getElementById("taskDuration").value;

  if(!name || !datetime || !duration) return alert("Please fill all fields!");
  addTask(name, status, priority, datetime, duration);
  document.getElementById("taskForm").classList.add("hidden");
};


document.getElementById("startAll").onclick = () => { 
  if(!running && tasks.length) { running = true; runNext(); } 
};

function runNext() {
  if (currentIndex >= tasks.length) { endEarly(); return; }
  let task = tasks[currentIndex];
  let now = new Date(), scheduled = new Date(task.datetime);

  if (now >= scheduled) {
    startTask(task);
  } else {
    setTimeout(runNext, scheduled - now);
  }
}


function startTask(task) {
  if(timerRunning) return;

  alert("Running task: " + task.name);
  task.executed = new Date().toLocaleString();
  task.status = "In Progress";
  saveTasks(); renderTasks(); renderDoNow();

  timerRunning = true;
  setTimeout(() => {
    task.status = "Done";
    saveTasks(); renderTasks(); renderDoNow();
    timerRunning = false;
    currentIndex++;
    if(running) setTimeout(runNext, 30000);
  }, task.duration * 60000);
}


document.getElementById("setTimer").onclick = () => {
  if(currentIndex < tasks.length) {
    let task = tasks[currentIndex];
    startTask(task);
  }
};


function completeTask(index) {
  tasks[index].completed = true;
  tasks[index].status = "Done";
  tasks[index].executed = new Date().toLocaleString();
  saveTasks(); renderTasks(); renderDoNow();
}
function skipTask(index) { 
  currentIndex = index + 1; 
  renderDoNow();
  if(running) runNext(); 
}



document.getElementById("endEarly").onclick = endEarly;
function endEarly() {
  running=false;
  document.querySelector(".container").classList.add("hidden");
  document.querySelector(".controls").classList.add("hidden");
  summaryPage.classList.remove("hidden");
  summaryList.innerHTML="";
  tasks.forEach(task => {
    let li=document.createElement("li");
    li.textContent=`${task.name} - ${task.status} - Executed: ${task.executed||"Skipped"}`;
    summaryList.appendChild(li);
  });
}


renderTasks(); 
renderDoNow();