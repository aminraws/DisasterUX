import React, { useEffect, useRef, useState } from 'react';
import Matter from 'matter-js';

const TROLL_PASSWORDS = [
  'NiceTry123',
  'MummySePucho',
  '12345678',
  'BhoolGayeKya?',
  'Password15',
];

// Shared Web Audio Context
let sharedAudioCtx = null;
const getAudioContext = () => {
  if (!sharedAudioCtx) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (AudioCtx) sharedAudioCtx = new AudioCtx();
  }
  if (sharedAudioCtx && sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
};

const playSound = (type, muted = false) => {
  if (muted) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const now = ctx.currentTime;

    if (type === 'type') {
      osc.type = 'square';
      osc.frequency.setValueAtTime(185 + Math.random() * 55, now);
      gain.gain.setValueAtTime(0.03, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.025);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.025);
    } else if (type === 'snap') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(140, now);
      osc.frequency.exponentialRampToValueAtTime(45, now + 0.18);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.18);
    } else if (type === 'boing') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(260, now);
      osc.frequency.exponentialRampToValueAtTime(580, now + 0.14);
      gain.gain.setValueAtTime(0.09, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.14);
    } else if (type === 'error') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(150, now);
      gain.gain.setValueAtTime(0.09, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.22);
    } else if (type === 'success') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.setValueAtTime(780, now + 0.09);
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.25);
    }
  } catch (e) {}
};

