# GuruMitra

A local tuition matching project for parents, B.Tech mentors and an administrator. React 18, Vite, React Router 6, Axios and plain CSS run in the browser. Express 4, Socket.IO, mysql2 and MySQL 8 provide the API and storage. Video uses WebRTC and Google's public STUN service. Fonts and the illustrative AI-generated photo are bundled locally.

## Windows setup in VS Code

1. Extract the ZIP. Open the **gurumitra** folder in VS Code. Install Node.js LTS (22.12+ or 24 LTS), MySQL Community Server 8 and MySQL Workbench. Start the MySQL Windows service on port 3306. Restart VS Code after installing Node.
2. In Workbench connect to your local server. Open **database/schema.sql** and run the entire script once against a fresh installation without existing GuruMitra tables. Refresh Schemas. Confirm that `SELECT * FROM gurumitra.subjects;` returns eight rows. The script creates tables and is not an upgrade script.
3. Open a **Command Prompt** terminal from the VS Code terminal dropdown in the project root. Run these commands.

```bat
cd backend
npm ci
copy .env.example .env
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

4. Open **backend/.env** in VS Code. Paste the generated value after JWT_SECRET=. Set DB_USER and DB_PASSWORD for your local database. Quote a password containing #. Use a dedicated database account with SELECT, INSERT, UPDATE and DELETE on gurumitra.* for normal use. Leave CLIENT_URL as http://localhost:5173 with no trailing slash. Keep .env private.
5. In the same terminal create your administrator once. Replace both sample arguments with your own 10-digit login and unique password. Command history may record these values.

```bat
node scripts/createAdmin.js 9000000009 "ReplaceWithYourOwnPassword"
```

6. For a local demonstration only, optionally run `node scripts/seedDemoData.js` once. Then start the backend with `npm run dev` or `npm start`. Visit http://localhost:5000/api/health and expect an ok status. The health route checks HTTP. Logging in tests the database.
7. Open a second Command Prompt terminal at the project root.

```bat
cd frontend
npm ci
copy .env.example .env
npm run dev
```

8. Leave both terminals running. Open http://localhost:5173 in Chrome or Edge. Use localhost consistently. To stop either server, press Ctrl+C in its terminal.

## Quick demonstration

The optional demo accounts all use **Demo@123**. Keep these sample accounts off public systems.

| Phone | Role | Example |
| --- | --- | --- |
| 9000000000 | Parent | Choose One-to-One Offline |
| 9000000001 | Ananya Rao | Kurnool, Maths and Physics |
| 9000000002 | Arjun Reddy | Kurnool West, Maths and Coding |
| 9000000003 | Kavya Devi | Hyderabad, languages |

- Use a regular browser and a private window for different roles. Tabs in the same window share one login.
- Search Kurnool with Maths and Physics. Ananya should rank above Arjun. Send a request. In the mentor dashboard refresh and accept. Refresh My Requests as the parent. Requests and demo lists update on page entry or reload. Chat is live.
- Open the same chat on both sides. Send a message, reload and check the history. Select Start call on one side, Answer on the other and grant camera and microphone access. Try mute, camera and end call. A single webcam may be unavailable to a second browser. Calls need localhost or HTTPS and a network that allows direct peer traffic. STUN alone cannot connect every pair of networks. This version has no TURN relay.
- Schedule a future demo. The other user can reload the chat to see it and mark it done or cancelled. Times display in each browser's local timezone. Agree on fees directly. No payment processing is included.
- Try Report a problem. Sign in as admin, open Support tickets and close it.
- For a fresh account, register, then sign in as admin in another browser. Verify by phone outside the app and approve in the queue. Select Check status in the original window. Rejected accounts can be approved under All users. A new mentor must enable availability on the dashboard. Offline and group mentors need a name and general area first.

## Testing and troubleshooting

- From frontend run `npm run build`. For a local production preview stop Vite dev first and run `npm run preview -- --port 5173 --strictPort` to keep the permitted origin.
- Optional API checks on a disposable local database only, with the backend running, from backend run `node scripts/smoke.js 9000000009 "ReplaceWithYourOwnPassword"` using your admin credentials. This adds test accounts, tickets and a request. It checks approval, permissions, matching, availability, duplicate blocking and chat access.
- If login fails, check the database service, username, password and schema. Restart the backend after any .env change. If the page cannot reach the API, check the exact port and hostname in both .env files and restart both processes.
- Use general areas only. The app has no home address field. Free text cannot reliably detect all personal information. Never include private addresses or phone numbers in messages, names, areas or support text. Only admins receive account phone numbers. The starter is for local evaluation. Before real-world use, review privacy and safeguarding, authentication rate limits, deployment security, backups and data retention.
- Local verification during development used a temporary SQL test adapter and a separate schema import in MariaDB. Verify on MySQL 8 with the smoke script. WebRTC offer and answer were observed, but the test environment did not establish live media.
