import React, { useState } from 'react';
import SignUpPage from './SignUpPage';
import SignInPage from './SignInPage';
import SarkariPariksha from './SarkariPariksha';
import SarkariYojnaOverlay from './SarkariYojnaOverlay';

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

  let pageContent;

  if (page === 'signup') {
    pageContent = (
      <SignUpPage
        onSignUpSuccess={(newUser) => {
          setUser(newUser);
          setPage('signin');
        }}
        onSwitchToLogin={() => setPage('signin')}
      />
    );
  } else if (page === 'signin') {
    pageContent = (
      <SignInPage
        onSignInSuccess={(loggedInUser) => {
          setUser(loggedInUser);
          setPage('pariksha');
        }}
        onSwitchToSignUp={() => setPage('signup')}
      />
    );
  } else {
    pageContent = (
      <SarkariPariksha
        user={user}
        onLogout={() => {
          setPage('signin');
        }}
      />
    );
  }

  return (
    <>
      {pageContent}
      <SarkariYojnaOverlay />
    </>
  );
}