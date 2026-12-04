import React, { useState } from 'react';
import SignUpPage from './SignUpPage';
import SignInPage from './PhysicsLogin';

export default function App() {
  const [page, setPage] = useState('signup'); // 'signup' | 'signin' | 'dashboard'
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('disaster_app_user'));
    } catch {
      return null;
    }
  });

  if (page === 'signup') {
    return (
      <SignUpPage
        onSignUpSuccess={(newUser) => {
          setUser(newUser);
          setPage('signin');
        }}
        onSwitchToLogin={() => setPage('signin')}
      />
    );
  }

  if (page === 'signin') {
    return (
      <SignInPage
        onSignInSuccess={(loggedInUser) => {
          setUser(loggedInUser);
          setPage('dashboard');
        }}
        onSwitchToSignUp={() => setPage('signup')}
      />
    );
  }

  return (
    <div style={{ padding: '40px', fontFamily: 'Georgia, serif' }}>
      <h1>Welcome, {user?.name}!</h1>
      <p>Gender: {user?.gender?.label} | DOB: {user?.dob} | Phone: {user?.phone}</p>
      <button onClick={() => setPage('signin')}>Logout</button>
    </div>
  );
}