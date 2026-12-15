# Vote Party 🍪

A Vue 3 voting app for parties and contests. People enter items (cookies, chili, costumes…), everyone fills out one vote card picking a favorite in each category, and the admin reveals the winners.

You can save as many **vote parties** as you like (Cookie Party 2026, Chili Cook-off, Cookie Party 2027…). Each one has its own title, categories, entries, votes and results, and its own link. The admin can change the **title**, what's being voted on (“Cookie” / “Baker”), and the **categories**, so it works for any contest.

## Screens

| Screen | Who | What |
|---|---|---|
| **All vote parties** | everyone | List of saved vote parties, newest first. **+ New vote party** (PIN) creates one, either with the cookie defaults or copying another party's categories. |
| **Party home** | everyone | Big tablet-friendly buttons. Bookmark this page's link on the tablet for party day. |
| **Add Cookie** | bakers | Enter an item name + who made it |
| **Vote** | guests | Name + one pick per category. Each name can vote once. After submitting it shows “Pass the tablet” and resets in 10 seconds. |
| **Results** | everyone | “Coming soon” until the admin reveals the winners, then just the winner of each category. Ties are shown. |
| **Admin** (⚙︎) | you | PIN protected. See the full vote counts, open/close entries and voting, reveal the winners, edit title and categories, edit or delete entries, view or delete vote cards, clear votes, delete the party. |

Default admin PIN: **1234** (change it in `.env.local`, see below).

## Run it on your computer

```bash
npm install
npm run dev
```

Open the URL it prints. `npm run dev` also prints a **Network** URL (like `http://192.168.1.20:5173`) that a tablet on the same Wi-Fi can open.

## Two ways to store data

1. **This device only** (default, no setup). Data lives in the tablet's browser. Fine if the whole party uses **one tablet**.
2. **Firebase** (free). Data is shared live, so guests can vote from their own phones while the tablet shows results. Set it up with the steps below.

---

## Host it for free with Firebase (about 15 minutes)

Firebase's free **Spark** plan covers hosting and the database, and no credit card is needed.

### 1. Create the Firebase project
1. Go to https://console.firebase.google.com and click **Create a project** (e.g. `cookie-party`). You can turn Google Analytics off.
2. In the left menu go to **Build → Firestore Database → Create database**. Pick a location near you and start in **production mode**.
3. Click the **⚙︎ → Project settings → General**. Under **Your apps** click the **`</>` (Web)** icon, give it a nickname, and register it. (You don't need to tick “Firebase Hosting” here.)
4. Copy the values from the `firebaseConfig` it shows.

### 2. Add your config
```bash
cp .env.example .env.local
```
Fill in `.env.local`:
```
VITE_ADMIN_PIN=pick-a-pin
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project
VITE_FIREBASE_APP_ID=...
```
Run `npm run dev` again. Admin should now say **Storage: Firebase (shared across all devices)**.

### 3. Deploy
```bash
npm install -g firebase-tools
```
```bash
firebase login
```
```bash
firebase use --add
```
(pick your project and name the alias `default`)
```bash
npm run deploy
```
That builds the app and uploads the site and database rules. You get a URL like **https://your-project.web.app**. Open it on the tablet and use **Share → Add to Home Screen** so it opens full screen like an app.

To redeploy after changes, run `npm run deploy` again.

### Database rules
`firestore.rules` lets anyone with the link read the data and add entries and votes. Vote cards can't be edited after they're cast. All writes **lock automatically after Jan 31, 2027**, so change that date in `firestore.rules` for your next party and redeploy.

The admin PIN is a light lock for a friendly party, not real security. Anyone who reads the site's code can find it.

## A new contest later
Go to **All vote parties → + New vote party**. Earlier parties stay saved with their results.

## Party-day checklist
- [ ] **+ New vote party** → set the title and categories → **Save settings**
- [ ] Open the party on the tablet and bookmark it / Add to Home Screen
- [ ] Entries open: bakers add their cookies
- [ ] Admin → close **Entries**
- [ ] Guests vote
- [ ] Admin → close **Voting** → tap **Reveal the winners** 🏆 (admin only; they appear on everyone's Vote and Results pages)
