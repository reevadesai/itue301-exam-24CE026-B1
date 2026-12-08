# MediSlot – Clinic Appointment Booking System

## 1. About the Project

MediSlot is a Clinic Appointment Booking System developed for the **ITUE301 Practical Examination (Set B)**.

The main purpose of this project is to make booking doctor appointments easier for patients.

Patients can:
- Create an account and log in.
- View the list of available doctors.
- Book in-person or video appointments.
- See the consultation fee calculated automatically.
- View, filter, and cancel their appointments.

The project also includes a Doctor Panel with restricted access, a MongoDB database to store information, caching to improve response time, and background reminders when an appointment is booked.

---

## 2. Technologies Used

| Part | Technology | Purpose |
|---|---|---|
| Frontend | React | Builds the user interface |
| Frontend tooling | Vite | Runs and builds the React application |
| Routing | React Router DOM | Helps users move between pages |
| State management | React Context API | Shares login information across components |
| Backend | Node.js and Express.js | Handles requests and application logic |
| Database | MongoDB | Stores users, doctors, and appointments |
| ODM | Mongoose | Helps the backend work with MongoDB |
| Authentication | JWT | Checks whether a user is logged in |
| Password security | bcryptjs | Hashes passwords before storing them |
| Caching | node-cache | Temporarily stores data to reduce repeated database queries |
| Background processing | EventEmitter | Runs reminder tasks without delaying the main request |

---

## 3. Project Folder Structure

The project has two main folders: `frontend` and `backend`.

- `frontend` contains everything related to the user interface.
- `backend` contains the server, database models, API routes, and middleware.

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
│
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
│
├── .env.example
├── .gitignore
└── README.md
```

---

## 4. How to Run the Frontend

First, open a terminal inside the `frontend` folder.

Install the required packages:

```bash
npm install
```

Start the frontend:

```bash
npm run dev
```

Vite will provide a local URL, usually `http://localhost:5173`, where the application can be opened in the browser.

### Creating a production build

To check how the application is packaged for production, run:

```bash
npm run build
```

This command also helps us check whether the Doctor Panel is loaded separately using lazy loading.

---

## 5. How to Run the Backend

Open another terminal inside the `backend` folder.

Install the required packages:

```bash
npm install
```

Start the backend server:

```bash
node server.js
```

Alternatively, if the start script is configured in `package.json`, use:

```bash
npm start
```

The backend uses port `5000` by default.

---

## 6. MongoDB Setup

MediSlot uses MongoDB to store patient details, doctor details, and appointments.

Before starting the application:

1. Make sure MongoDB Community Server is installed and running.
2. The default database connection URL is:

   ```text
   mongodb://127.0.0.1:27017/medislot
   ```

3. Open a terminal inside the `backend` folder.
4. Run the following command to add the sample doctors:

   ```bash
   npm run seed
   ```

The seed script inserts four sample doctors into the database. One of them is marked as unavailable so that the application can demonstrate how unavailable doctors are handled.

You can also view the database and its collections using MongoDB Compass.

---

## 7. Environment Variables

Environment variables store configuration values separately from the source code.

MediSlot needs these variables to connect to MongoDB, create login tokens, and connect the frontend to the backend.

### Backend `.env`

Create a `.env` file inside the `backend` folder:

```env
MONGO_URI=mongodb://127.0.0.1:27017/medislot
JWT_SECRET=your_secret_key_here
PORT=5000
```

- `MONGO_URI` tells the backend where the MongoDB database is located.
- `JWT_SECRET` is used to create and verify JWT tokens.
- `PORT` tells the backend which port to use.

### Frontend `.env`

Create a `.env` file inside the `frontend` folder:

```env
VITE_API_URL=http://localhost:5000/api/v1
```

This tells the frontend where to send API requests.

**Important:** The `.env` files contain local configuration and should not be uploaded to GitHub. The `.gitignore` file is configured to exclude them.

---

## 8. API Endpoints

The backend provides REST APIs that allow the frontend to communicate with the server.

The base URL is:

`http://localhost:5000/api/v1`

| Method | Endpoint | Who can use it? | What it does |
|---|---|---|---|
| POST | `/auth/register` | Public | Creates a new patient account |
| POST | `/auth/login` | Public | Checks login details and returns a JWT |
| GET | `/doctors` | Public | Returns the list of doctors |
| PATCH | `/doctors/:id` | Doctor | Changes a doctor's availability |
| POST | `/appointments` | Patient | Books a new appointment |
| GET | `/appointments/my` | Patient | Shows the logged-in patient's appointments |
| PATCH | `/appointments/:id/cancel` | Appointment owner | Cancels an eligible appointment |
| PATCH | `/appointments/:id/status` | Doctor | Updates the appointment status |

