
# OpenMic Receptionist Agent

A modern receptionist intake system for managing AI receptionist bots and tracking calls. Backend in Node.js, frontend in React, with OpenMic integration.

## Features

- Responsive UI with smooth interactions
- Create, edit, delete, and list receptionist bots
- Call log viewer with filters and details
- Staff directory editor for quick updates
- Webhook hooks for pre call, in call, and post call
- Mobile friendly layout

## Tech stack

- Server Node.js, Express
- Web React, Vite
- OpenMic API integration

## Project structure

```
├── server/
│   ├── package.json
│   ├── server.js
│   ├── staff-data.js
│   └── .env                  # create this
├── web/
│   ├── package.json
│   ├── index.html
│   ├── main.jsx
│   ├── src/
│   │   ├── App.jsx
│   │   └── App.css
│   └── .env                  # create this
└── README.md
```

## Prerequisites

- Node.js 18 or newer
- npm 9 or newer
- An OpenMic API key
- Optional ngrok for public webhook testing

## Quick start

### 1. Backend

```bash
cd server
npm install
```

Create server/.env

```
OPENMIC_API_KEY=your_openmic_api_key
PORT=4000
```

Start the server

```bash
npm start
```

You should see, Server on http://localhost:4000

### 2. Web app

Open a new terminal

```bash
cd web
npm install
```

Create web/.env

```
VITE_API_BASE=http://localhost:4000
```

Start the dev server

```bash
npm run dev
```

Open http://localhost:5173

### 3. Public URL with ngrok

Install ngrok or use an existing account. Then run

```bash
ngrok http 4000
```

Copy the HTTPS URL from the ngrok terminal. Keep ngrok running while you test webhooks.

## Configure your OpenMic agent

Create a Simple Agent in the OpenMic dashboard.

- Name, Receptionist Bot
- First Message

```
Hello, this is the reception desk of Attack Capital. I can help you reach an employee or a department.
Who would you like to contact?
```

- Agent Prompt

```
You are the company receptionist od Attack Capital. Greet politely. If the variable visitor_name exists, greet them by name. Your goal is simple. Identify the employee or department the caller wants. Confirm the purpose of the visit or call. Then help them reach the right person or leave a message.

Always follow these rules.
1. Keep replies under 20 words. Ask one question at a time. Be clear and professional.
2. If caller has not given a name, ask, Who would you like to reach?
3. When the caller gives a name or department, call the function lookup_employee with the exact text you heard as the name field. Wait for the result.
4. If the function returns a match, read back location, department, and extension. Offer one of three actions. Transfer. Leave a voicemail. Send a text with details.
5. If the function returns not_found, ask for spelling. If still not found, offer to leave a message for the reception desk.
6. If the variable purpose exists, confirm it. If it does not, ask for the purpose in one line.
7. Never invent locations or phone numbers. If you are unsure, say you will leave a message for follow up.
8. End each call by stating the outcome in a short sentence so it is easy to summarize. Use phrases like transfer completed, message logged, visit scheduled.

Variables you may receive from pre call
visitor_name, purpose, last_visit

How to reference variables
If a variable exists, use it naturally in your wording. Do not mention variable names.

Tone
Helpful, concise, and professional.
```

- Voice, choose a neutral option
- Model, use your default
- Save the agent

## Webhook and function setup

Replace YOUR_NGROK_URL with the URL from ngrok.

Pre Call
- Toggle on
- URL, https://YOUR_NGROK_URL/webhooks/precall

Custom Functions
- Add function
- Name, lookup_employee
- Method, POST
- URL, https://YOUR_NGROK_URL/functions/lookup-employee
- Input body, name string
- Parse response, result.name, result.department, result.location, result.extension, result.availability

Post Call
- Toggle on
- URL, https://YOUR_NGROK_URL/webhooks/postcall

Save the agent after changes.

## Testing

Receptionist agent
1. In the OpenMic dashboard, click Test Call
2. Say, I want to reach Alice Johnson
3. The agent should return location and extension
4. End the call and review your server logs

Web UI
1. Open http://localhost:5173
2. Create a bot, edit it, delete it
3. Load calls and filter by bot id

Call reports
- After a test call, look in server/call_reports for JSON with transcripts and summaries

## Customize data

Edit server/staff-data.js

```javascript
export const STAFF = [
  {
    name: 'Your Name',
    department: 'Your Department',
    location: 'Your Office Location',
    extension: '1234',
    availability: 'available',
    email: 'your.email@company.com',
    phone: '+1-555-0123'
  }
];
```

Known callers

```javascript
export const KNOWN_CALLERS = {
  '+15550001111': {
    visitor_name: 'Priya Patel',
    purpose: 'Drop off documents',
    last_visit: '2025-09-10'
  }
};
```

## Scripts

From server
- npm start, start the API
- npm run dev, optional nodemon setup if you add it
- npm test, add tests if needed

From web
- npm run dev, start the Vite dev server
- npm run build, build static assets
- npm run preview, preview the build

## Security notes

- Do not commit .env files
- Rotate API keys that may have leaked
- Validate and sanitize all webhook inputs
- Limit CORS origins during deployment

## Production checklist

- Use a process manager for the server
- Serve the web build with a production web server
- Configure HTTPS for public endpoints
- Set logging and retention for call reports

## Troubleshooting

Server will not start
- Check OPENMIC_API_KEY is present
- Ensure port 4000 is free

Webhook calls fail
- Confirm ngrok URL is correct
- Server must be reachable on port 4000

UI does not load
- Both server and web dev server must be running
- Refresh the browser and check DevTools console

No call logs
- Make at least one test call
- Check server/call_reports

## License
Belongs to @anchaprem
