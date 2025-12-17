import { useReducer, useLayoutEffect, useRef, useState, useEffect } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import "./App.css";

/* ============================
   Reducer: Study Planner
   ============================ */

const initialState = { sessions: [] };

function reducer(state, action) {
  switch (action.type) {
    case "ADD_SESSION":
      return {
        sessions: [
          ...state.sessions,
          { 
            id: Date.now(), 
            subject: action.subject, 
            topic: action.topic, 
            hours: action.hours, 
            priority: action.priority, 
            date: new Date().toLocaleDateString() 
          }
        ]
      };
    case "REMOVE_SESSION":
      return { sessions: state.sessions.filter(e => e.id !== action.id) };
    case "UPDATE_SESSION":
      return {
        sessions: state.sessions.map(e =>
          e.id === action.id ? { ...e, subject: action.subject, topic: action.topic, hours: action.hours, priority: action.priority } : e
        )
      };
    case "SET_SESSIONS":
      return { sessions: action.payload };
    default:
      return state;
  }
}

/* ============================
   Session Card Component
   ============================ */

function SessionCard({ session, dispatch }) {
  const ref = useRef(null);
  const [height, setHeight] = useState(80);
  const [subject, setSubject] = useState(session.subject);
  const [topic, setTopic] = useState(session.topic);
  const [hours, setHours] = useState(session.hours);
  const [priority, setPriority] = useState(session.priority);

  useLayoutEffect(() => {
    if (ref.current) setHeight(ref.current.scrollHeight);
  }, [subject, topic, hours, priority]);

  return (
    <div ref={ref} className="session-card" style={{ height }}>
      <div className="session-content">
        <input type="text" value={subject} placeholder="Subject" onChange={e => setSubject(e.target.value)} onBlur={() => dispatch({ type:"UPDATE_SESSION", id: session.id, subject, topic, hours, priority })} />
        <input type="text" value={topic} placeholder="Topic" onChange={e => setTopic(e.target.value)} onBlur={() => dispatch({ type:"UPDATE_SESSION", id: session.id, subject, topic, hours, priority })} />
        <input type="number" value={hours} placeholder="Hours" min="0" onChange={e => setHours(e.target.value)} onBlur={() => dispatch({ type:"UPDATE_SESSION", id: session.id, subject, topic, hours, priority })} />
        <select value={priority} onChange={e => setPriority(e.target.value)} onBlur={() => dispatch({ type:"UPDATE_SESSION", id: session.id, subject, topic, hours, priority })}>
          <option value="High">High 🔴</option>
          <option value="Medium">Medium 🟡</option>
          <option value="Low">Low 🟢</option>
        </select>
      </div>
      <button onClick={() => dispatch({ type:"REMOVE_SESSION", id: session.id })}>Delete</button>
    </div>
  );
}

/* ============================
   App Component
   ============================ */

export default function App() {
  const [state, dispatch] = useReducer(reducer, initialState);
  const [subject, setSubject] = useState("");
  const [topic, setTopic] = useState("");
  const [hours, setHours] = useState("");
  const [priority, setPriority] = useState("Medium");

  // Load saved sessions
  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem("studySessions") || "[]");
    if (saved.length > 0) dispatch({ type:"SET_SESSIONS", payload: saved });
  }, []);

  // Save sessions
  useEffect(() => {
    localStorage.setItem("studySessions", JSON.stringify(state.sessions));
  }, [state.sessions]);

  // Weekly chart
  const last7days = Array.from({length:7}).map((_, i)=>{
    const d = new Date(); d.setDate(d.getDate()-i);
    const dayName = d.toLocaleDateString("en-US",{ weekday:"short" });
    const dayNumber = d.getDate();
    const dateStr = d.toLocaleDateString();
    const totalHours = state.sessions.filter(e=>e.date===dateStr).reduce((sum,e)=>sum+Number(e.hours||0),0);
    return { day:`${dayName} ${dayNumber}`, hours: totalHours };
  }).reverse();

  // Summary
  const totalSessions = state.sessions.length;
  const totalHours = state.sessions.reduce((sum,e)=>sum+Number(e.hours||0),0);
  const highPriority = state.sessions.filter(e=>e.priority==="High").length;

  return (
    <div className="app">
      <h1>Smart Study Planner & Tracker</h1>
      <p className="subtitle">Track your study sessions & priorities</p>

      {/* Add Session */}
      <div className="input-group">
        <input type="text" placeholder="Subject" value={subject} onChange={e=>setSubject(e.target.value)}/>
        <input type="text" placeholder="Topic" value={topic} onChange={e=>setTopic(e.target.value)}/>
        <input type="number" placeholder="Hours" value={hours} min="0" onChange={e=>setHours(e.target.value)}/>
        <select value={priority} onChange={e=>setPriority(e.target.value)}>
          <option value="High">High 🔴</option>
          <option value="Medium">Medium 🟡</option>
          <option value="Low">Low 🟢</option>
        </select>
        <button onClick={()=>{
          if(subject.trim() && topic.trim() && hours.trim()){
            dispatch({type:"ADD_SESSION", subject, topic, hours, priority});
            setSubject(""); setTopic(""); setHours(""); setPriority("Medium");
          }
        }}>Add</button>
      </div>

      {/* Sessions */}
      {state.sessions.map(s=><SessionCard key={s.id} session={s} dispatch={dispatch}/>)}

      {/* Summary Cards */}
      <div className="summary-container">
        <div className="summary-card"><h3>{totalSessions}</h3><p>Total Sessions</p></div>
        <div className="summary-card"><h3>{totalHours}</h3><p>Total Hours</p></div>
        <div className="summary-card"><h3>{highPriority}</h3><p>High Priority</p></div>
      </div>

      {/* Weekly Hours Chart */}
      <div className="chart-container">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={last7days}>
            <XAxis dataKey="day"/>
            <YAxis allowDecimals={false}/>
            <Tooltip/>
            <Bar dataKey="hours" fill="#4f46e5" radius={[6,6,0,0]}/>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
