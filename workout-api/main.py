from fastapi import FastAPI, Header
from pydantic import BaseModel
from groq import Groq
import json
import os
from dotenv import load_dotenv
from fastapi.middleware.cors import CORSMiddleware
from database import SessionLocal, engine
import models
models.Base.metadata.create_all(bind=engine)
from auth import hash_password, verify_password, create_access_token, get_email_from_token

load_dotenv()

app = FastAPI()

#Allow React fronted to talk to this API
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)

client = Groq(api_key=os.getenv("GROQ_API_KEY"))

class PlanRequest(BaseModel):
    injured_leg: str
    months_post_surgery: int
    pain_level: int
    
class RegisterRequest(BaseModel):
    email: str
    password: str
    
class LoginRequest(BaseModel):
    email: str
    password: str

@app.get("/")
def home():
    return {"message": "Welcome to the ACL Tracking Plan Generator API!"}
    
@app.post("/generate-plan")
def generate_plan(request: PlanRequest, authorization: str = Header(None)):
    # Get user from token
    email = get_email_from_token(authorization)
    db = SessionLocal()
    user = db.query(models.User).filter(models.User.email == email).first()
    user_id = user.id if user else None

    # Build the prompt
    prompt = f"""
        You are an ACL recovery specialist. Create a 1-week rehabilitation plan for this patient:
        - Injured leg: {request.injured_leg}
        - Months post surgery: {request.months_post_surgery}
        - Pain level (0-10): {request.pain_level}

        Return ONLY valid JSON in this exact format:
        {{
            "weeks": [
                {{
                    "day": 1,
                    "name": "Day Name",
                    "type": "workout",
                    "exercises": [
                        {{ "name": "Exercise Name", "sets": 3, "reps": "10-12", "notes": "Keep knee at 90 degrees" }}
                    ]
                }},
                {{
                    "day": 2,
                    "name": "Rest & Ice",
                    "type": "rest",
                    "exercises": []
                }}
            ]
        }}
        Always return exactly 7 days. Each workout day MUST have EXACTLY 5 exercises, no exceptions. Never return fewer than 5 exercises on a workout day. Rest days have 0 exercises. Adjust intensity based on pain level — higher pain means lighter exercises. If months post surgery is 10 or more, include advanced exercises like plyometrics, agility drills, and heavy strength work. Focus on the {request.injured_leg} leg recovery.
    """

    # Send to Groq AI
    response = client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=[{"role": "user", "content": prompt}],
        response_format={"type": "json_object"}
    )

    plan = json.loads(response.choices[0].message.content)

    # Save to database
    db_plan = models.Plan(
        injured_leg=request.injured_leg,
        months_post_surgery=request.months_post_surgery,
        pain_level=request.pain_level,
        plan_data=plan,
        user_id=user_id,
    )
    db.add(db_plan)
    db.commit()
    db.close()
    return plan


@app.get("/my-plans")
def my_plan (authorization: str = Header(None)):
    db = SessionLocal()
    email = get_email_from_token(authorization)
    user = db.query(models.User).filter(models.User.email == email).first()
    if not user:
        db.close()
        return {"error": "Not authorized"}
    plans = db.query(models.Plan).filter(models.Plan.user_id == user.id).all()
    db.close()
    return plans

@app.delete("/my-plans/{id}")
def delete_plan(id: int, authorization: str = Header(None)):
    db = SessionLocal()
    email = get_email_from_token(authorization)
    user = db.query(models.User).filter(models.User.email == email).first()
    if not user:
        db.close()
        return {"error": "Not authorized"}
    plan = db.query(models.Plan).filter(models.Plan.id == id, models.Plan.user_id == user.id).first()
    if not plan:
        db.close()
        return {"error": "Plan not found"}
    db.delete(plan)
    db.commit()
    return {"message": "Plan deleted"}
    

@app.post("/register")
def register(request: RegisterRequest):
    db = SessionLocal()
    
    # Check if email already exists
    existing_user = db.query(models.User).filter(models.User.email == request.email).first()
    if existing_user:
        db.close()
        return {"error": "Email already registered"}
    
    # Hash the password and save new user
    new_user = models.User(
        email=request.email,
        hashed_password=hash_password(request.password)
    )
    db.add(new_user)
    db.commit()
    db.close()
    return {"message": "User created successfully"}

@app.post("/login")
def login(request: LoginRequest):
    db = SessionLocal()
    
    #find user by email
    user = db.query(models.User).filter(models.User.email == request.email).first()
    if not user:
        db.close()
        return {"error": "Email not found"}
    
    #check password
    if not verify_password(request.password, user.hashed_password):
        db.close()
        return {"error": "Incorrect password"}
    
    #create token and return it
    token = create_access_token({"sub": user.email})
    db.close()
    return {"access_token": token}