export default function SignInPage({ onSignInSuccess, onSwitchToSignUp }) {
  const physicsAreaRef = useRef(null);
  const emailBoxRef = useRef(null);
  const passBoxRef = useRef(null);
  const btnRef = useRef(null);

  const physicsRef = useRef({
    engine: null,
    bodies: {},
    hinges: {},
    broken: {},
    dodgeCount: 0,
  });

  // Sound Mute State
  const [isMuted, setIsMuted] = useState(false);
  const mutedRef = useRef(false);
  useEffect(() => {
    mutedRef.current = isMuted;
  }, [isMuted]);

  // Form States
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [trollFakePass, setTrollFakePass] = useState('');
  const [eyeTrollMsg, setEyeTrollMsg] = useState('');

  // Drama "Remember Me" States
  const [rememberChecked, setRememberChecked] = useState(false);
  const [rememberClicks, setRememberClicks] = useState(0);
  const [rememberOffset, setRememberOffset] = useState(0);
  const [rememberMsg, setRememberMsg] = useState('');

  // Forgot Password Passive-Aggressive Clue
  const [forgotHint, setForgotHint] = useState('');

  // Button & Error States
  const [btnLabel, setBtnLabel] = useState('Sign In');
  const [errorMsg, setErrorMsg] = useState('');

  // 1. Physics Engine for Email, Password & Runaway Sign In Button
  useEffect(() => {
    const { Engine, World, Bodies, Constraint, Events, Mouse, MouseConstraint } = Matter;
    const areaEl = physicsAreaRef.current;
    if (!areaEl) return;

    const width = areaEl.clientWidth || 600;
    const height = 310;
    const centerX = width / 2;

    const engine = Engine.create();
    const world = engine.world;

    const emailBody = Bodies.rectangle(centerX, 46, 340, 44, {
      restitution: 0.55,
      frictionAir: 0.025,
    });
    const passBody = Bodies.rectangle(centerX, 118, 340, 44, {
      restitution: 0.55,
      frictionAir: 0.025,
    });
    const btnBody = Bodies.rectangle(centerX, 202, 220, 42, {
      restitution: 0.65,
      frictionAir: 0.02,
    });

    const floor = Bodies.rectangle(width / 2, height + 20, width + 100, 40, { isStatic: true });
    const ceiling = Bodies.rectangle(width / 2, -20, width + 100, 40, { isStatic: true });
    const leftWall = Bodies.rectangle(-20, height / 2, 40, height + 100, { isStatic: true });
    const rightWall = Bodies.rectangle(width + 20, height / 2, 40, height + 100, { isStatic: true });

    const emailHinge = Constraint.create({
      pointA: { x: centerX, y: 46 },
      bodyB: emailBody,
      stiffness: 0.85,
      length: 0,
    });
    const passHinge = Constraint.create({
      pointA: { x: centerX, y: 118 },
      bodyB: passBody,
      stiffness: 0.85,
      length: 0,
    });
    const btnHinge = Constraint.create({
      pointA: { x: centerX, y: 202 },
      bodyB: btnBody,
      stiffness: 0.1,
      damping: 0.04,
      length: 3,
    });

    const mouse = Mouse.create(areaEl);
    mouse.element.removeEventListener('mousewheel', mouse.mousewheel);
    mouse.element.removeEventListener('DOMMouseScroll', mouse.mousewheel);

    const mouseConstraint = MouseConstraint.create(engine, {
      mouse,
      constraint: { stiffness: 0.2, render: { visible: false } },
    });

    World.add(world, [
      emailBody, passBody, btnBody,
      floor, ceiling, leftWall, rightWall,
      emailHinge, passHinge, btnHinge,
      mouseConstraint,
    ]);

    physicsRef.current = {
      engine,
      bodies: { email: emailBody, pass: passBody, btn: btnBody },
      hinges: { email: emailHinge, pass: passHinge, btn: btnHinge },
      broken: {},
      dodgeCount: 0,
    };

    // If a falling input hits the button, snap the button screw too
    Events.on(engine, 'collisionStart', (event) => {
      event.pairs.forEach((pair) => {
        if ([pair.bodyA, pair.bodyB].includes(btnBody) && !physicsRef.current.broken.btn) {
          World.remove(world, btnHinge);
          physicsRef.current.broken.btn = true;
          setBtnLabel('Sign In');
          playSound('snap', mutedRef.current);
        }
      });
    });

    let animId;
    const syncBody = (ref, body, w, h) => {
      if (ref.current && body) {
        ref.current.style.transform = `translate(${body.position.x - w / 2}px, ${body.position.y - h / 2}px) rotate(${body.angle}rad)`;
      }
    };

    const loop = () => {
      Engine.update(engine, 1000 / 60);
      syncBody(emailBoxRef, emailBody, 340, 44);
      syncBody(passBoxRef, passBody, 340, 44);
      syncBody(btnRef, btnBody, 220, 42);
      animId = requestAnimationFrame(loop);
    };

    loop();

    return () => {
      cancelAnimationFrame(animId);
      World.clear(world, false);
      Engine.clear(engine);
    };
  }, []);

  const handleTypingPhysics = (key, len, maxChars) => {
    playSound('type', mutedRef.current);
    const { engine, bodies, hinges, broken } = physicsRef.current;
    const body = bodies[key];
    if (!engine || !body) return;

    const ratio = Math.min(len / maxChars, 1.5);
    const direction = ratio < 0.45 ? -1 : 1;
    Matter.Body.setAngularVelocity(body, body.angularVelocity + direction * 0.03 * (ratio + 0.3));

    if (len >= maxChars && !broken[key]) {
      Matter.World.remove(engine.world, hinges[key]);
      broken[key] = true;
      playSound('snap', mutedRef.current);
    }
  };

  // Troll Eye Button (Shows a random fake password + cheeky taunt)
  const handleEyeClick = (e) => {
    e.stopPropagation();
    playSound('boing', mutedRef.current);
    const randomFake = TROLL_PASSWORDS[Math.floor(Math.random() * TROLL_PASSWORDS.length)];
    setTrollFakePass(randomFake);
    setEyeTrollMsg('Why are you peeking at your own password? 👀');
    setTimeout(() => {
      setTrollFakePass('');
    }, 1100);
    setTimeout(() => {
      setEyeTrollMsg('');
    }, 2400);
  };

  // Drama "Remember Me" Checkbox
  const handleRememberChange = () => {
    const nextClicks = rememberClicks + 1;
    setRememberClicks(nextClicks);

    if (nextClicks === 1) {
      setRememberChecked(true);
      setRememberMsg('Okay, remembering you...');
      playSound('type', mutedRef.current);
      setTimeout(() => {
        setRememberChecked(false);
        setRememberMsg('Sorry, short-term memory loss! Forgot you.');
        playSound('boing', mutedRef.current);
      }, 3000);
    } else {
      setRememberChecked(false);
      setRememberOffset((prev) => (prev === 0 ? 95 : -65));
      setRememberMsg('Stop forcing me to remember!');
      playSound('boing', mutedRef.current);
    }
  };

  // Passive-Aggressive "Forgot Password?" Clue
  const handleForgotPassword = () => {
    playSound('boing', mutedRef.current);
    let savedUser = null;
    try {
      savedUser = JSON.parse(localStorage.getItem('disaster_app_user'));
    } catch (e) {}

    if (!savedUser || !savedUser.password) {
      setForgotHint('Account hi nahi banaya pehle, kya bhoologe? Go to Create Account first.');
      return;
    }

    const pwd = savedUser.password;
    setForgotHint(
      `Clue: Starts with "${pwd[0]}", total ${pwd.length} characters, and its digits add up to 15. We believe in your brain!`
    );
  };

  // Runaway "Sign In" Button (1st: Too slow! -> 2nd: Catch me! -> 3rd: Screw snaps & drops to floor)
  const handleBtnHover = () => {
    const { engine, bodies, hinges, broken, dodgeCount } = physicsRef.current;
    if (!bodies.btn || broken.btn) return;

    const nextCount = dodgeCount + 1;
    physicsRef.current.dodgeCount = nextCount;

    if (nextCount === 1) {
      setBtnLabel('Too slow!');
      playSound('boing', mutedRef.current);
      Matter.Body.applyForce(bodies.btn, bodies.btn.position, { x: 0.14, y: -0.1 });
    } else if (nextCount === 2) {
      setBtnLabel('Catch me!');
      playSound('boing', mutedRef.current);
      Matter.Body.applyForce(bodies.btn, bodies.btn.position, { x: -0.16, y: -0.12 });
    } else if (nextCount >= 3) {
      Matter.World.remove(engine.world, hinges.btn);
      broken.btn = true;
      setBtnLabel('Sign In (Broken)');
      playSound('snap', mutedRef.current);
    }
  };

  // Shake Email Box on Wrong Credentials
  const shakeInputs = () => {
    const { email: emailBody, pass: passBody } = physicsRef.current.bodies;
    if (emailBody) Matter.Body.applyForce(emailBody, emailBody.position, { x: 0.08, y: -0.04 });
    if (passBody) Matter.Body.applyForce(passBody, passBody.position, { x: -0.08, y: -0.04 });
  };

  // Final Sign In Verification against localStorage
  const handleSignInSubmit = (e) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setErrorMsg('Error: Enter both Email and Password.');
      playSound('error', mutedRef.current);
      shakeInputs();
      return;
    }

    let savedUser = null;
    try {
      savedUser = JSON.parse(localStorage.getItem('disaster_app_user'));
    } catch (err) {}

    if (!savedUser) {
      setErrorMsg('No account found! Please create an account first.');
      playSound('error', mutedRef.current);
      shakeInputs();
      return;
    }

    if (
      savedUser.email.toLowerCase() !== email.trim().toLowerCase() ||
      savedUser.password !== password
    ) {
      setErrorMsg('Invalid email or password. Try again (or use Forgot Password clue).');
      playSound('error', mutedRef.current);
      shakeInputs();
      return;
    }

    setErrorMsg('');
    playSound('success', mutedRef.current);

    if (onSignInSuccess) {
      onSignInSuccess(savedUser);
    }
  };

  return (
    <div style={styles.page}>
      {/* Top Bar */}
      <div style={styles.topBar}>
        <span style={styles.badge}>Bad UI Battle — Authentication</span>
        <button
          type="button"
          onClick={() => setIsMuted((m) => !m)}
          style={styles.retroBtn}
        >
          {isMuted ? '🔇 Sound: OFF' : '🔊 Sound: ON'}
        </button>
      </div>

      {/* Main Cardless Retro Container */}
      <div style={styles.container}>
        <h1 style={styles.mainTitle}>Sign In</h1>
        <p style={styles.subTitle}>
          Enter your credentials below to access your dashboard.
        </p>

        {errorMsg && <div style={styles.errorBanner}>{errorMsg}</div>}

        {/* Physics Arena: Email, Password, and Runaway Sign In Button */}
        <div ref={physicsAreaRef} style={styles.physicsArena}>
          {/* Email Box */}
          <div ref={emailBoxRef} style={styles.gravityInputBox}>
            <input
              type="email"
              placeholder="Email Address"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                handleTypingPhysics('email', e.target.value.length, 16);
              }}
              style={styles.input}
              autoComplete="off"
            />
          </div>

          {/* Password Box with Troll Eye */}
          <div ref={passBoxRef} style={styles.gravityInputBox}>
            <input
              type={trollFakePass ? 'text' : 'password'}
              placeholder="Password"
              value={trollFakePass || password}
              onChange={(e) => {
                if (!trollFakePass) {
                  setPassword(e.target.value);
                  handleTypingPhysics('pass', e.target.value.length, 12);
                }
              }}
              style={{
                ...styles.input,
                color: trollFakePass ? '#b91c1c' : '#111111',
                fontWeight: trollFakePass ? 700 : 400,
              }}
              autoComplete="off"
            />
            <button
              type="button"
              onMouseDown={(e) => e.stopPropagation()}
              onClick={handleEyeClick}
              style={styles.eyeBtn}
              title="Show Password"
            >
              👁️
            </button>
            {eyeTrollMsg && <div style={styles.ruleHint}>{eyeTrollMsg}</div>}
          </div>

          {/* Runaway Sign In Button */}
          <button
            ref={btnRef}
            type="button"
            onMouseEnter={handleBtnHover}
            onClick={handleSignInSubmit}
            style={styles.submitBtn}
          >
            {btnLabel}
          </button>
        </div>

        {/* Drama Remember Me & Forgot Password Row */}
        <div style={styles.optionsRow}>
          <div
            style={{
              ...styles.rememberWrapper,
              transform: `translateX(${rememberOffset}px)`,
            }}
          >
            <label style={styles.checkboxLabel}>
              <input
                type="checkbox"
                checked={rememberChecked}
                onChange={handleRememberChange}
              />
              <span>Remember Me</span>
            </label>
            {rememberMsg && <span style={styles.dramaTag}>{rememberMsg}</span>}
          </div>

          <button
            type="button"
            onClick={handleForgotPassword}
            style={styles.forgotLinkBtn}
          >
            Forgot Password?
          </button>
        </div>

        {/* Passive-Aggressive Clue Box */}
        {forgotHint && (
          <div style={styles.clueBox}>
            <strong>Password Recovery Hint:</strong> {forgotHint}
          </div>
        )}

        <hr style={styles.divider} />

        {/* Switch to Create Account */}
        {onSwitchToSignUp && (
          <p style={styles.footerText}>
            Don&apos;t have an account yet?{' '}
            <span onClick={onSwitchToSignUp} style={styles.link}>
              Create Account
            </span>
          </p>
        )}
      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: '100vh',
    width: '100%',
    backgroundColor: '#ffffff',
    color: '#111111',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    overflowY: 'auto',
    overflowX: 'hidden',
    paddingBottom: '50px',
    userSelect: 'none',
  },
  topBar: {
    maxWidth: '600px',
    margin: '0 auto',
    padding: '18px 20px 0',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  badge: {
    fontSize: '12px',
    color: '#555555',
    fontFamily: 'Georgia, "Times New Roman", serif',
  },
  container: {
    maxWidth: '600px',
    margin: '0 auto',
    padding: '10px 20px 40px',
  },
  mainTitle: {
    fontFamily: 'Georgia, "Times New Roman", serif',
    fontSize: '34px',
    fontWeight: 700,
    margin: '12px 0 4px',
    color: '#111111',
  },
  subTitle: {
    fontSize: '14px',
    color: '#555555',
    margin: '0 0 20px',
  },
  errorBanner: {
    backgroundColor: '#efefef',
    border: '1px solid #111111',
    color: '#b91c1c',
    padding: '10px 14px',
    fontSize: '13px',
    fontWeight: 600,
    marginBottom: '18px',
  },
  physicsArena: {
    position: 'relative',
    width: '100%',
    height: '310px',
    backgroundColor: '#fafafa',
    borderTop: '1px solid #cccccc',
    borderBottom: '1px solid #cccccc',
    overflow: 'hidden',
  },
  gravityInputBox: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '340px',
    height: '44px',
    backgroundColor: '#ffffff',
    border: '1px solid #888888',
    display: 'flex',
    alignItems: 'center',
    padding: '0 10px',
    boxSizing: 'border-box',
    willChange: 'transform',
  },
  input: {
    width: '100%',
    border: 'none',
    outline: 'none',
    fontSize: '14px',
    background: 'transparent',
    color: '#111111',
  },
  eyeBtn: {
    border: 'none',
    background: 'transparent',
    cursor: 'pointer',
    fontSize: '15px',
    padding: '0 4px',
  },
  ruleHint: {
    position: 'absolute',
    bottom: '-21px',
    left: 0,
    fontSize: '11px',
    color: '#b45309',
    backgroundColor: '#fef3c7',
    border: '1px solid #d97706',
    padding: '1px 6px',
    whiteSpace: 'nowrap',
    pointerEvents: 'none',
  },
  submitBtn: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '220px',
    height: '42px',
    backgroundColor: '#efefef',
    border: '1.5px solid #111111',
    borderRadius: '2px',
    fontSize: '15px',
    fontWeight: 700,
    color: '#111111',
    cursor: 'pointer',
  },
  optionsRow: {
    marginTop: '18px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: '12px',
    flexWrap: 'wrap',
  },
  rememberWrapper: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
    transition: 'transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1)',
  },
  checkboxLabel: {
    display: 'flex',
    alignItems: 'center',
    gap: '7px',
    fontSize: '14px',
    cursor: 'pointer',
    color: '#111111',
  },
  dramaTag: {
    fontSize: '11px',
    color: '#b91c1c',
    fontWeight: 600,
  },
  forgotLinkBtn: {
    background: 'transparent',
    border: 'none',
    padding: 0,
    fontSize: '13px',
    color: '#2563eb',
    textDecoration: 'underline',
    cursor: 'pointer',
  },
  clueBox: {
    marginTop: '14px',
    padding: '10px 12px',
    backgroundColor: '#fafafa',
    border: '1px dashed #888888',
    fontSize: '13px',
    color: '#222222',
    lineHeight: 1.4,
  },
  retroBtn: {
    backgroundColor: '#efefef',
    border: '1px solid #888888',
    borderRadius: '2px',
    padding: '4px 10px',
    fontSize: '12px',
    color: '#111111',
    cursor: 'pointer',
  },
  divider: {
    border: 'none',
    borderTop: '1px solid #cccccc',
    margin: '26px 0',
  },
  footerText: {
    textAlign: 'center',
    fontSize: '14px',
    color: '#555555',
  },
  link: {
    color: '#111111',
    fontWeight: 700,
    textDecoration: 'underline',
    cursor: 'pointer',
  },
};