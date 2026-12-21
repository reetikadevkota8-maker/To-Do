# To-Do Server

A Node.js server foundation for a to-do application. The project uses Express for the HTTP server, Mongoose for MongoDB data modeling, CORS middleware, and environment variables loaded with dotenv.

## Features

- MongoDB connection setup
- Mongoose task data model
- Development server with automatic restart
- CORS support
- Environment-based configuration

## Technology Stack

- Node.js
- Express
- MongoDB
- Mongoose
- dotenv
- cors
- Nodemon

## Prerequisites

- Node.js 18 or newer
- npm
- MongoDB, available locally or through a MongoDB connection string

## Installation

1. Clone the repository and enter the server directory:

```bash
git clone <repository-url>
cd <repository-directory>/Server
```

2. Install dependencies:

```bash
npm install
```

3. Create a `.env` file in the project root:

```env
PORT=5009
MONGO_URI=mongodb://localhost:27017/taskdb
UI_URI=http://localhost:5173
JWT_SECRET=replace-with-a-long-random-secret
```

Replace `MONGO_URI` with a valid MongoDB connection string for your environment.
Set `JWT_SECRET` to a long, random value and keep it private. `CLIENT_ORIGIN` should
match the origin serving the frontend.

## Running the Server

Start the server normally:

```bash
npm start
```

Start the server with Nodemon for development:

```bash
npm run dev
```

The configured default port is `5009`. The API enables CORS for the configured
frontend origin and provides `/api/auth/signup` and `/api/auth/login` endpoints.

## Task Model

The task schema is defined in `model/task.js`.

| Field | Type | Requirements |
| --- | --- | --- |
| `title` | String | Required, trimmed, maximum 100 characters |
| `description` | String | Optional |
| `isCompleted` | Boolean | Defaults to `false` |
| `dueDate` | Date | Optional |

Mongoose timestamps add `createdAt` and `updatedAt` fields automatically.

## Project Structure

```text
Server/
|-- config/
|   `-- taskdb.js       # MongoDB connection helper
|-- model/
|   `-- task.js         # Mongoose task schema
|-- .env                # Local environment variables
|-- .gitignore
|-- index.js            # Application entrypoint
|-- package.json
`-- package-lock.json
```

## Environment Variables

| Variable | Description | Example |
| --- | --- | --- |
| `PORT` | Port used by the HTTP server | `5009` |
| `MONGO_URI` | MongoDB connection string | `mongodb://localhost:27017/taskdb` |
| `UI_URI` | Allowed frontend origin for CORS | `http://localhost:5173` |
| `JWT_SECRET` | Secret used to sign login tokens | Set a long, random value |

Do not commit real credentials or `.env` files to source control.