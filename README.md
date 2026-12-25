# CareSync

CareSync is a telehealth and specialist booking platform for Bangladesh. Patients search for doctors by department, condition, city or fee, book an open slot, pay by card and get their prescription online. Doctors manage slots, patients and earnings. Admins verify doctors and watch bookings and payments.

This repository holds the Next.js client. The Express API is in [caresync-server](https://github.com/TarekAhmed353/caresync-server).

## Links

- Live site: https://caresync-tarek.vercel.app
- Live API: https://caresync-api-tarek.vercel.app

## Test accounts

| Role | Email | Password |
|---|---|---|
| Admin | admin@caresync.com | Admin@1234 |
| Doctor | doctor@caresync.com | Demo@1234 |
| Patient | patient@caresync.com | Demo@1234 |

Payments run in Stripe test mode. Use card `4242 4242 4242 4242`, any future expiry date and any CVC.

## Features

**For everyone**
- Home page with quick search, featured doctors, departments and patient feedback, all loaded from MongoDB
- Doctor search with department, city, fee and verified filters, sorting and pages
- Clinics and departments, how it works, about and contact pages with a map and support tickets
- Light and dark theme, saved between visits

**For patients**
- Slot booking for clinic visits or online consultations, with a slot hold during payment
- Stripe Checkout with success, fail and cancel pages
- Appointments, cancellation of pending bookings, payment history and PDF receipts
- Prescriptions as PDF, one review per completed visit, saved doctors
- CareSync AI Health Assistant that suggests a department and shows doctors you can book

**For doctors**
- Profile with license upload and admin review
- Slot creation, editing and removal with overlap protection
- Patient queue with symptoms, medical history, attendance, status, prescriptions and notes
- Earnings, monthly appointments and rating charts

**For admins**
- Doctor approval, rejection, suspension and verified badge
- User roles and suspension, departments, all bookings, transaction audit and support tickets
- Platform revenue, users, active appointments and top specialties

## Built with

Next.js App Router, TypeScript, Tailwind CSS v4, shadcn/ui, Motion, Better Auth with the MongoDB adapter, Recharts, jsPDF, Sonner and Lucide icons.

## Run it locally

You need Node.js 20 or newer, a MongoDB database and the [server](https://github.com/TarekAhmed353/caresync-server) running on port 8000.

```bash
git clone https://github.com/TarekAhmed353/caresync-client.git
cd caresync-client
npm install
cp .env.example .env.local
npm run dev
```

Fill in `.env.local` before you start:

| Name | What it is |
|---|---|
| `BETTER_AUTH_SECRET` | A long random string |
| `BETTER_AUTH_URL` | `http://localhost:3000` |
| `MONGODB_URI` | MongoDB connection string, the same database as the server |
| `DB_NAME` | Database name |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Google OAuth web client |
| `IMGBB_API_KEY` | ImgBB key for photo uploads |
| `NEXT_PUBLIC_API_URL` | `http://localhost:8000` |

For Google login, add `http://localhost:3000/api/auth/callback/google` as a redirect URI in Google Cloud.

## Scripts

- `npm run dev` starts the development server
- `npm run build` makes a production build
- `npm run start` runs the production build
- `npm run lint` checks the code

## Notes

Doctors, clinics and patients on the site are invented. The doctor photos are free stock photos from Pexels and Unsplash. CareSync is a student project and does not give medical advice.