### A few important points

- `GET` is used to retrieve information.
- `POST` is used to create new information.
- `PATCH` is used to update existing information.
- Public APIs can be accessed without logging in.
- Protected APIs require a valid JWT and the correct user role.

The backend also returns suitable HTTP status codes, such as:
- `200` – Request successful.
- `201` – New appointment or account created.
- `400` – Invalid request.
- `401` – User is not authenticated.
- `403` – User does not have permission.
- `404` – Requested resource was not found.
- `409` – Appointment slot conflict.
- `500` – Internal server error.

---

## 9. Login, Access Control, Components, and Fees

### Authentication using JWT

When a patient registers, the backend hashes the password using `bcryptjs` before saving it in MongoDB.

When the patient logs in:
1. The backend checks the email and password.
2. If the details are correct, it creates a JWT.
3. The token contains the user's ID and role.
4. The token is valid for one hour.
5. The frontend uses the token when making protected API requests.

The `authGuard` middleware checks whether the token is valid. The `authorize` middleware checks whether the user has permission to access a particular route.

### AuthContext

`AuthContext.jsx` stores the current user's login information, including:
- User details
- JWT token
- User role

It also provides `login()` and `logout()` functions so that different components can access and update authentication information.

### ProtectedRoute

`ProtectedRoute.jsx` prevents users from opening pages they are not allowed to access.

For example:
- A user who is not logged in is redirected to the login page.
- A patient trying to open the Doctor Panel is redirected to My Appointments.
- Only users with the doctor role can access the Doctor Panel.

### AppointmentCard

`AppointmentCard.jsx` displays the details of an appointment.

It receives seven props:

1. `appointmentNo`
2. `doctorName`
3. `date`
4. `timeSlot`
5. `visitType`
6. `status`
7. `fee`

It also receives an `onCancel` callback for handling cancellation.

The component:
- Displays the date in `DD/MM/YYYY` format.
- Shows different colours for different appointment statuses.
- Displays a `VIDEO` tag only for video appointments.
- Displays the Cancel button only when the appointment status is `booked`.
- Calls `onCancel(appointmentNo)` when the patient clicks Cancel.

### Appointment Fee Calculation

The fee depends on the type of appointment.

| Appointment Type | Fee |
|---|---|
| In-person | Full consultation fee |
| Video | 80% of the consultation fee, rounded to the nearest rupee |

For example, if a doctor's consultation fee is ₹500:

- In-person appointment: ₹500
- Video appointment: ₹400

The frontend calculates the fee while displaying the booking form. The backend also calculates it independently before saving the appointment. This prevents users from changing the fee by modifying frontend values.

---

## 10. Richardson Maturity Model

The MediSlot API follows **Level 2 of the Richardson Maturity Model**.

This model is used to understand how well a REST API follows REST principles.

### Why does MediSlot reach Level 2?

The API:
- Uses resource-based URLs such as `/doctors` and `/appointments`.
- Uses HTTP methods such as `GET`, `POST`, and `PATCH` for different operations.
- Returns meaningful HTTP status codes such as `200`, `201`, `400`, `401`, and `404`.

### Why is it not Level 3?

Level 3 requires HATEOAS. This means API responses should contain links that tell the client which actions it can perform next.

MediSlot does not currently include these links in its JSON responses. Therefore, it reaches Level 2, not Level 3.

---

## 11. Lazy Loading and Bundle Size Comparison

Lazy loading means loading a component only when it is actually needed, instead of loading every component when the application first opens.

In MediSlot, the `DoctorPanel` is loaded using:

```jsx
React.lazy(() => import('./pages/DoctorPanel'))
```

The component is displayed inside React's `Suspense` component:

```jsx
<Suspense fallback={<div>Loading doctor tools...</div>}>
```

This means the Doctor Panel can be downloaded separately when the user opens it.

### How to measure the difference

Run the production build:

```bash
npm run build
```

Vite displays the sizes of the generated JavaScript files.

To compare the results:

1. Temporarily change the lazy import into a normal static import.
2. Run `npm run build` and note the main JavaScript bundle size.
3. Restore the lazy import.
4. Run `npm run build` again.
5. Note the main bundle size and the separate Doctor Panel chunk size.

Fill in the table using the actual output from your builds.

