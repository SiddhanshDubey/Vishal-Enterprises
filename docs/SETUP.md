# Setup guide (for the owner — no coding needed after this)

## 1. Install Node.js
Download Node.js 22+ from https://nodejs.org and install it. Then open a terminal in this project folder.

## 2. Create the database and example catalog
```bash
npm run migrate
npm run seed
```
This creates `data/app.db` and adds example products/services you can edit or delete.

## 3. Create your admin account
```bash
node scripts/create-admin.js your-email@example.com "your-strong-password"
```
- Password must be at least 10 characters. Choose a strong one and keep it safe.
- No password is stored in the code — it is hashed in the database.

## 4. Tell the app who the admin is
Copy `.env.example` to `.env` and set:
```
ADMIN_EMAIL=your-email@example.com
SESSION_SECRET=<run: node -e "console.log(require('crypto').randomBytes(32).toString('hex'))">
```
Only this email can open `/admin`. If `ADMIN_EMAIL` is blank, nobody can (fail-closed).

## 5. Start the website
```bash
npm start
```
Open http://localhost:8000 — the public catalog.
Open http://localhost:8000/admin — sign in to manage products, services, categories, business details and enquiries.

## 6. Add your verified contact details
In admin → **Business details**, enter your verified phone, email and full address, then Save.
Until then, those details are hidden from the website (no fake numbers are shown).

## 7. Replace the logo (optional)
Replace `assets/logo.svg` with your logo file (keep the same name), or upload photos to `assets/` and link them as `/assets/your-photo.jpg` in product image fields.

## Tests
```bash
npm test
```
