import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { auth } from 'express-oauth2-jwt-bearer';
import fetch from 'node-fetch';

dotenv.config();

const app = express();
const PORT = 4000;

// --- Content Storage (In-Memory) ---
let updatesStore = [];
let tasksStore = [];

// --- עדכון הקישורים האמיתיים שלך כאן ---
let linksStore = [
    { 
        id: 1, 
        title: "לוח משמרות", 
        url: "https://docs.google.com/spreadsheets/d/1TaiD157tnEoKFYMf98FxB6A8IYgdSXe2ZpH60gBraWc/edit?usp=drive_web&ouid=101441989612731276282" 
    },
    { 
        id: 2, 
        title: "סיסמאות רלוונטיות", 
        url: "https://docs.google.com/document/d/1_peu6IaA55T_EWSo1GIgMs0jTzNj6tactJdrEA8WP1M/edit?usp=drive_web&ouid=101441989612731276282" 
    }
];

app.use(cors({
    origin: [
        'https://reimagined-train-pj5944jxp6r9367xq-3000.app.github.dev', 
        'https://reimagined-train-pj5944jxp6r9367xq-3000.preview.app.github.dev'
    ],
    methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true
}));
app.use(express.json());

const jwtCheck = auth({
    audience: process.env.AUTH0_API_IDENTIFIER,
    issuerBaseURL: `https://${process.env.AUTH0_M2M_DOMAIN}/`,
    tokenSigningAlg: 'RS256'
});

const checkScope = (scope) => (req, res, next) => {
    const permissions = req.auth?.payload?.permissions || [];
    const scopesArray = Array.isArray(scope) ? scope : [scope];
    if (scopesArray.some(s => permissions.includes(s))) {
        next();
    } else {
        res.status(403).json({ message: "Forbidden" });
    }
};

// --- MONDAY API ---
app.get('/api/monday/items', jwtCheck, async (req, res) => {
    const query = `query { boards (ids: ${process.env.MONDAY_BOARD_ID}) { items_page (limit: 50) { items { id name created_at column_values { text column { title } } } } } }`;
    try {
        const response = await fetch("https://api.monday.com/v2", {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json', 
                'Authorization': `Bearer ${process.env.MONDAY_API_KEY}`, 
                'API-Version': '2023-10' 
            },
            body: JSON.stringify({ query })
        });
        const result = await response.json();
        res.json(result.data?.boards[0]?.items_page?.items || []);
    } catch (error) {
        res.status(500).json({ message: "Monday Error" });
    }
});

// --- LINKS ---
app.get('/api/links', jwtCheck, (req, res) => res.json(linksStore));

// --- UPDATES & TASKS ---
app.get('/api/updates', jwtCheck, (req, res) => res.json(updatesStore));
app.post('/api/updates', jwtCheck, (req, res) => {
    const newUpdate = { 
        id: 'u' + Date.now(), 
        title: req.body.title || 'עדכון חדש',
        text: req.body.text, 
        authorName: req.body.authorName || 'אנונימי', 
        date: new Date() 
    };
    updatesStore.unshift(newUpdate);
    res.status(201).json(newUpdate);
});
app.delete('/api/updates/:id', jwtCheck, checkScope('delete:updates'), (req, res) => {
    updatesStore = updatesStore.filter(u => u.id !== req.params.id);
    res.status(204).send();
});

app.get('/api/tasks', jwtCheck, (req, res) => res.json(tasksStore));
app.post('/api/tasks', jwtCheck, (req, res) => {
    const newTask = { 
        id: 't' + Date.now(), 
        text: req.body.text, 
        userEmail: req.body.userEmail || 'אנונימי', 
        isDone: false 
    };
    tasksStore.push(newTask);
    res.status(201).json(newTask);
});
app.delete('/api/tasks/:id', jwtCheck, checkScope('delete:tasks'), (req, res) => {
    tasksStore = tasksStore.filter(t => t.id !== req.params.id);
    res.status(204).send();
});

// --- USERS (Auth0 Management) ---
const getManagementToken = async () => {
    const response = await fetch(`https://${process.env.AUTH0_M2M_DOMAIN}/oauth/token`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            client_id: process.env.AUTH0_M2M_CLIENT_ID,
            client_secret: process.env.AUTH0_M2M_CLIENT_SECRET,
            audience: `https://${process.env.AUTH0_M2M_DOMAIN}/api/v2/`,
            grant_type: 'client_credentials',
        }),
    });
    const data = await response.json();
    return data.access_token;
};

app.get('/api/users', jwtCheck, checkScope('read:users'), async (req, res) => {
    try {
        const token = await getManagementToken();
        const usersRes = await fetch(`https://${process.env.AUTH0_M2M_DOMAIN}/api/v2/users`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        res.json(await usersRes.json());
    } catch (e) { res.status(500).send(e.message); }
});

app.listen(PORT, () => console.log(`🚀 Server on port ${PORT}`));