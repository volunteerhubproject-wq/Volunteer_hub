import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useAuth0 } from '@auth0/auth0-react'; 
import { usePermission } from './hooks/usePermission'; 
import PermissionChecker from './components/PermissionChecker';

const PRIMARY_BLUE = '#0056b3';
const MONDAY_BLUE = '#0073ea';
const ALERT_RED = '#dc3545';
const SOFT_SHADOW = '0 2px 8px rgba(0,0,0,0.1)';
const API_BASE_URL = "https://reimagined-train-pj5944jxp6r9367xq-4000.app.github.dev";

const STATIC_LINKS = [
    { id: 'shifts', title: "📅 לוח משמרות", url: "https://docs.google.com/spreadsheets/d/1TaiD157tnEoKFYMf98FxB6A8IYgdSXe2ZpH60gBraWc/preview" },
    { id: 'passwords', title: "🔑 סיסמאות רלוונטיות", url: "https://docs.google.com/document/d/1_peu6IaA55T_EWSo1GIgMs0jTzNj6tactJdrEA8WP1M/preview" }
];

const PRIMARY_BTN_BASE = { padding: '8px 16px', backgroundColor: PRIMARY_BLUE, color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' };
const DELETE_BTN_STYLE = { backgroundColor: 'transparent', color: ALERT_RED, border: 'none', cursor: 'pointer', fontWeight: 'bold', fontSize: '18px' };

// --- 1. טאב קישורים (Embed ישיר) ---
const LinksTab = () => (
    <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '30px', direction: 'rtl' }}>
        {STATIC_LINKS.map(link => (
            <div key={link.id} style={{ width: '100%' }}>
                <h3 style={{ color: PRIMARY_BLUE, marginBottom: '10px' }}>{link.title}</h3>
                <div style={{ width: '100%', height: '500px', border: '1px solid #ddd', borderRadius: '8px', overflow: 'hidden', boxShadow: SOFT_SHADOW }}>
                    <iframe src={link.url} width="100%" height="100%" title={link.title} />
                </div>
            </div>
        ))}
    </div>
);

