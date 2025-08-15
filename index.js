// import library yang dibutuhkan
import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

// tambahan setup untuk import style
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// memasukkan exoress ke variable app
const app = express();

// mengakses GoogleGenAi dengan key dari .env, lalu dialiaskan ke variable ai
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

// memasukkan gemini 2.5 flash ke variable GEMINI_MODEL
const GEMINI_MODEL = "gemini-2.5-flash";

// menggunakan library cors, karena kita akses express api dari frontend
app.use(cors());

// menggunakan express.json() karena kita akan mengakses input dan output json
app.use(express.json());

// tambahan middlewere untuk server file static frontend
app.use(express.static(path.join(__dirname, 'public')));

// memasukkan 3000 sebagai nomor PORT
const PORT = 3000;

// ketika dijalankan dia akan menulis di console: Server ready on ....
app.listen(PORT, ()=> console.log(`Server ready on http://localhost:${PORT}`));

// fungsi pengecekan isi response dari gemini sdk
function extractText(resp) {
    try {
        const text = 
            resp?.response?.candidates?.[0].content?.parts?.[0]?.text ??
            resp?.candidates?.[0]?.content?.parts?.[0]?.text ??
            resp?.response?.candidates?.[0]?.content.text;
        return text ?? JSON.stringify(resp, null, 2);
    } catch (err) {
        console.log("Error extracting text:", err);
        return JSON.stringify(resp, null, 2);
    }
}

// app.post('/api/chat', async (req, res) => {
//     try {
//         const { message } = req.body;
//         if(!Array.isArray(message)) throw new Error("Message must be an array");
//         const contents = message.map(msg => ({
//             role: msg.role,
//             parts: [{text: msg.content}]
//         }));
//         const resp = await ai.models.generateContent({
//             model: GEMINI_MODEL,
//             contents
//         });
//         res.json({ result: extractText(resp) });
//     } catch (err) {
//         res.status(500).json({ error: err.message });
//     }
// });

app.post('/api/chat', async (req, res) => {
    try {
        const { messages } = req.body;
        if(!Array.isArray(messages)) throw new Error("Messages must be an array");
        const contents = messages.map(msg => ({
            role: msg.role,
            parts: [{text: msg.content}]
        }));
        const resp = await ai.models.generateContent({
            model: GEMINI_MODEL,
            contents
        });
        res.json({ result: extractText(resp)});
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});
