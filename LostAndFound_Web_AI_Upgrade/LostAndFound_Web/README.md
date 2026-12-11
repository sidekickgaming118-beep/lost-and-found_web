# Campus Lost & Found Web App

A browser-based Lost & Found prototype with an optional **AI-assisted item matching** feature.

## Run the basic app

1. Install Node.js (LTS).
2. Open a terminal in this folder.
3. Run `npm install`.
4. Run `npm start`.
5. Open `http://localhost:3000`.

The app includes demo reports. Create an account using any valid email address to explore the features.

## Enable AI-assisted matching

The AI feature uses the Gemini API from the server, not directly from browser JavaScript. It compares a selected lost/found report with active reports of the opposite type, using the available names, categories, descriptions, and uploaded photos. It returns possible matches with a confidence estimate and a short reason.

1. Get an API key from Google AI Studio.
2. Copy `.env.example` to a new file named `.env`.
3. Put your key in `GEMINI_API_KEY` in `.env`.
4. Run `npm install` and `npm start` (or restart the server).
5. Open a report and select **Find possible matches**.

**Security:** Keep `.env` private. Do not put the API key in `js/app.js`, HTML, screenshots, or a public repository. Add `.env` to `.gitignore` before using Git.

## Important limitations

- This is still a prototype. User accounts and reports are stored in that browser's `localStorage`; they are not shared between devices or users. A real campus deployment needs a shared database and proper authentication.
- AI suggestions are not proof that an item belongs to someone. Users/admins must verify identifying details before returning an item.
- AI matching requires an internet connection and a configured Gemini API key. Without it, the rest of the app still works, but AI matching displays a setup message.
- Only report details and uploaded item photos are sent to the AI endpoint for matching. Contact numbers and reporter email addresses are not included in the AI request.

## Project structure

- `index.html` – page shell
- `css/style.css` – responsive design and themes
- `js/app.js` – app logic and AI matching interface
- `server.js` – backend API; keeps the Gemini key off the client
- `.env.example` – environment variable template
