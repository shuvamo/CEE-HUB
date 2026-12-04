# CEE Hub — Lectures, Notes, Syllabus Tracker & MCQs

A full-stack study portal for **MECEE-BL (CEE)** in Nepal. Students log in and can:
- watch YouTube lectures for each unit
- read your notes or open attached PDFs
- tick off topics in the full syllabus tracker
- take timed MCQ tests with real CEE marking (+1 correct, −0.25 wrong)

You manage everything from the **Admin Panel**.

The site has **light and dark themes**. Use the sun/screen/moon switch in the sidebar, the top bar on phones or the Account page. "Screen" follows the device's own setting, and the choice is remembered on each device.

**Syllabus:** official MEC Group 1 (MBBS, BDS, BSc Nursing, BASLP). That is 200 questions: Physics 50, Chemistry 50, Zoology 40, Botany 40 and MAT 20. It has 32 units and 211 topics, each with its CEE question weightage.

---

## 1. Run it on your computer (5 minutes)

1. Install **Node.js 18 or newer** from https://nodejs.org (choose the LTS version).
2. Unzip this folder, open a terminal inside it, and run:
   ```bash
   npm install
   npm start
   ```
3. Open **http://localhost:3000**.
4. Log in as admin:
   - Email: `admin@ceehub.local`
   - Password: `admin123`

   Change this password right away under **Account**.

To choose your own admin login before the first start, copy `.env.example` to `.env` and edit it.

## 2. How students get access

1. A student opens the site and clicks **Create an account**. They enter their name, an optional phone number, email and password.
2. The new account is **locked**. The student only sees a "Waiting for approval" screen showing their details. They can't open any lecture, note, PDF or test, and the server blocks these too, so a direct link doesn't get round it.
3. You see "*N students waiting for approval*" on your dashboard and in **Admin → Students**. For each student you can:
   - **Approve all subjects** in one click
   - **Choose subjects**: tick only the subjects they paid for (e.g. Zoology and Botany), and optionally set an **access end date**
   - **Reject**, which deletes the sign-up
4. The student clicks **Check again** (or logs in again) and gets in. Subjects they don't have show as **locked**. Practice tests and the mock test only use their unlocked subjects.
5. You can change access at any time with **Access** (add or remove subjects, extend the date, or **Remove all access**). When the end date passes, the student is shut out automatically until you renew it.

You can also create accounts yourself in **Admin → Students → Add a student yourself**. These are approved straight away with the subjects you tick.

### One device per student
Each student account works on **one device at a time**:
- If Sita is logged in on her phone and tries to log in on a laptop, the laptop shows: *"This account is already logged in on another device (Chrome on Android). Log out on that device first, or ask your institute to reset your device."*
- To switch devices, she taps **Log out** on the phone first.
- If she lost her phone or cleared her browser, open **Admin → Students → More → Reset device**. That device is logged out at once, and she can log in on the new one. Resetting a password or disabling an account also logs the device out.
- The **Device** column shows which device and browser each student is using and when they were last active.
- A different browser on the same phone counts as a different device.
- Admins can always log in on several devices.

You can change the behaviour with `DEVICE_LIMIT` in `.env`:
- `block` (default): the second device is refused.
- `replace`: logging in on a new device automatically logs the old one out.
- `off`: no limit.

To stop self sign-up completely, so only you create accounts, set `ALLOW_REGISTRATION=false` in `.env`.

## 3. Add content (Admin Panel)

| What | How |
|---|---|
| **Lectures** | Admin → Lectures. Pick the unit and paste any YouTube link (`watch?v=`, `youtu.be/`, `shorts/` or `live/`). A preview appears, then click **Add**. *Unlisted* videos work too, so they don't appear on your public channel. |
| **Notes** | Admin → Notes. Type notes (supports `# heading`, `**bold**` and `- lists`) and/or attach a PDF or image (up to 25 MB). Only logged-in users can open files. |
| **MCQs** | Admin → MCQs. Add one question at a time, or **bulk import** CSV or JSON (see `sample-mcqs.csv`). |
| **Students** | Admin → Students. Approve sign-ups, choose subjects and end dates, reset passwords, disable accounts, and see each student's syllabus % and test average. |

The **Overview** tab marks units that have no lectures yet. It also flags units with fewer MCQs than their CEE weightage, because the full mock test draws exactly that many questions per unit. You need 200+ well-spread questions for a full-length mock.

### Bulk MCQ CSV format
```
question,A,B,C,D,answer,explanation
"SI unit of force is:",Joule,Newton,Watt,Pascal,B,"F = ma, so kg·m/s²"
```
Choose the unit in the dropdown before importing. You can also copy a sheet from Excel or Google Sheets and paste it in; tab-separated data works.

## 4. Settings (`.env`)
| Key | Default | Meaning |
|---|---|---|
| `PORT` | 3000 | Web port |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | admin@ceehub.local / admin123 | First admin account (used only when no admin exists yet) |
| `ALLOW_REGISTRATION` | true | `false` = only the admin can create student accounts (useful for paid batches) |
| `DEVICE_LIMIT` | block | `block` = one device at a time and new devices are refused, `replace` = a new login logs out the old device, `off` = no limit |
| `JWT_SECRET` | auto-generated | Login token secret. Set your own in production. |
| `DATA_DIR` | ./data | Where the database and uploaded files are stored |
| `NODE_ENV` | — | Set to `production` when you host it on HTTPS |

## 5. Put it online
It's a normal Node app, so it runs on any host that supports Node:
- **Render.com / Railway.app**: create a "Web Service" from this folder (or a GitHub repo). Set the build command to `npm install` and the start command to `npm start`. **Add a persistent disk mounted at `/data` and set `DATA_DIR=/data`.** Without it, uploads and accounts are lost on every redeploy.
- **A VPS** (DigitalOcean, or a Nepali host with Node support): run it with `pm2 start server/server.js`, then put Nginx in front for HTTPS.

**Backups:** everything lives in the `data/` folder (`db.json` plus `uploads/`). Copying that folder is a full backup.

## 6. Project structure
```
server/
  server.js      Express API: auth, content, progress, quiz, admin
  syllabus.js    Full CEE syllabus: subjects, units, topics, weightage (edit to change chapters)
  seed-mcqs.js   36 starter MCQs loaded on first run
  db.js          JSON-file database (no native modules, installs anywhere)
public/
  index.html, styles.css, app.js   Frontend single-page app (no build step)
data/            Created at runtime: db.json, uploads/, secret.key
```

### Main API routes
`POST /api/auth/register|login|logout`, `GET /api/auth/me`, `GET /api/syllabus`, `GET /api/units/:id`, `GET/PUT /api/progress`, `GET /api/quiz?subject=|unit=|mode=mock`, `POST /api/quiz/submit`, `GET /api/stats`, and the admin-only `/api/admin/{videos,notes,mcqs,users}`.

## Scaling note
The JSON database is fine for a coaching institute with hundreds to a few thousand students. For more than that, move `db.js` to PostgreSQL or MongoDB. The rest of the code only uses the `db.data` object, so the change stays contained.
