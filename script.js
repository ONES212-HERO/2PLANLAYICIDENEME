const calendar = document.getElementById("calendar");
const modal = document.getElementById("taskModal");
const closeModal = document.getElementById("closeModal");
const taskInput = document.getElementById("taskInput");
const addTaskBtn = document.getElementById("addTaskBtn");

let selectedDate = null;

let tasks = JSON.parse(localStorage.getItem("plannerTasks")) || {};
let chain = JSON.parse(localStorage.getItem("chainData")) || {};

function saveAll() {
    localStorage.setItem("plannerTasks", JSON.stringify(tasks));
    localStorage.setItem("chainData", JSON.stringify(chain));
}

function updateStats() {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth() + 1;

    let yearly = 0;
    let monthly = 0;

    Object.keys(chain).forEach(date => {
        let [y, m] = date.split("-").map(Number);
        if (y === year) yearly++;
        if (y === year && m === month) monthly++;
    });

    document.getElementById("monthlyChain").innerText = monthly;
    document.getElementById("yearlyChain").innerText = yearly;
}

function buildCalendar() {
    const today = new Date();
    const year = today.getFullYear();
    const month = today.getMonth();

    const firstDay = new Date(year, month, 1).getDay();
    const totalDays = new Date(year, month + 1, 0).getDate();

    calendar.innerHTML = "";

    for (let i = 0; i < firstDay; i++) {
        const empty = document.createElement("div");
        empty.className = "day";
        calendar.appendChild(empty);
    }

    for (let d = 1; d <= totalDays; d++) {
        const dayBox = document.createElement("div");
        dayBox.className = "day";

        const dateKey = `${year}-${month + 1}-${d}`;

        dayBox.innerHTML = `<div class="day-number">${d}</div>`;

        if (chain[dateKey]) {
            dayBox.classList.add("chain-day");
        }

        // Görevleri listele
        if (tasks[dateKey]) {
            tasks[dateKey].forEach((t, index) => {
                let taskEl = document.createElement("div");
                taskEl.className = "task";

                taskEl.innerHTML = `
                    <input type="checkbox" ${t.done ? "checked" : ""}>
                    <span>${t.text}</span>
                `;

                taskEl.querySelector("input").addEventListener("change", () => {
                    t.done = !t.done;

                    // Zinciri işaretle (BİR tane görev bile tamamlandıysa gün tamamlanmış sayılır)
                    if (tasks[dateKey].some(g => g.done)) {
                        chain[dateKey] = true;
                    } else {
                        delete chain[dateKey];
                    }

                    saveAll();
                    buildCalendar();
                    updateStats();
                });

                dayBox.appendChild(taskEl);
            });
        }

        const addBtn = document.createElement("div");
        addBtn.className = "add-btn";
        addBtn.innerText = "+ Görev ekle";
        addBtn.addEventListener("click", () => {
            modal.style.display = "block";
            selectedDate = dateKey;
        });

        dayBox.appendChild(addBtn);
        calendar.appendChild(dayBox);
    }
}

closeModal.addEventListener("click", () => {
    modal.style.display = "none";
    taskInput.value = "";
});

addTaskBtn.addEventListener("click", () => {
    if (!taskInput.value.trim()) return;

    if (!tasks[selectedDate]) tasks[selectedDate] = [];

    tasks[selectedDate].push({ text: taskInput.value, done: false });

    saveAll();
    buildCalendar();

    modal.style.display = "none";
    taskInput.value = "";
});

buildCalendar();
updateStats();