// --- 2. טאב מאנדיי (כרטיסיות נפתחות עם מידע מלא) ---
const MondayReportsTab = () => {
    const [items, setItems] = useState([]);
    const [openItemId, setOpenItemId] = useState(null);
    const [notes, setNotes] = useState({}); 
    const { getAccessTokenSilently } = useAuth0();
    const isAdminOrQC = usePermission(['create:users', 'write:updates']);

    const fetchMonday = useCallback(async () => {
        try {
            const token = await getAccessTokenSilently();
            const res = await fetch(`${API_BASE_URL}/api/monday/items`, { headers: { Authorization: `Bearer ${token}` } });
            const data = await res.json();
            setItems(Array.isArray(data) ? data : []);
        } catch (e) { console.error(e); }
    }, [getAccessTokenSilently]);

    useEffect(() => { fetchMonday(); }, [fetchMonday]);

    const getColValue = (item, search) => item.column_values?.find(c => c.column?.title?.includes(search))?.text || "---";

    const groupedItems = useMemo(() => {
        const groups = {};
        items.forEach(item => {
            const status = getColValue(item, 'סטטוס') || "ללא סטטוס";
            if (!groups[status]) groups[status] = [];
            groups[status].push(item);
        });
        return groups;
    }, [items]);

    return (
        <div style={{ padding: '20px', direction: 'rtl' }}>
            {Object.entries(groupedItems).map(([status, groupItems]) => (
                <div key={status} style={{ marginBottom: '30px' }}>
                    <h3 style={{ color: MONDAY_BLUE, borderBottom: `2px solid ${MONDAY_BLUE}`, paddingBottom: '5px' }}>📍 {status}</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                        {groupItems.map(item => (
                            <div key={item.id} style={{ backgroundColor: 'white', borderRadius: '8px', boxShadow: SOFT_SHADOW, padding: '15px' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <div onClick={() => setOpenItemId(openItemId === item.id ? null : item.id)} style={{ cursor: 'pointer', flex: 1 }}>
                                        <strong style={{ fontSize: '16px' }}>{item.name}</strong>
                                        <div style={{ fontSize: '13px', color: '#666' }}>
                                            תגית: {getColValue(item, 'תגית')} | אוכלוסייה: <span style={{color: ALERT_RED}}>{getColValue(item, 'אוכלוסייה')}</span>
                                        </div>
                                    </div>
                                    
                                    {isAdminOrQC && (
                                        <select 
                                            onChange={(e) => alert(`משנה סטטוס ל: ${e.target.value}`)}
                                            style={{ padding: '5px', borderRadius: '4px', border: '1px solid #ccc' }}
                                            value={status}
                                        >
                                            <option value="טופל">טופל</option>
                                            <option value="מחכה לתגובה">מחכה לתגובה</option>
                                            <option value="בקרה: בבדיקה">בקרה: בבדיקה</option>
                                            <option value="בקרה: נבדק">בקרה: נבדק</option>
                                        </select>
                                    )}
                                </div>

                                {openItemId === item.id && (
                                    <div style={{ marginTop: '15px', paddingTop: '15px', borderTop: '1px solid #eee', backgroundColor: '#fcfcfc', padding: '15px', borderRadius: '4px' }}>
                                        <h5 style={{ margin: '0 0 10px 0', color: '#555', textDecoration: 'underline' }}>📋 פרטי הדיווח המלאים:</h5>
                                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                                            {item.column_values.map(col => (
                                                <div key={col.column.title} style={{ fontSize: '14px', borderBottom: '1px solid #f0f0f0', paddingBottom: '5px' }}>
                                                    <span style={{ fontWeight: 'bold', color: '#888' }}>{col.column.title}: </span>
                                                    <span>{col.text || '---'}</span>
                                                </div>
                                            ))}
                                        </div>
                                        <div style={{ marginTop: '20px' }}>
                                            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>הערות צוות:</label>
                                            <textarea 
                                                value={notes[item.id] || ""} 
                                                onChange={(e) => setNotes({...notes, [item.id]: e.target.value})}
                                                placeholder="כתבו כאן עדכונים פנימיים..."
                                                style={{ width: '100%', height: '80px', padding: '8px', borderRadius: '4px', border: '1px solid #ddd', boxSizing: 'border-box' }}
                                            />
                                        </div>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            ))}
        </div>
    );
};

// --- 3. טאב עדכונים ומשימות (ללא שינוי) ---
const UpdatesAndTasksTab = () => {
    const [tasks, setTasks] = useState([]);
    const [updates, setUpdates] = useState([]);
    const [newTask, setNewTask] = useState('');
    const [updTitle, setUpdTitle] = useState('');
    const [updDesc, setUpdDesc] = useState('');
    const { getAccessTokenSilently, user } = useAuth0();
    const isAdmin = usePermission(['create:users']);
    const canWriteUpdates = usePermission(['write:updates']);

    const fetchAll = useCallback(async () => {
        try {
            const token = await getAccessTokenSilently();
            const headers = { Authorization: `Bearer ${token}` };
            const [tRes, uRes] = await Promise.all([
                fetch(`${API_BASE_URL}/api/tasks`, { headers }).then(res => res.json()),
                fetch(`${API_BASE_URL}/api/updates`, { headers }).then(res => res.json())
            ]);
            setTasks(Array.isArray(tRes) ? tRes : []);
            setUpdates(Array.isArray(uRes) ? uRes : []);
        } catch (e) { console.error(e); }
    }, [getAccessTokenSilently]);

    useEffect(() => { fetchAll(); }, [fetchAll]);

    const handleCreateUpdate = async () => {
        if (!updTitle || !updDesc) return;
        const token = await getAccessTokenSilently();
        await fetch(`${API_BASE_URL}/api/updates`, {
            method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
            body: JSON.stringify({ title: updTitle, text: updDesc, authorName: user.name || user.email })
        });
        setUpdTitle(''); setUpdDesc(''); fetchAll();
    };

    const handleCreateTask = async () => {
        if (!newTask) return;
        const token = await getAccessTokenSilently();
        await fetch(`${API_BASE_URL}/api/tasks`, {
            method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
            body: JSON.stringify({ text: newTask, userEmail: user.email })
        });
        setNewTask(''); fetchAll();
    };

    const handleDelete = async (type, id) => {
        if (!window.confirm("למחוק?")) return;
        const token = await getAccessTokenSilently();
        await fetch(`${API_BASE_URL}/api/${type}/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
        fetchAll();
    };

    return (
        <div style={{ display: 'flex', gap: '20px', padding: '20px', direction: 'rtl' }}>
            <div style={{ flex: 1, backgroundColor: 'white', padding: '20px', borderRadius: '8px', boxShadow: SOFT_SHADOW }}>
                <h3 style={{ color: PRIMARY_BLUE }}>📋 משימות</h3>
                <div style={{ display: 'flex', gap: '5px', marginBottom: '15px' }}>
                    <input value={newTask} onChange={e => setNewTask(e.target.value)} placeholder="משימה חדשה..." style={{ flex: 1, padding: '8px' }} />
                    <button onClick={handleCreateTask} style={PRIMARY_BTN_BASE}>הוסף</button>
                </div>
                {tasks.map(t => (
                    <div key={t.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid #eee' }}>
                        <span>{t.text} <br/><small style={{color:'#999'}}>{t.userEmail}</small></span>
                        {isAdmin && <button onClick={() => handleDelete('tasks', t.id)} style={DELETE_BTN_STYLE}>×</button>}
                    </div>
                ))}
            </div>
            <div style={{ flex: 2, backgroundColor: 'white', padding: '20px', borderRadius: '8px', boxShadow: SOFT_SHADOW }}>
                <h3 style={{ color: PRIMARY_BLUE }}>📣 עדכונים</h3>
                {canWriteUpdates && (
                    <div style={{ backgroundColor: '#f9f9f9', padding: '15px', borderRadius: '8px', marginBottom: '20px' }}>
                        <input value={updTitle} onChange={e => setUpdTitle(e.target.value)} placeholder="כותרת" style={{ width: '100%', padding: '8px', marginBottom: '10px' }} />
                        <textarea value={updDesc} onChange={e => setUpdDesc(e.target.value)} placeholder="תוכן העדכון..." style={{ width: '100%', padding: '8px', marginBottom: '10px' }} />
                        <button onClick={handleCreateUpdate} style={PRIMARY_BTN_BASE}>פרסם</button>
                    </div>
                )}
                {updates.map(u => (
                    <div key={u.id} style={{ padding: '15px', borderBottom: '1px solid #eee', position: 'relative' }}>
                        {isAdmin && <button onClick={() => handleDelete('updates', u.id)} style={{ ...DELETE_BTN_STYLE, position: 'absolute', left: '10px', top: '15px' }}>×</button>}
                        <h4 style={{ margin: '0 0 5px 0' }}>{u.title}</h4>
                        <p style={{ margin: '0', fontSize: '14px' }}>{u.text}</p>
                        <small style={{ color: '#888' }}>מאת: {u.authorName}</small>
                    </div>
                ))}
            </div>
        </div>
    );
};

// --- 4. טאב ניהול משתמשים (ללא שינוי) ---
const UserManagementTab = () => {
    const [users, setUsers] = useState([]);
    const { getAccessTokenSilently } = useAuth0();
    useEffect(() => {
        const f = async () => {
            const token = await getAccessTokenSilently();
            const res = await fetch(`${API_BASE_URL}/api/users`, { headers: { Authorization: `Bearer ${token}` } });
            setUsers(await res.json());
        }; f();
    }, [getAccessTokenSilently]);
    return (
        <div style={{ maxWidth: '800px', margin: '30px auto', textAlign: 'right', padding: '20px', backgroundColor: 'white', borderRadius: '8px' }}>
            <h2>⚙️ ניהול צוות</h2>
            {users.map(u => (
                <div key={u.email} style={{ padding: '10px', borderBottom: '1px solid #eee', display: 'flex', justifyContent: 'space-between' }}>
                    <span>{u.email}</span>
                    <b style={{ color: u.permissions?.includes('create:users') ? ALERT_RED : '#555' }}>
                        {u.permissions?.includes('create:users') ? 'Admin' : 'מתנדב'}
                    </b>
                </div>
            ))}
        </div>
    );
};

export default function App() {
    const [activeTab, setActiveTab] = useState('links');
    const { isAuthenticated, isLoading, user, logout } = useAuth0();
    const isAdmin = usePermission(['create:users']);
    if (isLoading) return <div style={{ textAlign: 'center', marginTop: '100px' }}>טוען...</div>;
    return (
        <div style={{ direction: 'rtl', minHeight: '100vh', backgroundColor: '#f8f9fa', fontFamily: 'sans-serif' }}>
            {isAuthenticated ? (
                <>
                    <header style={{ padding: '10px 30px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#fff', borderBottom: '1px solid #eee' }}>
                        <span>שלום, <b>{user?.name || user?.email}</b></span>
                        <button onClick={() => logout()} style={{ ...PRIMARY_BTN_BASE, backgroundColor: ALERT_RED }}>התנתק</button>
                    </header>
                    <nav style={{ display: 'flex', justifyContent: 'center', gap: '15px', padding: '15px', backgroundColor: 'white', borderBottom: '1px solid #ddd' }}>
                        <button onClick={() => setActiveTab('links')} style={{ ...PRIMARY_BTN_BASE, backgroundColor: activeTab === 'links' ? PRIMARY_BLUE : '#f0f0f0', color: activeTab === 'links' ? 'white' : '#333' }}>🏠 קישורים</button>
                        <button onClick={() => setActiveTab('monday')} style={{ ...PRIMARY_BTN_BASE, backgroundColor: activeTab === 'monday' ? MONDAY_BLUE : '#f0f0f0', color: activeTab === 'monday' ? 'white' : '#333' }}>📊 מאנדיי</button>
                        <button onClick={() => setActiveTab('updates')} style={{ ...PRIMARY_BTN_BASE, backgroundColor: activeTab === 'updates' ? PRIMARY_BLUE : '#f0f0f0', color: activeTab === 'updates' ? 'white' : '#333' }}>📣 עדכונים</button>
                        {isAdmin && <button onClick={() => setActiveTab('admin')} style={{ ...PRIMARY_BTN_BASE, backgroundColor: activeTab === 'admin' ? '#333' : '#f0f0f0', color: activeTab === 'admin' ? 'white' : '#333' }}>⚙️ ניהול</button>}
                    </nav>
                    <main>
                        {activeTab === 'links' && <LinksTab />}
                        {activeTab === 'monday' && <MondayReportsTab />}
                        {activeTab === 'updates' && <UpdatesAndTasksTab />}
                        {activeTab === 'admin' && <UserManagementTab />}
                    </main>
                    <PermissionChecker />
                </>
            ) : (
                <div style={{ textAlign: 'center', paddingTop: '100px' }}>
                    <h1>פורטל מתנדבותים אבירותים</h1>
                    <button onClick={() => window.location.reload()} style={PRIMARY_BTN_BASE}>התחברות</button>
                </div>
            )}
        </div>
    );
}