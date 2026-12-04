import React, { useEffect, useRef, useState } from 'react';
import Matter from 'matter-js';

const DIAL_NUMBERS = [
  { digit: '1', angle: -30 },
  { digit: '2', angle: -60 },
  { digit: '3', angle: -90 },
  { digit: '4', angle: -120 },
  { digit: '5', angle: -150 },
  { digit: '6', angle: 180 },
  { digit: '7', angle: 150 },
  { digit: '8', angle: 120 },
  { digit: '9', angle: 90 },
  { digit: '0', angle: 60 },
];

const STOPPER_ANGLE = 25;
// Shared Web Audio Context (Zero browser audio limit errors)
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

const playSound = (type, muted = false, customFreq = 600) => {
  if (muted) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const now = ctx.currentTime;

    if (type === 'tick') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(customFreq, now);
      gain.gain.setValueAtTime(0.07, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.03);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.03);
    } else if (type === 'type') {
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
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.22);
    }
  } catch (e) {}
};

export default function SignUpPage({ onSignUpSuccess, onSwitchToLogin }) {
  const physicsAreaRef = useRef(null);
  const nameBoxRef = useRef(null);
  const emailBoxRef = useRef(null);
  const passBoxRef = useRef(null);
  const confirmBoxRef = useRef(null);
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

  // Account Inputs
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassFlash, setShowPassFlash] = useState(false);
  const [eyeTrollMsg, setEyeTrollMsg] = useState('');

  // Two Linked Gender Sliders (Initial 50/50, Never 100% -> Capped at 1% to 99%)
  const [manPercent, setManPercent] = useState(50);
  const [womanPercent, setWomanPercent] = useState(50);
  const [genderHint, setGenderHint] = useState('');

  // Sequential DOB selector
  const [dobStep, setDobStep] = useState(1);
  const [dobYear, setDobYear] = useState(1963);
  const [dobMonth, setDobMonth] = useState(6);
  const [dobDay, setDobDay] = useState(18);
  const [dob, setDob] = useState('');
  const daysInDobMonth = new Date(dobYear, dobMonth, 0).getDate();

  const updateDobYear = (year) => {
    setDobYear(year);
    setDobDay((day) => Math.min(day, new Date(year, dobMonth, 0).getDate()));
    setDob('');
  };

  const updateDobMonth = (month) => {
    setDobMonth(month);
    setDobDay((day) => Math.min(day, new Date(dobYear, month, 0).getDate()));
    setDob('');
  };

  const updateDobDay = (day) => {
    setDobDay(day);
    setDob('');
  };

  // Rotary Phone Dialer
  const [phone, setPhone] = useState('');
  const dialRef = useRef(null);
  const [dialRotation, setDialRotation] = useState(0);
  const [activeDigit, setActiveDigit] = useState(null);
  const [isReturning, setIsReturning] = useState(false);

  // Terms & Moving CAPTCHA
  const [termsRead, setTermsRead] = useState(false);
  const [termsAgreed, setTermsAgreed] = useState(false);
  const [termsBounceCount, setTermsBounceCount] = useState(0);
  const [captchaDodges, setCaptchaDodges] = useState(0);
  const [captchaOffset, setCaptchaOffset] = useState(0);
  const [isHuman, setIsHuman] = useState(false);

  const [errorMsg, setErrorMsg] = useState('');

  const dragState = useRef({
    isDragging: false,
    prevMouseAngle: 0,
    accumulatedRot: 0,
    maxAllowedRot: 0,
    digit: null,
    lastTickStep: 0,
  });

  // Format DOB
  const currentDobDate = new Date(dobYear, dobMonth - 1, dobDay);
  const formattedDob = currentDobDate.toLocaleDateString('en-GB', {
    weekday: 'long',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  const dobPayloadValue = currentDobDate.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  const dobMonthName = currentDobDate.toLocaleDateString('en-GB', { month: 'long' });

  // Sequential Password Strength Rules
  const getPasswordRuleStatus = (pwd) => {
    if (!pwd) return { valid: false, msg: '' };
    if (pwd.length < 6) {
      return { valid: false, msg: 'Rule 1: Minimum 6 characters required.' };
    }
    if (!/[A-Z]/.test(pwd)) {
      return { valid: false, msg: 'Rule 2: Include at least one CAPITAL letter.' };
    }
    const digits = pwd.match(/\d/g) || [];
    const digitSum = digits.reduce((acc, d) => acc + Number(d), 0);
    if (digitSum !== 15) {
      return {
        valid: false,
        msg: `Rule 3: Digits in password must sum to 15 (Current: ${digitSum}).`,
      };
    }
    return { valid: true, msg: 'Password accepted!' };
  };

  const passRule = getPasswordRuleStatus(password);

  // 1. Physics Engine for Top Account Inputs (Contained neatly in top canvas area)
  useEffect(() => {
    const { Engine, World, Bodies, Constraint, Mouse, MouseConstraint } = Matter;
    const areaEl = physicsAreaRef.current;
    if (!areaEl) return;

    const width = areaEl.clientWidth || 640;
    const height = 340;
    const centerX = width / 2;

    const engine = Engine.create();
    const world = engine.world;

    const createBox = (yPos) =>
      Bodies.rectangle(centerX, yPos, 340, 44, {
        restitution: 0.5,
        frictionAir: 0.025,
      });

    const nameBody = createBox(36);
    const emailBody = createBox(98);
    const passBody = createBox(160);
    const confirmBody = createBox(234);

    // Boundaries inside the physics arena so broken inputs stack cleanly on the floor
    const floor = Bodies.rectangle(width / 2, height + 20, width + 100, 40, { isStatic: true });
    const ceiling = Bodies.rectangle(width / 2, -20, width + 100, 40, { isStatic: true });
    const leftWall = Bodies.rectangle(-20, height / 2, 40, height + 100, { isStatic: true });
    const rightWall = Bodies.rectangle(width + 20, height / 2, 40, height + 100, { isStatic: true });

    const createHinge = (yPos, body) =>
      Constraint.create({
        pointA: { x: centerX, y: yPos },
        bodyB: body,
        stiffness: 0.85,
        length: 0,
      });

    const nameHinge = createHinge(36, nameBody);
    const emailHinge = createHinge(98, emailBody);
    const passHinge = createHinge(160, passBody);
    const confirmHinge = createHinge(234, confirmBody);

    const mouse = Mouse.create(areaEl);
    // Allow page scrolling when mouse wheel is used over the physics arena
    mouse.element.removeEventListener('mousewheel', mouse.mousewheel);
    mouse.element.removeEventListener('DOMMouseScroll', mouse.mousewheel);

    const mouseConstraint = MouseConstraint.create(engine, {
      mouse,
      constraint: { stiffness: 0.2, render: { visible: false } },
    });

    World.add(world, [
      nameBody, emailBody, passBody, confirmBody,
      floor, ceiling, leftWall, rightWall,
      nameHinge, emailHinge, passHinge, confirmHinge,
      mouseConstraint,
    ]);

    physicsRef.current = {
      engine,
      bodies: { name: nameBody, email: emailBody, pass: passBody, confirm: confirmBody },
      hinges: { name: nameHinge, email: emailHinge, pass: passHinge, confirm: confirmHinge },
      broken: {},
      dodgeCount: 0,
    };

    let animId;
    const syncBody = (ref, body) => {
      if (ref.current && body) {
        ref.current.style.transform = `translate(${body.position.x - 170}px, ${body.position.y - 22}px) rotate(${body.angle}rad)`;
      }
    };

    const loop = () => {
      Engine.update(engine, 1000 / 60);
      syncBody(nameBoxRef, nameBody);
      syncBody(emailBoxRef, emailBody);
      syncBody(passBoxRef, passBody);
      syncBody(confirmBoxRef, confirmBody);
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

  // Troll Eye Button
  const handleEyeClick = (e) => {
    e.stopPropagation();
    if (!password) {
      setEyeTrollMsg('Type a password first!');
      setTimeout(() => setEyeTrollMsg(''), 1500);
      return;
    }
    playSound('boing', mutedRef.current);
    setShowPassFlash(true);
    setEyeTrollMsg('0.4s flash! Hope you saw it 👀');
    setTimeout(() => setShowPassFlash(false), 400);
    setTimeout(() => setEyeTrollMsg(''), 2000);
  };

  // 2. Linked Man & Woman Sliders (Capped strictly between 1% and 99% — NEVER 100%)
  const handleManSliderChange = (rawVal) => {
    const clampedMan = Math.max(1, Math.min(99, Number(rawVal)));
    if (Number(rawVal) >= 100 || Number(rawVal) <= 0) {
      setGenderHint('100% is not allowed! Maximum limit is 99%.');
      playSound('boing', mutedRef.current);
    } else {
      setGenderHint('');
    }
    setManPercent(clampedMan);
    setWomanPercent(100 - clampedMan);
  };

  const handleWomanSliderChange = (rawVal) => {
    const clampedWoman = Math.max(1, Math.min(99, Number(rawVal)));
    if (Number(rawVal) >= 100 || Number(rawVal) <= 0) {
      setGenderHint('100% is not allowed! Maximum limit is 99%.');
      playSound('boing', mutedRef.current);
    } else {
      setGenderHint('');
    }
    setWomanPercent(clampedWoman);
    setManPercent(100 - clampedWoman);
  };

  // 3. Rotary Phone Dialer Logic
  const getMouseAngle = (clientX, clientY) => {
    if (!dialRef.current) return 0;
    const rect = dialRef.current.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    return (Math.atan2(clientY - cy, clientX - cx) * 180) / Math.PI;
  };

  const startDialDrag = (e, digitObj) => {
    e.preventDefault();
    e.stopPropagation();
    if (isReturning || phone.length >= 10) return;

    let requiredRotation = STOPPER_ANGLE - digitObj.angle;
    if (requiredRotation <= 0) requiredRotation += 360;

    setActiveDigit(digitObj.digit);
    dragState.current = {
      isDragging: true,
      prevMouseAngle: getMouseAngle(e.clientX, e.clientY),
      accumulatedRot: 0,
      maxAllowedRot: requiredRotation,
      digit: digitObj.digit,
      lastTickStep: 0,
    };
  };

  useEffect(() => {
    const onMouseMove = (e) => {
      const ds = dragState.current;
      if (!ds.isDragging) return;

      const currentMouseAngle = getMouseAngle(e.clientX, e.clientY);
      let stepDelta = currentMouseAngle - ds.prevMouseAngle;

      if (stepDelta > 180) stepDelta -= 360;
      if (stepDelta < -180) stepDelta += 360;

      ds.prevMouseAngle = currentMouseAngle;
      ds.accumulatedRot = Math.max(0, Math.min(ds.accumulatedRot + stepDelta, ds.maxAllowedRot));

      const currentStep = Math.floor(ds.accumulatedRot / 18);
      if (currentStep !== ds.lastTickStep) {
        playSound('tick', mutedRef.current, 550 + currentStep * 20);
        ds.lastTickStep = currentStep;
      }

      setDialRotation(ds.accumulatedRot);
    };

    const onMouseUp = () => {
      const ds = dragState.current;
      if (!ds.isDragging) return;
      ds.isDragging = false;

      const dialedDigit = ds.digit;
      const reachedStopper = ds.accumulatedRot >= ds.maxAllowedRot - 12;

      if (reachedStopper && dialedDigit !== null) {
        setPhone((prev) => (prev.length < 10 ? prev + dialedDigit : prev));
        playSound('tick', mutedRef.current, 920);
      }

      setIsReturning(true);
      setDialRotation(0);
      setActiveDigit(null);

      const ticks = Math.max(1, Math.floor(ds.accumulatedRot / 45));
      for (let i = 1; i <= ticks; i++) {
        setTimeout(() => playSound('tick', mutedRef.current, 420), i * 65);
      }

      setTimeout(() => setIsReturning(false), 450);
    };

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };
  }, []);

  // 4. Terms & Conditions Scroll Trap
  const handleTermsScroll = (e) => {
    const el = e.target;
    const isAtBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 4;
    if (isAtBottom) {
      if (termsBounceCount < 1) {
        setTermsBounceCount((c) => c + 1);
        el.scrollTop = el.scrollTop - 60;
        playSound('boing', mutedRef.current);
      } else {
        setTermsRead(true);
      }
    }
  };

  // 5. Moving CAPTCHA
  const handleCaptchaClick = () => {
    if (isHuman) return;
    if (captchaDodges < 2) {
      setCaptchaDodges((d) => d + 1);
      setCaptchaOffset((prev) => (prev === 0 ? 110 : -85));
      playSound('boing', mutedRef.current);
    } else {
      setCaptchaOffset(0);
      setIsHuman(true);
      playSound('tick', mutedRef.current, 850);
    }
  };

  // 6. Runaway Submit Button (3 dodges)
  const [btnDodgeOffset, setBtnDodgeOffset] = useState({ x: 0, y: 0 });
  const handleBtnHover = () => {
    if (physicsRef.current.dodgeCount >= 3) return;
    physicsRef.current.dodgeCount += 1;
    playSound('boing', mutedRef.current);
    const randomX = (Math.random() > 0.5 ? 1 : -1) * (90 + Math.random() * 60);
    const randomY = (Math.random() - 0.5) * 35;
    setBtnDodgeOffset({ x: randomX, y: randomY });
  };

  // Final Validation & LocalStorage Save
  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !password.trim()) {
      setErrorMsg('Error: Please fill Name, Email, and Password at the top.');
      playSound('error', mutedRef.current);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (!passRule.valid) {
      setErrorMsg(`Error: ${passRule.msg}`);
      playSound('error', mutedRef.current);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg('Error: Passwords do not match.');
      playSound('error', mutedRef.current);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (manPercent === 50 && womanPercent === 50) {
      setErrorMsg('Error: Gender cannot remain at default 50% / 50%. Adjust sliders.');
      playSound('error', mutedRef.current);
      return;
    }
    if (phone.length < 10) {
      setErrorMsg(`Error: Dial ${10 - phone.length} more digits on the rotary phone.`);
      playSound('error', mutedRef.current);
      return;
    }
    if (!termsAgreed) {
      setErrorMsg('Error: Scroll through and agree to the Terms & Conditions.');
      playSound('error', mutedRef.current);
      return;
    }
    if (!isHuman) {
      setErrorMsg('Error: Complete the "I\'m not a robot" verification.');
      playSound('error', mutedRef.current);
      return;
    }

    setErrorMsg('');

    const userData = {
      name: name.trim(),
      email: email.trim(),
      password: password.trim(),
      gender: {
        man: manPercent,
        woman: womanPercent,
        label: `${manPercent}% Man, ${womanPercent}% Woman`,
      },
      dob: dob || dobPayloadValue,
      phone: `+91${phone}`,
      createdAt: new Date().toISOString(),
    };

    try {
      localStorage.setItem('disaster_app_user', JSON.stringify(userData));
    } catch (err) {}

    if (onSignUpSuccess) {
      onSignUpSuccess(userData);
    }
  };

  const renderPhoneSlots = () => {
    const slots = Array.from({ length: 10 }, (_, i) => phone[i] || '');
    return (
      <div style={styles.slotsRow}>
        {slots.map((digit, idx) => (
          <React.Fragment key={idx}>
            <span
              style={{
                ...styles.slot,
                borderBottomColor: digit ? '#111111' : '#888888',
              }}
            >
              {digit}
            </span>
            {(idx === 2 || idx === 5) && <span style={{ width: '12px' }} />}
          </React.Fragment>
        ))}
      </div>
    );
  };

  const stopperRad = (STOPPER_ANGLE * Math.PI) / 180;
  const stopperX = 100 + 82 * Math.cos(stopperRad) - 11;
  const stopperY = 100 + 82 * Math.sin(stopperRad) - 3;

  return (
    <div style={styles.page}>
      {/* Top Sound Toggle */}
      <div style={styles.topBar}>
        <span style={styles.badge}>Bad UI Battle — Registration</span>
        <button
          type="button"
          onClick={() => setIsMuted((m) => !m)}
          style={styles.retroBtn}
        >
          {isMuted ? '🔇 Sound: OFF' : '🔊 Sound: ON'}
        </button>
      </div>

      {/* Main Scrollable Cardless Container */}
      <div style={styles.container}>
        <h1 style={styles.mainTitle}>Create Account</h1>
        <p style={styles.subTitle}>
          Please complete all fields below carefully. Precision is required.
        </p>

        {errorMsg && <div style={styles.errorBanner}>{errorMsg}</div>}

        {/* SECTION 1: Gravity Account Fields (Cardless Arena) */}
        <section style={styles.section}>
          <h2 style={styles.sectionTitle}>1. Account Credentials</h2>
          <p style={styles.helperText}>
            Note: Input boxes are balanced on a single center screw.
          </p>

          <div ref={physicsAreaRef} style={styles.physicsArena}>
            <div ref={nameBoxRef} style={styles.gravityInputBox}>
              <input
                type="text"
                placeholder="Full Name"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  handleTypingPhysics('name', e.target.value.length, 13);
                }}
                style={styles.input}
                autoComplete="off"
              />
            </div>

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

            <div ref={passBoxRef} style={styles.gravityInputBox}>
              <input
                type={showPassFlash ? 'text' : 'password'}
                placeholder="Password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  handleTypingPhysics('pass', e.target.value.length, 12);
                }}
                style={styles.input}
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
              {(eyeTrollMsg || (password && !passRule.valid)) && (
                <div style={styles.ruleHint}>
                  {eyeTrollMsg || passRule.msg}
                </div>
              )}
            </div>

            <div ref={confirmBoxRef} style={styles.gravityInputBox}>
              <input
                type="password"
                placeholder="Confirm Password"
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  handleTypingPhysics('confirm', e.target.value.length, 12);
                }}
                style={styles.input}
                autoComplete="off"
              />
            </div>
          </div>
        </section>

        <hr style={styles.divider} />

        {/* SECTION 2: Two Linked Gender Sliders (Max 99%, Never 100%) */}
        <section style={styles.section}>
          <h2 style={styles.sectionTitle}>2. Please select your gender</h2>
          {genderHint && <p style={styles.warningText}>{genderHint}</p>}

          <div style={styles.genderBlock}>
            <div style={styles.sliderLabelRow}>
              <span>Man</span>
              <strong>{manPercent}%</strong>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={manPercent}
              onChange={(e) => handleManSliderChange(e.target.value)}
              style={styles.retroSlider}
            />
          </div>

          <div style={styles.genderBlock}>
            <div style={styles.sliderLabelRow}>
              <span>Woman</span>
              <strong>{womanPercent}%</strong>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={womanPercent}
              onChange={(e) => handleWomanSliderChange(e.target.value)}
              style={styles.retroSlider}
            />
          </div>
        </section>

        <hr style={styles.divider} />

        {/* SECTION 3: Date of Birth Selector */}
        <section style={styles.section}>
          <h2 style={styles.sectionTitle}>3. Date of Birth Selector</h2>
          <p style={styles.dobReadout}>
            Date: <strong>{formattedDob}</strong>
          </p>

          {dobStep === 1 && (
            <div>
              <p style={styles.helperText}>Step 1 — Year: {dobYear}</p>
              <input
                type="range"
                min="1900"
                max="2026"
                value={dobYear}
                onChange={(e) => updateDobYear(Number(e.target.value))}
                style={styles.retroSlider}
              />
              <div style={styles.dobControlsRow}>
                <span style={styles.yearTag}>1900</span>
                <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                  <button
                    type="button"
                    onClick={() => updateDobYear(Math.max(1900, dobYear - 1))}
                    style={styles.retroBtn}
                  >
                    -1y
                  </button>
                  <button
                    type="button"
                    onClick={() => updateDobYear(Math.min(2026, dobYear + 1))}
                    style={styles.retroBtn}
                  >
                    +1y
                  </button>
                  <button type="button" onClick={() => setDobStep(2)} style={styles.retroBtn}>
                    Lock Year
                  </button>
                </div>
                <span style={styles.yearTag}>2026</span>
              </div>
            </div>
          )}

          {dobStep === 2 && (
            <div>
              <p style={styles.helperText}>
                Step 2 — Month: {dobYear} <button
                  type="button"
                  onClick={() => setDobStep(1)}
                  style={styles.dobChangeBtn}
                >
                  Change
                </button>
              </p>
              <input
                type="range"
                min="1"
                max="12"
                value={dobMonth}
                onChange={(e) => updateDobMonth(Number(e.target.value))}
                style={styles.retroSlider}
              />
              <div style={styles.dobControlsRow}>
                <span style={styles.yearTag}>Jan</span>
                <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                  <button
                    type="button"
                    onClick={() => updateDobMonth(Math.max(1, dobMonth - 1))}
                    style={styles.retroBtn}
                  >
                    &lt;-1m
                  </button>
                  <strong>{dobMonthName}</strong>
                  <button
                    type="button"
                    onClick={() => updateDobMonth(Math.min(12, dobMonth + 1))}
                    style={styles.retroBtn}
                  >
                    +1m&gt;
                  </button>
                  <button type="button" onClick={() => setDobStep(3)} style={styles.retroBtn}>
                    Lock Month
                  </button>
                </div>
                <span style={styles.yearTag}>Dec</span>
              </div>
            </div>
          )}

          {dobStep === 3 && (
            <div>
              <p style={styles.helperText}>
                Step 3 — Day: {dobMonthName} {dobYear} <button
                  type="button"
                  onClick={() => setDobStep(2)}
                  style={styles.dobChangeBtn}
                >
                  Change
                </button>
              </p>
              <input
                type="range"
                min="1"
                max={daysInDobMonth}
                value={dobDay}
                onChange={(e) => updateDobDay(Number(e.target.value))}
                style={styles.retroSlider}
              />
              <div style={styles.dobControlsRow}>
                <span style={styles.yearTag}>1</span>
                <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                  <button
                    type="button"
                    onClick={() => updateDobDay(Math.max(1, dobDay - 1))}
                    style={styles.retroBtn}
                  >
                    &lt;-1d
                  </button>
                  <strong>{dobDay}</strong>
                  <button
                    type="button"
                    onClick={() => updateDobDay(Math.min(daysInDobMonth, dobDay + 1))}
                    style={styles.retroBtn}
                  >
                    +1d&gt;
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setDob(dobPayloadValue);
                    }}
                    style={styles.retroBtn}
                  >
                    Confirm DOB
                  </button>
                </div>
                <span style={styles.yearTag}>{daysInDobMonth}</span>
              </div>
            </div>
          )}
        </section>

        <hr style={styles.divider} />

        {/* SECTION 4: Rotary Phone Number Selector */}
        <section style={styles.section}>
          <h2 style={styles.sectionTitle}>4. Phone Number Selector</h2>
          <p style={styles.helperText}>
            Drag each digit clockwise until it hits the metal stopper, then release.
          </p>

          <div style={styles.phoneDisplayRow}>
            <span style={styles.countryCode}>+91</span>
            {renderPhoneSlots()}
            {phone.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setPhone((prev) => prev.slice(0, -1));
                  playSound('tick', mutedRef.current, 300);
                }}
                style={styles.retroBtn}
              >
                Clear Last
              </button>
            )}
          </div>

          <div style={styles.dialWrapper}>
            <div ref={dialRef} style={styles.wheelOuter}>
              <div
                style={{
                  ...styles.wheelDisc,
                  transform: `rotate(${dialRotation}deg)`,
                  transition: isReturning
                    ? 'transform 0.45s cubic-bezier(0.25, 1.25, 0.5, 1)'
                    : 'none',
                }}
              >
                {DIAL_NUMBERS.map((item) => {
                  const rad = (item.angle * Math.PI) / 180;
                  const radius = 70;
                  const x = 100 + radius * Math.cos(rad) - 17;
                  const y = 100 + radius * Math.sin(rad) - 17;
                  const isSelected = activeDigit === item.digit;

                  return (
                    <div
                      key={item.digit}
                      onMouseDown={(e) => startDialDrag(e, item)}
                      style={{
                        ...styles.fingerHole,
                        left: `${x}px`,
                        top: `${y}px`,
                        backgroundColor: isSelected ? '#111111' : '#ffffff',
                        color: isSelected ? '#ffffff' : '#111111',
                        borderColor: isSelected ? '#111111' : '#888888',
                        cursor: isSelected ? 'grabbing' : 'grab',
                        transform: `rotate(${-dialRotation}deg)`,
                      }}
                    >
                      {item.digit}
                    </div>
                  );
                })}
              </div>

              <div style={styles.wheelCenter} />
              <div
                style={{
                  ...styles.stopper,
                  left: `${stopperX}px`,
                  top: `${stopperY}px`,
                  transform: `rotate(${STOPPER_ANGLE}deg)`,
                }}
              />
            </div>
          </div>
        </section>

        <hr style={styles.divider} />

        {/* SECTION 5: Terms & Moving CAPTCHA */}
        <section style={styles.section}>
          <h2 style={styles.sectionTitle}>5. Verification & Agreement</h2>

          <div onScroll={handleTermsScroll} style={styles.termsBox}>
            <strong>Terms & Conditions:</strong> By creating an account on this platform, you agree that user interfaces do not need to be convenient. Input fields obey Newtonian gravity, gender cannot be 100%, and phone numbers require rotary endurance. Keep scrolling down to unlock the agreement checkbox... almost at the bottom... keep going... you have reached the end!
          </div>

          <label style={styles.checkboxLabel}>
            <input
              type="checkbox"
              disabled={!termsRead}
              checked={termsAgreed}
              onChange={(e) => setTermsAgreed(e.target.checked)}
            />
            <span style={{ color: termsRead ? '#111111' : '#777777' }}>
              {termsRead
                ? 'I Agree to the Terms & Conditions'
                : 'Scroll the Terms box above to the bottom to enable'}
            </span>
          </label>

          {/* Moving CAPTCHA */}
          <div style={styles.captchaTrack}>
            <div
              onClick={handleCaptchaClick}
              style={{
                ...styles.captchaBoxWrapper,
                transform: `translateX(${captchaOffset}px)`,
              }}
            >
              <div
                style={{
                  ...styles.captchaCheckbox,
                  backgroundColor: isHuman ? '#111111' : '#ffffff',
                }}
              >
                {isHuman && <span style={{ color: '#ffffff', fontSize: '13px' }}>✓</span>}
              </div>
              <span style={{ fontSize: '14px', color: '#111111' }}>
                {isHuman ? 'Verified Human' : "I'm not a robot"}
              </span>
            </div>
          </div>
        </section>

        {/* Submit Section with Runaway Button */}
        <div style={styles.submitArea}>
          <button
            ref={btnRef}
            type="button"
            onMouseEnter={handleBtnHover}
            onClick={handleSubmit}
            style={{
              ...styles.submitBtn,
              transform: `translate(${btnDodgeOffset.x}px, ${btnDodgeOffset.y}px)`,
            }}
          >
            Create Account
          </button>
        </div>

        {onSwitchToLogin && (
          <p style={styles.footerText}>
            Already have an account?{' '}
            <span onClick={onSwitchToLogin} style={styles.link}>
              Sign In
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
    paddingBottom: '60px',
    userSelect: 'none',
  },
  topBar: {
    maxWidth: '640px',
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
    maxWidth: '640px',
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
    marginBottom: '20px',
  },
  section: {
    padding: '10px 0',
  },
  sectionTitle: {
    fontFamily: 'Georgia, "Times New Roman", serif',
    fontSize: '21px',
    fontWeight: 700,
    margin: '0 0 6px',
    color: '#111111',
  },
  helperText: {
    fontSize: '13px',
    color: '#555555',
    margin: '0 0 14px',
  },
  divider: {
    border: 'none',
    borderTop: '1px solid #cccccc',
    margin: '26px 0',
  },
  physicsArena: {
    position: 'relative',
    width: '100%',
    height: '340px',
    backgroundColor: '#fafafa',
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
    bottom: '-20px',
    left: 0,
    fontSize: '11px',
    color: '#b45309',
    backgroundColor: '#fef3c7',
    border: '1px solid #d97706',
    padding: '1px 6px',
    whiteSpace: 'nowrap',
    pointerEvents: 'none',
  },
  genderBlock: {
    margin: '16px 0',
  },
  sliderLabelRow: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '16px',
    marginBottom: '6px',
    color: '#222222',
  },
  warningText: {
    fontSize: '12px',
    color: '#b91c1c',
    margin: '4px 0 10px',
    fontWeight: 600,
  },
  retroSlider: {
    width: '100%',
    cursor: 'pointer',
    accentColor: '#2563eb',
  },
  dobReadout: {
    fontSize: '15px',
    margin: '8px 0 12px',
    color: '#111111',
  },
  dobChangeBtn: {
    border: 'none',
    background: 'none',
    color: '#111111',
    fontFamily: 'Georgia, serif',
    fontSize: '11px',
    padding: '0 4px',
    textDecoration: 'underline',
    cursor: 'pointer',
  },
  dobControlsRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: '8px',
  },
  yearTag: {
    fontSize: '12px',
    color: '#555555',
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
  phoneDisplayRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    marginBottom: '20px',
    flexWrap: 'wrap',
  },
  countryCode: {
    fontSize: '16px',
    fontWeight: 600,
    color: '#111111',
  },
  slotsRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '5px',
  },
  slot: {
    width: '18px',
    height: '24px',
    borderBottom: '2px solid #888888',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    fontSize: '16px',
    fontWeight: 600,
    color: '#111111',
  },
  dialWrapper: {
    display: 'flex',
    justifyContent: 'center',
    padding: '8px 0',
  },
  wheelOuter: {
    position: 'relative',
    width: '200px',
    height: '200px',
    borderRadius: '50%',
    border: '2px solid #888888',
    backgroundColor: '#efefef',
  },
  wheelDisc: {
    position: 'relative',
    width: '100%',
    height: '100%',
    borderRadius: '50%',
  },
  fingerHole: {
    position: 'absolute',
    width: '34px',
    height: '34px',
    borderRadius: '50%',
    border: '1.5px solid #888888',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    fontSize: '13px',
    fontWeight: 600,
  },
  wheelCenter: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    width: '84px',
    height: '84px',
    transform: 'translate(-50%, -50%)',
    borderRadius: '50%',
    backgroundColor: '#ffffff',
    border: '1.5px solid #888888',
    pointerEvents: 'none',
  },
  stopper: {
    position: 'absolute',
    width: '22px',
    height: '5px',
    backgroundColor: '#444444',
    pointerEvents: 'none',
    zIndex: 5,
  },
  termsBox: {
    height: '64px',
    overflowY: 'scroll',
    fontSize: '12px',
    color: '#333333',
    backgroundColor: '#fafafa',
    border: '1px solid #888888',
    padding: '8px 10px',
    marginBottom: '10px',
    lineHeight: 1.5,
  },
  checkboxLabel: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontSize: '14px',
    cursor: 'pointer',
    marginBottom: '16px',
  },
  captchaTrack: {
    padding: '6px 0',
  },
  captchaBoxWrapper: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '10px',
    padding: '10px 16px',
    backgroundColor: '#efefef',
    border: '1px solid #888888',
    cursor: 'pointer',
    transition: 'transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1)',
  },
  captchaCheckbox: {
    width: '20px',
    height: '20px',
    border: '1.5px solid #555555',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
  },
  submitArea: {
    marginTop: '28px',
    display: 'flex',
    justifyContent: 'center',
    minHeight: '54px',
  },
  submitBtn: {
    backgroundColor: '#efefef',
    border: '1.5px solid #111111',
    borderRadius: '2px',
    padding: '10px 32px',
    fontSize: '15px',
    fontWeight: 700,
    color: '#111111',
    cursor: 'pointer',
    transition: 'transform 0.2s ease-out',
  },
  footerText: {
    textAlign: 'center',
    fontSize: '13px',
    color: '#555555',
    marginTop: '22px',
  },
  link: {
    color: '#111111',
    fontWeight: 700,
    textDecoration: 'underline',
    cursor: 'pointer',
  },
};