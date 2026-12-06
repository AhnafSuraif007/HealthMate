# HealthMate (Ionic + Vanilla JavaScript)

## Technologies
- HTML, CSS and Vanilla JavaScript
- Ionic Core UI components
- Vite development server
- Capacitor Android project
- SQLite using Capacitor Community SQLite and Jeep-SQLite

## Project pages
- Home: daily dashboard and weekly/monthly summaries
- Add Record: create/update daily records and edit daily goals
- Records: search, filter, edit and delete saved records

## Run the web app
1. Open this project folder in VS Code.
2. Open a terminal in the project folder.
3. Run `npm install`.
4. Run `npm run dev`.
5. Open the local URL shown by Vite.

## Android
The existing `android` folder and `capacitor.config.json` are retained.
After installing dependencies and building the web app, use the Capacitor workflow:
- `npx cap sync android`
- Open the `android` folder in Android Studio.

Note: The SQLite database and existing database functions are retained in `src/database.js`.
