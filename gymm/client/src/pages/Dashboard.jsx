import React, { useEffect, useState } from 'react';
import api from '../api.js';
import { useAuth } from '../authContext.jsx';

function DailyPlanEditor({ canManageMembersList }) {
  const [members, setMembers] = useState([]);
  const [selectedMemberId, setSelectedMemberId] = useState('');
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [exercises, setExercises] = useState([
    { name: '', sets: '', reps: '', notes: '' },
  ]);
  const [message, setMessage] = useState('');

  const loadMembers = async () => {
    const res = await api.get('/members');
    setMembers(res.data);
  };

  useEffect(() => {
    loadMembers();
  }, []);

  const updateExercise = (index, field, value) => {
    setExercises((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], [field]: value };
      return next;
    });
  };

  const addExerciseRow = () => {
    setExercises((prev) => [...prev, { name: '', sets: '', reps: '', notes: '' }]);
  };

  const handleSavePlan = async (e) => {
    e.preventDefault();
    setMessage('');
    try {
      const payloadExercises = exercises
        .filter((ex) => ex.name.trim() !== '')
        .map((ex) => ({
          name: ex.name.trim(),
          sets: ex.sets ? Number(ex.sets) : undefined,
          reps: ex.reps ? Number(ex.reps) : undefined,
          notes: ex.notes || undefined,
        }));

      await api.post('/daily-plans', {
        memberId: selectedMemberId,
        date,
        exercises: payloadExercises,
      });
      setMessage('Daily plan saved');
    } catch (err) {
      setMessage(err.response?.data?.message || 'Failed to save plan');
    }
  };

  return (
    <div className="dashboard-section">
      <h2>Daily Plans</h2>
      <form onSubmit={handleSavePlan} className="form">
        <label>
          Member
          <select
            value={selectedMemberId}
            onChange={(e) => setSelectedMemberId(e.target.value)}
            required
          >
            <option value="">Select member</option>
            {members.map((m) => (
              <option key={m._id} value={m._id}>
                {m.name} ({m.email})
              </option>
            ))}
          </select>
        </label>
        <label>
          Date
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
          />
        </label>

        <h3>Exercises</h3>
        {exercises.map((ex, idx) => (
          <div key={idx} className="form-inline">
            <input
              placeholder="Name"
              value={ex.name}
              onChange={(e) => updateExercise(idx, 'name', e.target.value)}
              required={idx === 0}
            />
            <input
              type="number"
              min="1"
              placeholder="Sets"
              value={ex.sets}
              onChange={(e) => updateExercise(idx, 'sets', e.target.value)}
            />
            <input
              type="number"
              min="1"
              placeholder="Reps"
              value={ex.reps}
              onChange={(e) => updateExercise(idx, 'reps', e.target.value)}
            />
            <input
              placeholder="Notes"
              value={ex.notes}
              onChange={(e) => updateExercise(idx, 'notes', e.target.value)}
            />
          </div>
        ))}
        <button type="button" onClick={addExerciseRow}>
          Add Exercise
        </button>
        {message && <div className="info">{message}</div>}
        <button type="submit" disabled={!selectedMemberId}>
          Save Plan
        </button>
      </form>
    </div>
  );
}

