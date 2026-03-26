# ACL Recovery Tracker

A full-stack web application that generates personalized AI-powered ACL rehabilitation plans based on a patient's recovery progress.

## Features

- **User Authentication** — Register, login, and logout with JWT-based security
- **AI-Generated Plans** — Personalized 7-day recovery plans generated using Groq AI (LLaMA 3.3)
- **Plan History** — Save and view all previously generated plans
- **Delete Plans** — Remove saved plans from your history
- **Responsive UI** — Clean, modern interface built with React

## Tech Stack

**Frontend**

- React
- Vite
- CSS

**Backend**

- Python
- FastAPI
- SQLAlchemy
- PostgreSQL
- JWT Authentication

**AI**

- Groq API (LLaMA 3.3 70B)

## Running Locally

### Backend

```bash
cd workout-api
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload
```

### Frontend

```bash
cd workout-generator
npm install
npm run dev
```

### Environment Variables

Create a `.env` file inside `workout-api/` with:

```
GROQ_API_KEY=your_groq_api_key
SECRET_KEY=your_secret_key
```

## Author

Mintesinot — Computer Science & Software Development, Dakota State University
