# OAuth Authentication System (MERN Stack)

A full-stack authentication system built using the **MERN stack** (Express.js, React.js, and Node.js) with OAuth authentication support.

## 🚀 Features

* User authentication using OAuth
* Secure login and authorization flow
* MERN stack architecture
* Backend API with Express.js
* React-based frontend interface
* MongoDB database integration
* Environment variable configuration
  

## 🛠️ Tech Stack

### Frontend

* React.js
* HTML5
* Tailwind CSS
* JavaScript
* Axios

### Backend

* Node.js
* Express.js
* MongoDB
* Mongoose
* OAuth authentication

### Tools

* Git
* npm
* dotenv

## 📁 Project Structure

```
oAuth/
│
├── frontend/          # React frontend application
│
├── node_modules/      # Project dependencies
│
├── .env               # Environment variables (not included in Git)
├── .gitignore
├── package.json
├── package-lock.json
├── server.js          # Backend server entry point
└── README.md
```

## ⚙️ Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/sanjeev271/oAuth.git
```

### 2. Navigate into the project

```bash
cd oAuth
```

### 3. Install backend dependencies

```bash
npm install
```

### 4. Install frontend dependencies

```bash
cd frontend
npm install
```

## 🔐 Environment Variables

Create a `.env` file in the root directory:

```env
PORT=5000

OAUTH_CLIENT_ID=your_client_id
OAUTH_CLIENT_SECRET=your_client_secret
JWT_SECRET=your jwt secrect

Replace the values with your own credentials.

## ▶️ Running the Application

### Start Backend Server

From the root directory:

```bash
npm start
```

or:

```bash
node server.js
```

### Start Frontend

Open another terminal:

```bash
cd frontend
npm start
```

The application will run on:

```
Frontend: http://localhost:3000
Backend:  http://localhost:5000
```

## 🔒 Security Notes

* `.env` files are excluded from Git using `.gitignore`.
* OAuth credentials and secrets should never be committed.
* Keep your API keys and database credentials private.

## 🤝 Contributing

1. Fork the repository.
2. Create a new branch.

```bash
git checkout -b feature-name
```

3. Commit your changes.

```bash
git commit -m "Add new feature"
```

4. Push your branch.

```bash
git push origin feature-name
```

5. Create a Pull Request.

## 📄 License

This project is licensed under the MIT License.

## 👨‍💻 Author

Sanjeev
