# Zenith Exam Nexus

Online examination system with:
- `frontend`: React + Vite
- `backend`: Node.js + Express + MongoDB

## Prerequisites

- Node.js 18+ recommended
- npm
- MongoDB Atlas or a local MongoDB instance

## Project Structure

```text
zenith-exam-nexus/
|- frontend/
|- backend/
|- README.md
```

## Backend Setup

1. Open a terminal in `backend/`.
2. Install dependencies:

```powershell
npm install
```

3. Configure environment variables in `backend/.env`:

```env
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_super_secret_and_long_random_string_here
PORT=5001
NODE_ENV=development
```

4. Optional: seed the default admin user:

```powershell
npm run seed:admin
```

5. Start the backend server:

```powershell
npm run server
```

The backend runs on `http://localhost:5001`.

## Frontend Setup

1. Open another terminal in `frontend/`.
2. Install dependencies:

```powershell
npm install
```

3. Start the frontend:

```powershell
npm run dev
```

The frontend runs on `http://localhost:5173`.

## How To Run The Project

Start both services in separate terminals:

1. Backend:

```powershell
cd backend
npm install
npm run server
```

2. Frontend:

```powershell
cd frontend
npm install
npm run dev
```

3. Open:

```text
http://localhost:5173
```

## Available Scripts

### Backend

```powershell
npm run server
```

Runs backend in development mode with `nodemon`.

```powershell
npm start
```

Runs backend with Node.js.

```powershell
npm run seed:admin
```

Seeds the admin user.

### Frontend

```powershell
npm run dev
```

Runs the Vite development server.

```powershell
npm run build
```

Builds the frontend for production.

```powershell
npm run preview
```

Previews the production build locally.

## Notes

- The frontend is configured to call the backend at `http://localhost:5001/api`.
- Make sure the backend is running before using login, signup, exams, or results.
- If you change the backend port, update the frontend API URL in `frontend/src/services/apiService.js`.