function AdminView() {
  const [plans, setPlans] = useState([]);
  const [members, setMembers] = useState([]);
  const [planName, setPlanName] = useState('');
  const [planDurationDays, setPlanDurationDays] = useState(30);
  const [planPrice, setPlanPrice] = useState(1000);

  const [memberName, setMemberName] = useState('');
  const [memberEmail, setMemberEmail] = useState('');
  const [memberPassword, setMemberPassword] = useState('member123');
  const [memberPlanId, setMemberPlanId] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [memberMessage, setMemberMessage] = useState('');

  const loadPlans = async () => {
    const res = await api.get('/plans');
    setPlans(res.data);
  };

  const loadMembers = async () => {
    const res = await api.get('/members');
    setMembers(res.data);
  };

  useEffect(() => {
    loadPlans();
    loadMembers();
  }, []);

  const handleCreatePlan = async (e) => {
    e.preventDefault();
    await api.post('/plans', { name: planName, durationDays: planDurationDays, price: planPrice });
    setPlanName('');
    setPlanDurationDays(30);
    setPlanPrice(1000);
    loadPlans();
  };

  const handleCreateMember = async (e) => {
    e.preventDefault();
    setMemberMessage('');
    try {
      await api.post('/members', {
        name: memberName,
        email: memberEmail,
        password: memberPassword,
        planId: memberPlanId || undefined,
        startDate: startDate || undefined,
        endDate: endDate || undefined,
      });
      setMemberMessage('Member created successfully');
      setMemberName('');
      setMemberEmail('');
      setMemberPassword('member123');
      setMemberPlanId('');
      setStartDate('');
      setEndDate('');
      loadMembers();
    } catch (err) {
      setMemberMessage(err.response?.data?.message || 'Failed to create member');
    }
  };

  return (
    <>
      <div className="dashboard-section">
        <h2>Plans</h2>
        <form onSubmit={handleCreatePlan} className="form-inline">
          <input
            placeholder="Plan name"
            value={planName}
            onChange={(e) => setPlanName(e.target.value)}
            required
          />
          <input
            type="number"
            min="1"
            value={planDurationDays}
            onChange={(e) => setPlanDurationDays(Number(e.target.value))}
            required
          />
          <input
            type="number"
            min="0"
            value={planPrice}
            onChange={(e) => setPlanPrice(Number(e.target.value))}
            required
          />
          <button type="submit">Add Plan</button>
        </form>
        <ul className="list">
          {plans.map((p) => (
            <li key={p._id}>
              {p.name} - {p.durationDays} days - ₹{p.price}
            </li>
          ))}
        </ul>
      </div>

      <div className="dashboard-section">
        <h2>Create Member + Membership</h2>
        <form onSubmit={handleCreateMember} className="form">
          <label>
            Name
            <input value={memberName} onChange={(e) => setMemberName(e.target.value)} required />
          </label>
          <label>
            Email
            <input
              type="email"
              value={memberEmail}
              onChange={(e) => setMemberEmail(e.target.value)}
              required
            />
          </label>
          <label>
            Password
            <input
              type="password"
              value={memberPassword}
              onChange={(e) => setMemberPassword(e.target.value)}
              required
            />
          </label>
          <label>
            Plan
            <select value={memberPlanId} onChange={(e) => setMemberPlanId(e.target.value)}>
              <option value="">No plan</option>
              {plans.map((p) => (
                <option key={p._id} value={p._id}>
                  {p.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Start Date
            <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
          </label>
          <label>
            End Date
            <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
          </label>
          {memberMessage && <div className="info">{memberMessage}</div>}
          <button type="submit">Create Member</button>
        </form>

        <h3 style={{ marginTop: '1rem' }}>Members</h3>
        <ul className="list">
          {members.map((m) => (
            <li key={m._id}>
              {m.name} ({m.email})
            </li>
          ))}
        </ul>
      </div>

      <DailyPlanEditor />
    </>
  );
}

function ReceptionistView() {
  const [members, setMembers] = useState([]);
  const [memberId, setMemberId] = useState('');
  const [message, setMessage] = useState('');

  const loadMembers = async () => {
    const res = await api.get('/members');
    setMembers(res.data);
  };

  useEffect(() => {
    loadMembers();
  }, []);

  const handleCheckIn = async () => {
    try {
      await api.post('/checkins', { memberId });
      setMessage('Check-in recorded');
    } catch (err) {
      setMessage(err.response?.data?.message || 'Failed to check in');
    }
  };

  return (
    <div className="dashboard-section">
      <h2>Check-in Members</h2>
      <select value={memberId} onChange={(e) => setMemberId(e.target.value)}>
        <option value="">Select member</option>
        {members.map((m) => (
          <option key={m._id} value={m._id}>
            {m.name} ({m.email})
          </option>
        ))}
      </select>
      <button onClick={handleCheckIn} disabled={!memberId}>
        Check-in
      </button>
      {message && <div className="info">{message}</div>}
    </div>
  );
}

function MemberView() {
  const { user } = useAuth();
  const [checkins, setCheckins] = useState([]);
  const [memberships, setMemberships] = useState([]);
  const [todayPlan, setTodayPlan] = useState(null);

  const loadCheckins = async () => {
    const res = await api.get(`/checkins/member/${user.id}`);
    setCheckins(res.data);
  };

  const loadMemberships = async () => {
    const res = await api.get(`/members/${user.id}/memberships`);
    setMemberships(res.data);
  };

  const loadTodayPlan = async () => {
    const today = new Date().toISOString().slice(0, 10);
    const res = await api.get(`/daily-plans/member/${user.id}`, {
      params: { date: today },
    });
    setTodayPlan(res.data[0] || null);
  };

  useEffect(() => {
    loadCheckins();
    loadMemberships();
    loadTodayPlan();
  }, []);

  const currentMembership = memberships[0];

  return (
    <>
      <div className="dashboard-section">
        <h2>Your Membership</h2>
        {currentMembership ? (
          <div>
            <div>Plan: {currentMembership.plan?.name}</div>
            <div>
              From {new Date(currentMembership.startDate).toLocaleDateString()} to{' '}
              {new Date(currentMembership.endDate).toLocaleDateString()}
            </div>
            <div>Status: {currentMembership.status}</div>
          </div>
        ) : (
          <div className="info">No membership assigned yet.</div>
        )}
      </div>

      <div className="dashboard-section">
        <h2>Today&apos;s Plan</h2>
        {todayPlan ? (
          <ul className="list">
            {todayPlan.exercises.map((ex, idx) => (
              <li key={idx}>
                {ex.name}
                {ex.sets ? ` - ${ex.sets} sets` : ''}
                {ex.reps ? ` x ${ex.reps} reps` : ''}
                {ex.notes ? ` (${ex.notes})` : ''}
              </li>
            ))}
          </ul>
        ) : (
          <div className="info">No plan set for today.</div>
        )}
      </div>

      <div className="dashboard-section">
        <h2>Your Check-ins</h2>
        <ul className="list">
          {checkins.map((c) => (
            <li key={c._id}>{new Date(c.timestamp).toLocaleString()}</li>
          ))}
        </ul>
      </div>
    </>
  );
}

function TrainerView() {
  return (
    <>
      <DailyPlanEditor />
    </>
  );
}

export default function Dashboard() {
  const { user } = useAuth();

  return (
    <div className="page-container">
      <div className="card">
        <h1>Dashboard</h1>
        <p>Logged in as {user.name} ({user.role})</p>
        {user.role === 'admin' && <AdminView />}
        {user.role === 'receptionist' && <ReceptionistView />}
        {user.role === 'member' && <MemberView />}
        {user.role === 'trainer' && <TrainerView />}
      </div>
    </div>
  );
}
