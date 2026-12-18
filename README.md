# Frigga Local Services Hub

A MERN-stack web application that helps users discover local service providers by filtering available listings by service category and city or locality.

## Features

- Browse local service listings.
- Filter listings by service category and location.
- View business details, including description, address, phone number, and rating when available.
- Clear filters to return to the full listing.
- Add, edit, and delete listings through the admin dashboard.
- REST API with input validation and error handling.
- MongoDB database integration.
- Seed script for sample business listings.

## Tech Stack

- **Frontend:** React, Vite, JavaScript, CSS
- **Backend:** Node.js, Express.js
- **Database:** MongoDB Atlas, Mongoose
- **Testing and quality checks:** Project test suite, ESLint, production build

## Project Structure

```text
frigga-local-services-hub/
├── client/       # React frontend
├── server/       # Express API and database models
├── .gitignore
├── CODE0_LOG.md  # Development assistance log
└── README.md
```

## Getting Started

### Prerequisites

- Node.js and npm
- A MongoDB database
- Git

### 1. Clone the repository

```bash
git clone https://github.com/girishpatil0043/frigga-local-services-hub.git
cd frigga-local-services-hub
```

### 2. Configure the backend

Install backend dependencies:

```bash
cd server
npm install
```

Create a `.env` file inside the `server/` directory and configure your own MongoDB connection string and required environment variables. Never commit this file or publish database credentials.

### 3. Start the backend

From the `server/` directory, run:

```bash
node server.js
```

The backend uses port `5000` in the current local setup.

### 4. Start the frontend

Open a second terminal:

```bash
cd client
npm install
npm run dev
```

Open the local URL printed by Vite, usually `http://localhost:5173`.

## API Overview

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Check API health |
| GET | `/api/businesses` | Retrieve listings and apply filters |
| GET | `/api/businesses/:id` | Retrieve a listing |
| POST | `/api/businesses` | Create a listing |
| PUT | `/api/businesses/:id` | Update a listing |
| DELETE | `/api/businesses/:id` | Delete a listing |

## Sample Data

The project includes a seed script for sample listings. These listings are intended for development and demonstration; they should not be assumed to represent verified real-world businesses.

Run the seed script only after configuring the database:

```bash
npm run seed
```

Run this command from the `server/` directory.

## Testing and Verification

The project has been checked during development using the available test suite, linting, production build, and API/filter checks. Run the scripts configured in `client/package.json` and `server/package.json` to verify the current project state.

## Limitations and Future Improvements

- Add authentication and authorization to protect administrative operations.
- Verify real business information and contact details before public use.
- Add automated tests for important frontend, API, and database workflows.
- Deploy the frontend and backend for public access.
- Improve production configuration, monitoring, and security.

## Development Assistance

See [`CODE0_LOG.md`](./CODE0_LOG.md) for the documented use of Code0 during development.

## Author

**Girish Patil**

GitHub: [girishpatil0043](https://github.com/girishpatil0043)