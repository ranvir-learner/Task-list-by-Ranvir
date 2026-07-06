import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import { google } from "googleapis";
import cookieParser from "cookie-parser";

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(cookieParser());

// Initialize Google GenAI
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

// Initialize Google OAuth2 Client
const getOAuth2Client = () => {
  const REDIRECT_URI = process.env.NODE_ENV === 'production' 
    ? `${process.env.APP_URL}/api/auth/google/callback`
    : 'http://localhost:3000/api/auth/google/callback';

  return new google.auth.OAuth2(
    process.env.OAUTH_CLIENT_ID,
    process.env.OAUTH_CLIENT_SECRET,
    REDIRECT_URI
  );
};

// --- Routes ---

app.get("/api/auth/status", (req, res) => {
  const tokens = req.cookies.google_tokens;
  res.json({ authenticated: !!tokens });
});

app.get("/api/auth/google/url", (req, res) => {
  const oauth2Client = getOAuth2Client();
  const scopes = [
    'https://www.googleapis.com/auth/drive.file',
    'https://www.googleapis.com/auth/calendar.events',
    'https://www.googleapis.com/auth/userinfo.profile',
    'https://www.googleapis.com/auth/userinfo.email'
  ];

  const url = oauth2Client.generateAuthUrl({
    access_type: 'offline',
    scope: scopes,
    prompt: 'consent',
  });
  res.json({ url });
});

app.get("/api/auth/google/callback", async (req, res) => {
  const { code } = req.query;
  try {
    const oauth2Client = getOAuth2Client();
    const { tokens } = await oauth2Client.getToken(code as string);
    
    // Cookie options to satisfy Chrome iframe requirements
    const cookieOptions = {
      httpOnly: true,
      secure: true,
      sameSite: 'none' as const,
      maxAge: 30 * 24 * 60 * 60 * 1000 // 30 days
    };
    
    res.cookie('google_tokens', JSON.stringify(tokens), cookieOptions);
    
    // Auto-close popup script
    res.send(`
      <script>
        if (window.opener) {
          window.opener.postMessage({ type: 'oauth_success' }, '*');
          window.close();
        } else {
          window.location.href = '/';
        }
      </script>
    `);
  } catch (error) {
    console.error('OAuth error:', error);
    res.status(500).send('Authentication failed');
  }
});

app.post("/api/auth/logout", (req, res) => {
  res.clearCookie('google_tokens', {
    httpOnly: true,
    secure: true,
    sameSite: 'none'
  });
  res.json({ success: true });
});

app.post("/api/tasks/categorize", async (req, res) => {
  try {
    const { text, clientContext } = req.body;
    
    const prompt = `
      You are an AI assistant that formats and categorizes tasks.
      Given the following task description:
      "${text}"
      
      Extract the details and return a JSON object with:
      - title: a concise title (string)
      - description: a formatted, professional description (string)
      - priority: "Low", "Medium", or "High"
      - tags: array of strings (max 3 tags)
      
      Respond with ONLY the JSON object.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      }
    });

    res.json(JSON.parse(response.text));
  } catch (error) {
    console.error('Gemini error:', error);
    res.status(500).json({ error: 'Failed to categorize task' });
  }
});

app.post("/api/drive/sync", async (req, res) => {
  try {
    const tokens = req.cookies.google_tokens;
    if (!tokens) return res.status(401).json({ error: 'Not authenticated' });
    
    const oauth2Client = getOAuth2Client();
    oauth2Client.setCredentials(JSON.parse(tokens));
    
    const drive = google.drive({ version: 'v3', auth: oauth2Client });
    
    const { data } = req.body; // Full app state (tasks, clients, etc)
    const fileContent = JSON.stringify(data, null, 2);
    
    // See if file already exists in this app's scope
    const searchRes = await drive.files.list({
      q: "name='kanban_backup.json' and trashed=false",
      spaces: 'drive',
      fields: 'files(id, name)'
    });
    
    let fileId;
    if (searchRes.data.files && searchRes.data.files.length > 0) {
      fileId = searchRes.data.files[0].id;
      await drive.files.update({
        fileId: fileId,
        media: {
          mimeType: 'application/json',
          body: fileContent
        }
      });
    } else {
      const createRes = await drive.files.create({
        requestBody: {
          name: 'kanban_backup.json',
          mimeType: 'application/json',
        },
        media: {
          mimeType: 'application/json',
          body: fileContent
        }
      });
      fileId = createRes.data.id;
    }
    
    res.json({ success: true, fileId });
  } catch (error) {
    console.error('Drive API error:', error);
    res.status(500).json({ error: 'Failed to sync to Drive' });
  }
});

app.post("/api/calendar/sync", async (req, res) => {
  try {
    const tokens = req.cookies.google_tokens;
    if (!tokens) return res.status(401).json({ error: 'Not authenticated' });
    
    const oauth2Client = getOAuth2Client();
    oauth2Client.setCredentials(JSON.parse(tokens));
    
    const calendar = google.calendar({ version: 'v3', auth: oauth2Client });
    
    const { tasks } = req.body;
    
    // Simple implementation: Create all-day events for tasks with a due date that are not archived or done
    let added = 0;
    
    for (const task of tasks) {
      if (task.dueDate && !task.isArchived && task.columnId !== 'col-done') { // Only sync active tasks with due date
        // Note: Realistically, you'd want to store the eventId on the task to update/delete it later.
        // For simplicity, we just add events if they don't already exist with the same summary and date
        
        const dateStr = task.dueDate.split('T')[0]; // YYYY-MM-DD
        
        const searchRes = await calendar.events.list({
          calendarId: 'primary',
          q: task.title,
          timeMin: dateStr + 'T00:00:00Z',
          timeMax: dateStr + 'T23:59:59Z',
        });
        
        if (!searchRes.data.items || searchRes.data.items.length === 0) {
          await calendar.events.insert({
            calendarId: 'primary',
            requestBody: {
              summary: `Task: ${task.title}`,
              description: task.description,
              start: { date: dateStr },
              end: { date: dateStr },
            }
          });
          added++;
        }
      }
    }
    
    res.json({ success: true, added });
  } catch (error) {
    console.error('Calendar API error:', error);
    res.status(500).json({ error: 'Failed to sync to Calendar' });
  }
});


async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
