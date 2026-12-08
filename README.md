# MediSlot – Clinic Appointment Booking System

## 1. Project Description
**MediSlot** is a full-stack Clinic Appointment Booking System built for the **ITUE301 Practical Examination (Set B)**. It allows patients to register, log in, browse doctors, book in-person or video consultations with automatic fee calculation, filter and cancel appointments, and provides a lazy-loaded Doctor Panel with role-based access control, MongoDB persistence, `node-cache` optimization, and asynchronous `EventEmitter` reminders.

---

## 2. Technology Stack
- **Frontend:** React, Vite, JavaScript, React Router DOM, React Context API, CSS (soft pastel palette)
- **Backend:** Node.js, Express.js, JavaScript
- **Database & ODM:** MongoDB, Mongoose
- **Authentication & Security:** JSON Web Tokens (`jsonwebtoken`), `bcryptjs`
- **Performance & Async Processing:** `node-cache`, Node.js `EventEmitter`

---

## 3. Folder Structure

```text
awf_exam/
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── AppointmentCard.jsx
│   │   │   ├── NavBar.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── pages/
│   │   │   ├── BookAppointmentPage.jsx
│   │   │   ├── DoctorPanel.jsx
│   │   │   ├── LoginPage.jsx
│   │   │   └── MyAppointmentsPage.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── events/
│   │   └── appointmentEvents.js
│   ├── listeners/
│   │   └── reminderListener.js
│   ├── middleware/
│   │   ├── authGuard.js
│   │   ├── authorize.js
│   │   ├── errorHandler.js
│   │   ├── requestLogger.js
│   │   └── validateAppointment.js
│   ├── models/
│   │   ├── Appointment.js
│   │   ├── Doctor.js
│   │   └── User.js
│   ├── routes/
│   │   ├── appointmentRoutes.js
│   │   ├── authRoutes.js
│   │   └── doctorRoutes.js
│   ├── package.json
│   ├── seedDoctors.js
│   └── server.js
├── .env.example
├── .gitignore
└── README.md
```

---

## 4. Frontend Installation & Run Instructions
From `frontend/`:
```bash
npm install
npm run dev
```
To create a production build and inspect the lazy-loaded `DoctorPanel` chunk:
```bash
npm run build
```

---

## 5. Backend Installation & Run Instructions
From `backend/`:
```bash
npm install
node server.js
```
*(Or `npm start`)*

---

## 6. MongoDB Setup Instructions
1. Ensure MongoDB Community Server is running locally (default URI: `mongodb://127.0.0.1:27017/medislot`) or use your MongoDB Atlas URI.
2. Seed the initial doctors (includes 4 doctors, with 1 marked `isAvailable: false`) from `backend/`:
   ```bash
   npm run seed
   ```
   Alternatively, open MongoDB Compass, connect to your `medislot` database, and insert at least 3 documents into the `doctors` collection (with at least 1 having `"isAvailable": false`).

---

## 7. Environment Variable Setup
1. Copy root `.env.example` to `.env` and fill in your values:
   ```env
   MONGO_URI=mongodb://127.0.0.1:27017/medislot
   JWT_SECRET=your_secret_key_here
   PORT=5000
   ```
2. Copy `frontend/.env.example` to `frontend/.env`:
   ```env
   VITE_API_URL=http://localhost:5000/api/v1
   ```
Never commit `.env` files to GitHub (`.env` is listed in `.gitignore`).

---

## 8. API Endpoint Table
Base URL: `http://localhost:5000/api/v1`

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/v1/auth/register` | Public | Register a new patient (forces `role: "patient"`, hashes password with bcrypt) |
| `POST` | `/api/v1/auth/login` | Public | Authenticate user and return 1-hour JWT + user info |
| `GET` | `/api/v1/doctors` | Public | Fetch all doctors (cached 60s under `doctors:all`, sets `X-Cache` header) |
| `PATCH` | `/api/v1/doctors/:id` | Doctor | Update doctor `isAvailable` and invalidate `doctors:all` cache |
| `POST` | `/api/v1/appointments` | Patient | Validate input, check slot clash, compute fee server-side, emit reminder event |
| `GET` | `/api/v1/appointments/my` | Patient | Fetch logged-in patient's appointments sorted newest first with populated doctor |
| `PATCH` | `/api/v1/appointments/:id/cancel` | Owner only | Cancel a `booked` appointment owned by the logged-in patient |
| `PATCH` | `/api/v1/appointments/:id/status` | Doctor | Advance status forward-only (`booked` → `checked-in` → `in-consultation` → `completed`) |

---

## 9. Authentication, Components & Fee Rule
- **`AuthContext` (`frontend/src/context/AuthContext.jsx`):** Holds `{ user, token, role }` and exposes `login()` and `logout()`.
- **`ProtectedRoute` (`frontend/src/components/ProtectedRoute.jsx`):** Redirects unauthenticated users (`!token`) to `/` and redirects non-doctor users accessing `/doctor` to `/my-appointments`.
- **JWT & `bcryptjs`:** Passwords are hashed with `bcryptjs` on registration and compared on login. Successful login issues a 1-hour JWT containing `{ id, role }`, verified on protected routes by `authGuard` and checked by `authorize(...roles)`.
- **`AppointmentCard` (`frontend/src/components/AppointmentCard.jsx`):** Presentational component accepting `appointmentNo`, `doctorName`, `date`, `timeSlot`, `visitType`, `status`, `fee`, and `onCancel`. Formats dates as `DD/MM/YYYY`, displays coloured status pills (`booked`: Blue, `checked-in`: Teal, `in-consultation`: Orange, `completed`: Green, `cancelled`: Grey), shows a `VIDEO` tag only for `visitType === "video"`, and shows the `Cancel` button only when `status === "booked"`, invoking `onCancel(appointmentNo)`.
- **Payable Fee Calculation:**
  - **In-person:** `consultationFee`
  - **Video:** `Math.round(consultationFee * 0.8)` (80% rounded to nearest rupee)
  - Derived directly during render in `BookAppointmentPage` and calculated authoritatively on the server in `POST /api/v1/appointments`.

---

## 10. Richardson Maturity Model Assessment
**Level Reached: Level 2 (HTTP Verbs & Status Codes)**

The API reaches Level 2 because it uses resource-oriented URIs (`/api/v1/doctors`, `/api/v1/appointments`) combined with appropriate HTTP methods (`GET`, `POST`, `PATCH`) and meaningful status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`). It does not reach Level 3 because JSON responses do not include HATEOAS hypermedia control links (`_links`) to drive client state transitions.

