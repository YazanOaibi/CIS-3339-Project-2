
# Data Platform Project – CIS 3339

## Project Overview

The Data Platform is a full-stack web application designed to help community organizations manage clients, services, events, and event registrations.

## Technologies Used

- Vue 3
- Vite
- Node.js
- Express.js
- MongoDB Atlas
- Mongoose
- Axios
- Pinia
- JWT Authentication
- bcrypt

## System Architecture

The Vue frontend communicates with the Express backend through REST API endpoints. The backend processes requests, verifies authentication and permissions, and interacts with MongoDB Atlas.

## Requirements

- Node.js and npm
- MongoDB Atlas access
- Git
- A modern web browser

## 1. Clone the Repository

```bash
git clone https://github.com/YazanOaibi/CIS-3339-Project-2.git
cd CIS-3339-Project-2
```

## 2. Backend Configuration

Navigate to the backend directory:

```bash
cd backend
npm install
```

Create a `.env` file inside the backend directory with the following configuration:

```env
MONGO_URL=YOUR_MONGODB_CONNECTION_STRING
PORT=3000
ORG_ID=YOUR_ORGANIZATION_ID
JWT_SECRET=YOUR_JWT_SECRET
CORS_ORIGIN=http://localhost:5173
SEED_VIEWER_USERNAME=user
SEED_VIEWER_PASSWORD=user
SEED_EDITOR_USERNAME=admin
SEED_EDITOR_PASSWORD=admin
```

The working environment configuration is submitted separately through Canvas for grading.

Ensure that the machine running the backend has network access to the MongoDB Atlas cluster.

## 3. Initialize the Database

```bash
npm run db:init
```

The initialization script creates:

- The configured organization
- Editor and viewer accounts
- Sample clients
- Sample services
- Sample events
- Sample event registration
- Database indexes

The script can be executed repeatedly without creating duplicate seed records.

## 4. Start the Backend

```bash
npm start
```

The backend runs at:

http://localhost:3000

Check the database connection using:

http://localhost:3000/health

Expected response:

```json
{
  "status": "ok",
  "db": "connected"
}
```

## 5. Frontend Configuration

Open a separate terminal from the project directory:

```bash
cd frontend
npm install
```

Create a `.env` file inside the frontend directory:

```env
VITE_ROOT_API=http://localhost:3000
```

Start the frontend:

```bash
npm run dev
```

Open:

http://localhost:5173

## 6. Login Accounts

| Username | Password | Role |
|----------|----------|--------|
| admin | admin | Editor |
| user | user | Viewer |

The editor can create, view, update, delete, register, and deregister records, subject to validation and business rules.

The viewer can view and search records but cannot modify them.

These accounts are intended for course demonstration and grading only.

## 7. Production Build and Deployment

From the frontend directory, run:

```bash
npm run build
```

The production files are generated in the `frontend/dist` directory.

To preview the production build locally:

```bash
npm run serve -- --port 5173
```

For deployment to a production web host:

1. Configure VITE_ROOT_API with the deployed backend URL before building.
2. Build and deploy the frontend dist directory.
3. Configure the static host to redirect frontend application routes to index.html.
4. Configure CORS_ORIGIN with the deployed frontend origin.
5. Configure the backend environment variables securely.
6. Allow the backend host to connect to MongoDB Atlas.
7. Verify the backend health endpoint.

## 8. Security Features

- JWT authentication
- Password hashing with bcrypt
- Editor and viewer authorization
- Organization-scoped database queries
- Protected API endpoints
- Restricted CORS configuration
- Centralized JSON error handling
- Input validation
- Duplicate registration prevention

## 9. Integration Testing

The following tests were performed:

| Test | Result |
|------|--------|
| MongoDB connection | Passed |
| Backend health endpoint | Passed |
| Editor login | Passed |
| Viewer login | Passed |
| Invalid login rejection | Passed |
| Unauthenticated access rejected with 401 | Passed |
| Viewer service creation rejected with 403 | Passed |
| Missing client returns 404 | Passed |
| Invalid client creation returns 400 | Passed |
| Editor service creation | Passed |
| Event registration | Passed |
| Duplicate registration prevention | Passed |
| Event deregistration | Passed |
| Repeated deregistration | Passed |
| Database initialization | Passed |
| Repeated initialization without duplicate seed records | Passed |
| Production frontend build | Passed |
| Production frontend login | Passed |
| Session persistence after page refresh | Passed |

## 10. Project Team

- Yazan Alotaibi
- Noor Elabhar
- Ben Fantue
- Sankalp S Sonti
- Jose J Vasquez

## 11. Original Project Acknowledgments

This project builds upon previous development by:

- Jeremy Griffith and Edwin Charly, Spring 2023
- Elliot Farmer Garcia, Agatha Molski, and Chris Blanco, Fall 2022

## University of Houston

CIS 3339 – Data Platform Project
Fall 2026
