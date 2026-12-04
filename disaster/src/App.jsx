import React, { useState } from 'react';
import SignUpPage from './SignUpPage';
import SignInPage from './SignInPage';
import SarkariPariksha from './SarkariPariksha';

export default function App() {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('disaster_app_user'));
    } catch {
      return null;
    }
  });

  // Start on signup if no user exists, otherwise signin
  const [page, setPage] = useState(() => (user ? 'signin' : 'signup'));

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
          setPage('pariksha');
        }}
        onSwitchToSignUp={() => setPage('signup')}
      />
    );
  }

  return (
    <SarkariPariksha
      user={user}
      onLogout={() => {
        setPage('signin');
      }}
    />
  );
}