---

## 11. Lazy-Loading Bundle-Size Comparison
`DoctorPanel` is loaded via `React.lazy(() => import('./pages/DoctorPanel'))` and `<Suspense fallback={<div>Loading doctor tools…</div>}>`.

Run `npm run build` in `frontend/` and record the actual Vite output below. *(To obtain a baseline "Before lazy loading" measurement, temporarily use a static import for `DoctorPanel` in `App.jsx`, run `npm run build`, record the main bundle size, then restore `React.lazy()` and rebuild.)*

| Build Mode | Main JS Chunk Size | DoctorPanel Chunk Size |
|---|---|---|
| Before `React.lazy()` (baseline) | _Record actual measured size_ | N/A (bundled in main) |
| After `React.lazy()` | _Record actual measured size_ | _Record actual measured size_ |

---

## 12. Cache Response-Time Measurements (`GET /api/v1/doctors`)
Test `GET http://localhost:5000/api/v1/doctors` in Postman (ensure cache is cold or invalidated via `PATCH /api/v1/doctors/:id` before each MISS measurement) and fill in your actual measured response times:

| Request | Response time |
|---|---|
| MISS 1 | _Actual measured value (ms)_ |
| MISS 2 | _Actual measured value (ms)_ |
| MISS 3 | _Actual measured value (ms)_ |
| Average MISS | _Calculated average (ms)_ |
| HIT 1 | _Actual measured value (ms)_ |
| HIT 2 | _Actual measured value (ms)_ |
| HIT 3 | _Actual measured value (ms)_ |
| Average HIT | _Calculated average (ms)_ |

*Interpretation (complete after recording):* _Compare Average HIT vs Average MISS to describe how serving from in-memory `node-cache` avoids MongoDB query latency._

---

## 13. Event-Driven Background Processing
`backend/events/appointmentEvents.js` exports a single shared `AppointmentEvents` (`EventEmitter`) instance. After `POST /api/v1/appointments` saves the appointment to MongoDB, it emits `appointment-booked` with `{ appointmentNo, doctorName, date, timeSlot }` and immediately returns HTTP `201`. `backend/listeners/reminderListener.js` (registered once at startup) logs `[REMINDER] start`, simulates a 2-second SMS delay via `setTimeout`, and logs `[REMINDER] done` inside `try/catch` blocks so listener errors never crash the server.

---

## 14. Scaling Analysis (3 Backend Instances Behind a Load Balancer)
If MediSlot runs three backend instances behind a load balancer, in-memory `node-cache` becomes inconsistent across instances because a `PATCH /api/v1/doctors/:id` invalidation only clears cache on the instance handling that request, so it should be replaced with a shared external cache like **Redis**. Likewise, an in-process `EventEmitter` only triggers listeners inside that single Node process and loses pending reminders if the instance restarts, so it should be replaced with a durable message queue (such as **Redis/BullMQ** or **RabbitMQ**) processed by background workers. Finally, simultaneous `POST /api/v1/appointments` requests on two instances can pass the application-level `findOne` slot check at the same time (race condition), so MongoDB should enforce atomicity via a **partial unique index** on `{ doctorId: 1, date: 1, timeSlot: 1 }` where `status != "cancelled"`, keeping every API instance stateless.

---

## 15. Known Limitations
- **Doctor account creation:** Public `/api/v1/auth/register` always creates `patient` accounts for security; a `doctor` account must be created or promoted directly in MongoDB (e.g., via MongoDB Compass) for testing `/doctor` and doctor-only endpoints.
- **Doctor Panel UI:** Per examination scope, `DoctorPanel.jsx` is a lazy-loaded placeholder dashboard; appointment status transitions are tested directly via `PATCH /api/v1/appointments/:id/status` in Postman/Thunder Client.
