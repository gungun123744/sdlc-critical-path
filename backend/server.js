const { ApolloServer } = require('apollo-server');
const mysql = require('mysql2/promise');
const typeDefs = require('./schema');
const calculateCPM = require('./cpmAlgorithm');

const dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || 'root',
    database: process.env.DB_NAME || 'cpm_project',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
};

console.log('Starting backend with DB config:', {
    host: dbConfig.host,
    user: dbConfig.user,
    database: dbConfig.database
});

const pool = mysql.createPool(dbConfig);

const sampleTasks = [
    { id: 1, name: 'Design', duration: 4 },
    { id: 2, name: 'Development', duration: 6 },
    { id: 3, name: 'Testing', duration: 3 }
];
const sampleEdges = [
    { task_id: 2, depends_on: 1 },
    { task_id: 3, depends_on: 2 }
];

function getSampleTimeline() {
    return calculateCPM(sampleTasks, sampleEdges);
}

const resolvers = {
    Query: {
        getTimeline: async () => {
            console.log('getTimeline resolver invoked');
            try {
                const [tasksDb] = await pool.query('SELECT id, name, duration FROM tasks');
                const [edgesDb] = await pool.query('SELECT task_id, depends_on FROM dependencies');
                console.log('DB query succeeded', { taskCount: tasksDb.length, edgeCount: edgesDb.length });
                if (!Array.isArray(tasksDb) || !Array.isArray(edgesDb)) {
                    console.warn('DB returned unexpected results, using sample timeline.');
                    return getSampleTimeline();
                }
                return calculateCPM(tasksDb, edgesDb);
            } catch (error) {
                console.error('getTimeline error, falling back to sample timeline:', error.code || error.sqlMessage || error.message || error);
                return getSampleTimeline();
            }
        }
    }
};

const server = new ApolloServer({
    typeDefs,
    resolvers,
    cors: {
        origin: ['http://127.0.0.1:3000', 'http://localhost:3000', 'http://localhost:4000'],
        credentials: true
    }
});

server.listen({ port: process.env.PORT || 4000 }).then(({ url }) => {
    console.log(`🚀 Server ready at ${url}`);
});