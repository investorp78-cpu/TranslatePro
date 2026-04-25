# TranslatePro v2 — Free Language Translation Script

A clean, modern, self-hosted language translation web app.
**No API key required. No credit card. Completely free.**
Powered by the MyMemory Translation API.

---

## 📦 What's Included

```
translatepro/
├── backend/
│   ├── server.js          ← Node.js / Express API server
│   ├── package.json
│   └── .env.example       ← Copy to .env and configure
├── frontend/
│   └── public/
│       ├── index.html
│       ├── css/style.css
│       └── js/app.js
└── README.md
```

---

## ✅ Requirements

- Node.js 16 or higher
- That's it — no API keys, no paid accounts

---

## 🚀 Installation (5 Minutes)

### Step 1 — Extract the files

Unzip the package on your server or local machine.

### Step 2 — Configure the backend

```bash
cd translatepro/backend
cp .env.example .env
```

Open `.env`:

```env
PORT=3001
ALLOWED_ORIGIN=https://yourdomain.com
CONTACT_EMAIL=your@email.com
```

> `CONTACT_EMAIL` is optional but recommended — it increases the free daily
> translation limit from 5,000 to 10,000 characters/day. No account needed.

### Step 3 — Install and start

```bash
npm install
npm start
```

The backend will run on `http://localhost:3001`.

### Step 4 — Serve the frontend

The `frontend/public` folder is a plain HTML/CSS/JS app. No build step needed.

**Option A — Nginx / Apache**
Point your document root to `frontend/public`.

**Option B — Quick local test**
```bash
npx serve frontend/public
```

**Option C — Free static hosting**
Upload `frontend/public` to Netlify or Vercel (drag and drop).

### Step 5 — Open the app

Visit your frontend URL. Click the ⚙ Settings icon and set the Backend URL
to wherever your Node.js server is running, then click Save.

---

## ⚙️ Configuration

| Setting | Where | Description |
|---------|-------|-------------|
| `PORT` | backend `.env` | Port the backend listens on (default: 3001) |
| `ALLOWED_ORIGIN` | backend `.env` | CORS origin restriction (default: `*`) |
| `CONTACT_EMAIL` | backend `.env` | Optional email to increase free daily limit |
| Backend URL | App UI → Settings ⚙ | URL of your running backend server |

---

## 🌐 Features

- Translate between 100+ languages
- Automatic language detection
- Copy translated text to clipboard
- Text-to-Speech (listen to translation)
- Translation history (last 50, stored in browser)
- Dark / Light mode toggle
- Auto-translates after 1.2s of idle typing
- Keyboard shortcut: Ctrl+Enter / Cmd+Enter
- Rate limited: 100 requests per 15 minutes per IP
- Fully responsive — works on mobile

---

## 🔑 Translation API — MyMemory (Free)

TranslatePro uses the [MyMemory API](https://mymemory.translated.net/) which is:

- **100% free** — no credit card, no account required
- **No API key needed** — works out of the box
- Supports 100+ languages

**Free daily limits per IP:**

| Configuration | Characters/day |
|--------------|----------------|
| No email set | 5,000 |
| `CONTACT_EMAIL` set in `.env` | 10,000 |
| MyMemory registered account (free) | 50,000 |

For high-traffic deployments, you can register a free MyMemory account at
https://mymemory.translated.net/app/login and use the API key they provide
by adding it to the backend request params (`key` parameter).

---

## 🛠️ Deployment — VPS (Recommended)

### Using PM2

```bash
npm install -g pm2
cd translatepro/backend
pm2 start server.js --name translatepro
pm2 save
pm2 startup
```

### Nginx reverse proxy

```nginx
server {
    listen 80;
    server_name yourdomain.com;

    # Serve frontend
    root /var/www/translatepro/frontend/public;
    index index.html;

    # Proxy API to backend
    location /api/ {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

---

## ❓ Troubleshooting

**"Cannot connect to backend"**
→ Make sure the Node server is running: `npm start` in the `backend/` folder
→ Check the Backend URL in ⚙ Settings

**Translations stop working**
→ You may have hit the daily free limit (5,000–10,000 chars/day)
→ Add a `CONTACT_EMAIL` in `.env` to double the limit
→ Limits reset every 24 hours

**CORS error in browser console**
→ Set `ALLOWED_ORIGIN` in `.env` to your exact frontend URL

---

## 📄 License

Sold under CodeCanyon Regular/Extended License.
Single end-product use only. Redistribution of source code is not permitted.

---

## 💬 Support

Use the CodeCanyon comments section or contact via your purchase email.
Include your purchase code and a description of the issue.