| Build Mode | Main JS Chunk Size | DoctorPanel Chunk Size |
|---|---|---|
| Before lazy loading | Record actual size | Included in main bundle |
| After lazy loading | Record actual size | Record actual size |

Lazy loading helps reduce the amount of JavaScript that needs to be downloaded when the application initially opens.

---

## 12. Caching and Response-Time Comparison

MediSlot uses `node-cache` to temporarily store the list of doctors.

When the frontend requests the doctor list for the first time, the backend fetches the information from MongoDB and stores it in the cache.

This is called a **cache MISS**.

When the same information is requested again while it is still stored in the cache, the backend returns the saved data instead of querying MongoDB again.

This is called a **cache HIT**.

The doctor list is stored for 60 seconds.

The response includes an `X-Cache` header:
- `X-Cache: MISS` means the data was fetched from MongoDB.
- `X-Cache: HIT` means the data was returned from the cache.

The cache is also cleared when a doctor's availability is updated, so that the application does not keep showing old information.

### How to measure response times

Use Postman to send requests to:

`GET http://localhost:5000/api/v1/doctors`

Record the response times shown by Postman.

| Request | Response Time |
|---|---|
| MISS 1 | Actual time in ms |
| MISS 2 | Actual time in ms |
| MISS 3 | Actual time in ms |
| Average MISS | Calculate the average |
| HIT 1 | Actual time in ms |
| HIT 2 | Actual time in ms |
| HIT 3 | Actual time in ms |
| Average HIT | Calculate the average |

To calculate an average:

**Average = (Time 1 + Time 2 + Time 3) / 3**

### What should we observe?

A cache HIT will generally be faster because the backend does not need to fetch the doctor list from MongoDB again.

Use your actual measurements to explain the difference. Do not enter estimated values.

---

## 13. EventEmitter and Background Reminders

MediSlot uses Node.js `EventEmitter` to handle appointment reminders in the background.

The idea is to avoid making the patient wait while the reminder process is running.

Here is how it works:

1. The patient books an appointment.
2. The backend saves the appointment in MongoDB.
3. The backend emits an `appointment-booked` event.
4. The API immediately sends a successful response to the frontend.
5. A separate listener receives the event and starts the reminder task.
6. The listener prints `[REMINDER] start`.
7. It waits for two seconds using `setTimeout`.
8. It then prints `[REMINDER] done`.

The reminder listener uses `try/catch` to handle errors without allowing a reminder failure to crash the main server.

The main files involved are:
- `appointmentEvents.js` – Creates and exports the shared EventEmitter.
- `reminderListener.js` – Listens for the appointment event and handles the reminder.

This is a simple example of asynchronous processing.

---

## 14. What Happens When the Application Has More Users?

Imagine that MediSlot grows and starts running on three backend servers instead of one.

All three servers may receive requests through a load balancer.

Some parts of our current implementation would need to change.

### 1. Caching

Currently, `node-cache` stores data inside the memory of one backend server.

If one server updates a doctor's availability, it clears only its own cache. The other servers may still have old data.

**Solution:** Use Redis, which allows multiple backend servers to share the same cache.

### 2. Background Reminders

Currently, EventEmitter works inside one Node.js process.

If that process stops or restarts, pending reminder events may be lost.

**Solution:** Use a message queue such as Redis with BullMQ or RabbitMQ. These tools help store and process background jobs more reliably.

### 3. Preventing Duplicate Appointments

Two backend servers could receive requests for the same doctor, date, and time slot at almost the same time.

Both might check the database before either saves the appointment. This can result in two bookings for the same slot.

**Solution:** Add a suitable MongoDB unique index so the database itself prevents duplicate active bookings. A partial unique index can exclude cancelled appointments.

These changes would make MediSlot more reliable when handling multiple users and backend servers.

---

## 15. Known Limitations

There are a few things that are not fully implemented in this examination version.

### Doctor Account Creation

The public registration API creates patient accounts only. This is done to prevent anyone from registering themselves as a doctor.

To test doctor-only features, a doctor account must be created or promoted directly in MongoDB.

### Doctor Panel

The Doctor Panel is currently a basic dashboard placeholder.

The appointment status update functionality is available through the API:

`PATCH /api/v1/appointments/:id/status`

It can be tested using Postman or Thunder Client.

---

**Note:** Bundle sizes, cache response times, and screenshots should be added only after actually running the application and collecting the results. This README explains the implementation and how to verify it, but it does not claim that untested features have been successfully verified.
