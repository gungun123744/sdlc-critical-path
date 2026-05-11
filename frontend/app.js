let tasks = [];
let edges = [];
let taskIdCounter = 1;

function calculateCPM(tasks, edges) {
    const graph = {};
    const reverseGraph = {};
    const inDegree = {};
    const outDegree = {};
    const taskMap = {};

    tasks.forEach(task => {
        graph[task.id] = [];
        reverseGraph[task.id] = [];
        inDegree[task.id] = 0;
        outDegree[task.id] = 0;
        taskMap[task.id] = {
            ...task,
            est: 0,
            eft: task.duration,
            lst: Infinity,
            lft: Infinity,
            slack: Infinity,
            isCritical: false
        };
    });

    edges.forEach(edge => {
        if (graph[edge.depends_on] && graph[edge.depends_on].indexOf(edge.task_id) === -1) {
            graph[edge.depends_on].push(edge.task_id);
            reverseGraph[edge.task_id].push(edge.depends_on);
            inDegree[edge.task_id]++;
            outDegree[edge.depends_on]++;
        }
    });

    const queue = [];
    tasks.forEach(task => {
        if (inDegree[task.id] === 0) {
            queue.push(task.id);
            taskMap[task.id].eft = taskMap[task.id].duration;
        }
    });

    const topoOrder = [];
    while (queue.length > 0) {
        const u = queue.shift();
        topoOrder.push(u);

        graph[u].forEach(v => {
            taskMap[v].est = Math.max(taskMap[v].est, taskMap[u].eft);
            taskMap[v].eft = taskMap[v].est + taskMap[v].duration;
            inDegree[v]--;
            if (inDegree[v] === 0) queue.push(v);
        });
    }

    const maxDuration = topoOrder.reduce((max, id) => Math.max(max, taskMap[id].eft), 0);

    topoOrder.slice().reverse().forEach(id => {
        const task = taskMap[id];
        if (outDegree[id] === 0) {
            task.lft = maxDuration;
            task.lst = task.lft - task.duration;
        }

        reverseGraph[id].forEach(prevId => {
            taskMap[prevId].lft = Math.min(taskMap[prevId].lft, task.lst);
            taskMap[prevId].lst = taskMap[prevId].lft - taskMap[prevId].duration;
        });
    });

    Object.values(taskMap).forEach(task => {
        task.slack = task.lst - task.est;
        task.isCritical = task.slack === 0;
    });

    return Object.values(taskMap);
}

function findCriticalPath(criticalTasks, edges) {
    const criticalIds = new Set(criticalTasks.map(task => task.id));
    const successors = {};
    criticalTasks.forEach(task => successors[task.id] = []);
    edges.forEach(edge => {
        if (criticalIds.has(edge.depends_on) && criticalIds.has(edge.task_id)) {
            successors[edge.depends_on].push(edge.task_id);
        }
    });

    const startTasks = criticalTasks.filter(task => !edges.some(edge => edge.task_id === task.id && criticalIds.has(edge.depends_on)));
    if (startTasks.length === 0) {
        return criticalTasks.sort((a, b) => a.est - b.est).map(task => task.name);
    }

    let bestPath = [];
    const taskById = criticalTasks.reduce((map, task) => { map[task.id] = task; return map; }, {});

    function dfs(currentId, path) {
        path.push(currentId);
        const next = successors[currentId] || [];
        if (next.length === 0) {
            if (path.length > bestPath.length) {
                bestPath = [...path];
            }
        } else {
            next.sort((a, b) => taskById[a].est - taskById[b].est).forEach(nextId => dfs(nextId, path));
        }
        path.pop();
    }

    startTasks.sort((a, b) => a.est - b.est).forEach(task => dfs(task.id, []));
    return bestPath.map(id => taskById[id].name);
}

function showCriticalPath(tasks) {
    const criticalTasks = tasks.filter(t => t.isCritical).sort((a, b) => a.est - b.est);
    const pathDiv = document.getElementById('critical-path');
    const fullDiv = document.getElementById('full-path');
    if (criticalTasks.length === 0) {
        pathDiv.innerHTML = '<h4>Critical Path:</h4><p>No critical path found.</p>';
        fullDiv.innerHTML = '';
        return;
    }

    const pathOrder = findCriticalPath(criticalTasks, edges);
    pathDiv.innerHTML = '<h4>Critical Path:</h4><p>' + pathOrder.join(' → ') + '</p>';
    fullDiv.innerHTML = '<h4>Critical Tasks:</h4><p>' + criticalTasks.map(t => `${t.name} (${t.est}-${t.eft}, slack ${t.slack})`).join(', ') + '</p>';
}

