// server.js - גרסת ES Modules (מודרנית)
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

// טעינת משתני סביבה
dotenv.config();

const app = express();
const PORT = 4000;

// הגדרות אבטחה
app.use(cors());
app.use(express.json());

// הכתובת (Route) ליצירת משתמש
app.post('/api/users', (req, res) => {
    console.log("---------------");
    console.log("📩 התקבלה בקשה חדשה מה-React!");
    console.log("המידע שהגיע:", req.body);
    console.log("---------------");

    // החזרת תשובה
    res.status(200).json({ 
        message: "השרת קיבל את הבקשה בהצלחה!",
        receivedData: req.body
    });
});

// הפעלת השרת
app.listen(PORT, () => {
    console.log(`🚀 השרת (המטבח) פתוח ומאזין בפורט ${PORT}`);
});