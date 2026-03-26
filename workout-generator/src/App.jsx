import { useState, useEffect } from "react"

function App() {
  const [injuredLeg, setInjuredLeg] = useState("")
  const [monthsPostSurgery, setMonthsPostSurgery] = useState("")
  const [painLevel, setPainLevel] = useState("")
  const [step, setStep] = useState("login")
  const [plan, setPlan] = useState(null)
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [myPlans, setMyPlans] = useState(null)

async function handleGenerate() {
    if (injuredLeg === "" || monthsPostSurgery === "" || painLevel === "") {
      alert("Please fill in all field")
      return
    }

    setStep("loading")

    try {
      const response = await fetch("http://localhost:8000/generate-plan", {
      method: "POST",
      headers: { 
        "Content-Type": "application/json",
        "Authorization": localStorage.getItem("token")
      },
      body: JSON.stringify({
        injured_leg: injuredLeg,
        months_post_surgery: monthsPostSurgery,
        pain_level: painLevel
      })
    })

    const data = await response.json()
    setPlan(data.weeks)
    setStep("plan")
} catch (error) {
  alert("Something went wrong. Please try again.")
  setStep("form")
}
}

function handleReset() {
    setStep ("form")
    setInjuredLeg("")
    setMonthsPostSurgery("")
    setPainLevel("")
    setPlan(null)
  }

async function handleLogin() {
  if (email === "" || password === "") {
    alert("Please fill in all field")
    return
  }

  if (!email.includes("@")) {
    alert("Please enter a valid email")
    return
  }

  if(password.length < 6) {
    alert("Password must be at least 6 character")
    return
  }

    try {
      const response = await fetch("http://localhost:8000/login", {
        method: "POST",
        headers: { "Content-Type": "application/json"},
        body: JSON.stringify({
        email: email,
        password: password
      })
    })
  
    const data = await response.json()
    if (data.error) {
      alert(data.error)
      return
    }
    localStorage.setItem("token", data.access_token)
    setStep("form")
  } catch (error) {
    alert("Something went wrong. Please try again")
    setStep("login")
  }
}

async function handleRegister() {
  if (email === "" || password === "") {
    alert("Please fill in all fields")
    return
  }

  if (!email.includes("@")) {
    alert("Please enter a valid email")
    return
  }
  if (password.length < 6) {
    alert("Password must be at least 6 character")
    return
  }

  try {
    const response = await fetch("http://localhost:8000/register", {
      method: "POST",
      headers: { "Content-Type": "application/json"},
      body: JSON.stringify ({
        email: email,
        password: password
      })
    })

    const data = await response.json()
    if(data.error) {
      alert(data.error)
      return
    }
    alert("Account created! Please login.")
    setStep("login")
  } catch (error) {
    alert("Something went wrong. Please try again")
  }
}

async function handleDelete(id) {
  const response = await fetch(`http://localhost:8000/my-plans/${id}`, {
    method: "DELETE",
    headers: { "Authorization": localStorage.getItem("token")}
  })
  if (response.ok){
    setMyPlans(myPlans.filter((plan) => plan.id !== id))
  }
}

useEffect (() =>{
  if (step === "myplans") {
    fetch("http://localhost:8000/my-plans", {
      headers: { "Authorization": localStorage.getItem("token")}
    })
    .then(res => res.json())
    .then(data => setMyPlans(data))
  }
}, [step])

function handleLogout() {
  localStorage.removeItem("token")
  setStep("login")
}

return (
    <div className="container">
      <h1 className="title">ACL Recovery Tracker</h1>
      <div className="divider"></div>

      {/* login */}
      {step === "login" &&(
        <div>
          <p className="login-title">Login</p>
          <input className="form-input"
          type="email"
          placeholder="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          />
          <input className="form-input"
          type="password"
          placeholder="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          />
          <button className="generate-btn" onClick={handleLogin}>Login</button>
          <button className="generate-btn" onClick={() => setStep("register")}>Register</button>
        </div>
      )}

      {step === "register" && (
        <div>
          <p className="login-title">Register</p>
          <input className="form-input"
          type="email"
          placeholder="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          />
          <input className="form-input" 
          type="password"
          placeholder="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          />
          <button className="generate-btn" onClick={handleRegister}>Register</button>
          <button className="link-btn"onClick={() => setStep("login")}>Already have an account? Login</button>
        </div>
      )}

      <div className="nav-bar">
      {step !== "login" && step !== "register" && (
        <>
        <button className="link-btn" onClick={() => setStep("form")}>Home</button>
        <button className="link-btn" onClick={handleLogout}>Logout</button>
        </>
      )}
      </div>
      {/* form */}
      {step === "form" && (
        <div className="fade-in">
          <p className="label">Which leg is Injured?</p>
          <div className="btn-row">
          <button className={injuredLeg === "Right" ? "injury-btn active" : "injury-btn"} onClick={() => setInjuredLeg("Right")}>Right</button>
          <button className={injuredLeg === "Left" ? "injury-btn active" : "injury-btn"} onClick={() => setInjuredLeg("Left")}>Left</button>          
          </div>

          <p className="label">How many months post surgery?</p>
          <input className="form-input"
          type="number"
          placeholder="e.g. 11"
          value={monthsPostSurgery}
          onChange={(e) => setMonthsPostSurgery(e.target.value)}
          />

          <p className="label">What your pain level?</p>
          <select value={painLevel} onChange={(e) => setPainLevel(e.target.value)} className="form-input">
            <option value="">Select pain level</option>
            <option value="0">0 — No pain</option>
            <option value="1">1 — Very mild</option>
            <option value="2">2 — Mild</option>
            <option value="3">3 — Noticeable</option>
            <option value="4">4 — Moderate</option>
            <option value="5">5 — Uncomfortable</option>
            <option value="6">6 — Significant</option>
            <option value="7">7 — Severe</option>
            <option value="8">8 — Very severe</option>
            <option value="9">9 — Nearly unbearable</option>
            <option value="10">10 — Unbearable</option>
          </select>

        <button className="generate-btn" onClick={handleGenerate}>Generate My Plan</button>
        <button className="generate-btn" onClick={() => setStep("myplans")}>My Plan</button>
        </div>
      )}

      {step === "myplans" && (
        <div>
          {myPlans && myPlans.map((savedPlan) =>(
            <div key={savedPlan.id}>

            {savedPlan.plan_data.weeks.map((week) => (
              <div key={week.day} className="day-card">
                <p className="day-number">Day {week.day}</p>
                <p className="day-title">{week.name}</p>
                <p className="day-type">{week.exercises.length} exercises</p>
                {week.exercises.map((exercise) => (
              <div key={exercise.name} className="exercise-card">
               <p className="exercise-name">{exercise.name}</p>  
               <p className="exercise-detail">Sets: {exercise.sets}</p>
               <p className="exercise-detail">Reps: {exercise.reps}</p>
               <p className="exercise-detail">Notes: {exercise.notes}</p> 
              </div>
            ))}
              </div> 
            ))}
              <button className="" onClick={() => handleDelete(savedPlan.id)}>Delete</button>

            </div>
          ))}
        </div>
        
      )}

      {/* loading goes here */}
      {step ==="loading" && (
        <p>Generating your plan...</p>
      )}
      {/* plan goes here */}
      {step === "plan" && (
        <div>
          {plan.map((week) => (
            <div key={week.day} className="day-card">
            <p className="day-number">Day {week.day}</p>
            <p className="day-title">{week.name}</p>
            <p className="day-type">{week.exercises.length} exercises</p>
          {week.exercises.map((exercise) => (
            <div key={exercise.name} className="exercise-card">
              <p className="exercise-name">{exercise.name}</p>
              <p className="exercise-detail">Sets: {exercise.sets}</p>
              <p className="exercise-detail">Reps: {exercise.reps}</p>
              <p className="exercise-detail">Notes: {exercise.notes}</p>
            </div>
          ))}  
          </div>
          ))}

          <button className="generate-btn" onClick={handleReset}>Start Over</button>
        </div>
      )}
    </div>
  )
}

export default App