function addTask() {
    const name = document.getElementById('task-name').value.trim();
    const duration = parseInt(document.getElementById('task-duration').value);
    if (!name || isNaN(duration) || duration <= 0) {
        alert('Please enter valid task name and duration.');
        return;
    }
    tasks.push({ id: taskIdCounter++, name, duration });
    document.getElementById('task-name').value = '';
    document.getElementById('task-duration').value = '';
    updateLists();
}

function addDependency() {
    const from = parseInt(document.getElementById('dep-from').value);
    const to = parseInt(document.getElementById('dep-to').value);
    if (!from || !to || from === to) {
        alert('Please select valid tasks for dependency.');
        return;
    }
    edges.push({ task_id: from, depends_on: to });
    updateLists();
}

function deleteTask(id) {
    tasks = tasks.filter(t => t.id !== id);
    edges = edges.filter(e => e.task_id !== id && e.depends_on !== id);
    updateLists();
}

function deleteDependency(index) {
    edges.splice(index, 1);
    updateLists();
}

function updateLists() {
    const taskTable = document.getElementById('task-table');
    if (tasks.length === 0) {
        taskTable.innerHTML = '<h4>Tasks:</h4><p class="placeholder-text">No tasks added yet.</p>';
    } else {
        taskTable.innerHTML = '<h4>Tasks:</h4><table><tr><th>Name</th><th>Duration</th><th>Action</th></tr>' + 
            tasks.map(t => `<tr><td>${t.name}</td><td>${t.duration}d</td><td><button onclick="deleteTask(${t.id})">Delete</button></td></tr>`).join('') + '</table>';
    }

    const depTable = document.getElementById('dep-table');
    if (edges.length === 0) {
        depTable.innerHTML = '<h4>Dependencies:</h4><p class="placeholder-text">No dependencies defined yet.</p>';
    } else {
        depTable.innerHTML = '<h4>Dependencies:</h4><table><tr><th>Task</th><th>Depends On</th><th>Action</th></tr>' + 
            edges.map((e, i) => {
                const fromTask = tasks.find(t => t.id === e.task_id);
                const toTask = tasks.find(t => t.id === e.depends_on);
                return `<tr><td>${fromTask ? fromTask.name : e.task_id}</td><td>${toTask ? toTask.name : e.depends_on}</td><td><button onclick="deleteDependency(${i})">Delete</button></td></tr>`;
            }).join('') + '</table>';
    }

    const depFrom = document.getElementById('dep-from');
    const depTo = document.getElementById('dep-to');
    depFrom.innerHTML = '<option value="">Select Task</option>' + tasks.map(t => `<option value="${t.id}">${t.name}</option>`).join('');
    depTo.innerHTML = '<option value="">Select Prerequisite</option>' + tasks.map(t => `<option value="${t.id}">${t.name}</option>`).join('');
}

function computeCPM() {
    if (tasks.length === 0) {
        alert('Please add at least one task.');
        return;
    }
    const result = calculateCPM(tasks, edges);
    renderGanttChart(result);
    showCriticalPath(result);
}



function renderGanttChart(tasks) {
    const container = document.getElementById('chart-container');
    container.innerHTML = '';
    const scale = 40; // 1 day = 40px

    if (!tasks || tasks.length === 0) {
        container.innerHTML = '<p class="placeholder-text">No tasks available.</p>';
        return;
    }

    tasks.forEach(task => {
        const row = document.createElement('div');
        row.className = 'task-row';

        const nameLabel = document.createElement('div');
        nameLabel.className = 'task-name';
        nameLabel.innerText = task.name;

        const barContainer = document.createElement('div');
        barContainer.className = 'bar-container';

        const taskBar = document.createElement('div');
        taskBar.className = `task-bar ${task.isCritical ? 'critical' : 'normal'}`;
        taskBar.style.left = `${(task.est || 0) * scale}px`;
        taskBar.style.width = `${(task.duration || 0) * scale}px`;
        taskBar.innerText = `${task.duration || 0}d (${task.est}-${task.eft})`;

        const finishLabel = document.createElement('div');
        finishLabel.className = 'task-finish';
        finishLabel.innerText = `Finish: day ${task.eft}`;

        barContainer.appendChild(taskBar);
        row.appendChild(nameLabel);
        row.appendChild(barContainer);
        row.appendChild(finishLabel);
        container.appendChild(row);
    });
}