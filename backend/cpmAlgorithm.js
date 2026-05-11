function calculateCPM(tasks, edges) {
    const graph = {};
    const inDegree = {};
    const taskMap = {};

    tasks.forEach(task => {
        graph[task.id] = [];
        inDegree[task.id] = 0;
        taskMap[task.id] = { ...task, est: 0, eft: 0, isCritical: false };
    });

    edges.forEach(edge => {
        graph[edge.depends_on].push(edge.task_id);
        inDegree[edge.task_id]++;
    });

    let queue = [];
    tasks.forEach(task => {
        if (inDegree[task.id] === 0) {
            queue.push(task.id);
            taskMap[task.id].eft = taskMap[task.id].duration;
        }
    });

    let maxDuration = 0;

    while (queue.length > 0) {
        let u = queue.shift();
        
        graph[u].forEach(v => {
            taskMap[v].est = Math.max(taskMap[v].est, taskMap[u].eft);
            taskMap[v].eft = taskMap[v].est + taskMap[v].duration;
            inDegree[v]--;
            if (inDegree[v] === 0) queue.push(v);
        });

        maxDuration = Math.max(maxDuration, taskMap[u].eft);
    }

    Object.values(taskMap).forEach(task => {
        if (task.eft === maxDuration || task.eft === task.est + task.duration) {
            task.isCritical = true; 
        }
    });

    return Object.values(taskMap);
}
module.exports = calculateCPM;
