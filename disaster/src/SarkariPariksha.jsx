import React, { useEffect, useRef, useState } from 'react';
import Matter from 'matter-js';

const MINI_DIAL_NUMBERS = [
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

const playSound = (type, muted = false, customFreq = 550) => {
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
      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.03);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.03);
    } else if (type === 'boing') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(250, now);
      osc.frequency.exponentialRampToValueAtTime(610, now + 0.14);
      gain.gain.setValueAtTime(0.09, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.14);
    } else if (type === 'snap') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(145, now);
      osc.frequency.exponentialRampToValueAtTime(42, now + 0.22);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.22);
    } else if (type === 'wind') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(190, now);
      osc.frequency.exponentialRampToValueAtTime(95, now + 0.18);
      gain.gain.setValueAtTime(0.07, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.18);
    } else if (type === 'alarm') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(440, now);
      osc.frequency.setValueAtTime(320, now + 0.08);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.2);
    } else if (type === 'success') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.setValueAtTime(780, now + 0.1);
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.28);
    }
  } catch (e) {}
};

export default function SarkariPariksha({ user: propUser, onLogout }) {
  // Load candidate from prop or localStorage
  const candidate = React.useMemo(() => {
    if (propUser) return propUser;
    try {
      const saved = JSON.parse(localStorage.getItem('disaster_app_user'));
      if (saved) return saved;
    } catch (e) {}
    return {
      name: 'Guest Candidate',
      email: 'guest@nta.gov.in',
      gender: { man: 51, woman: 49, label: '51% Man, 49% Woman' },
      dob: '01 Jan 2000',
      phone: '+919876543210',
    };
  }, [propUser]);

  const rollNo = React.useMemo(() => {
    const cleanDigits = (candidate.phone || '9876543210').replace(/\D/g, '');
    const lastFour = cleanDigits.slice(-4) || '4200';
    return `NTA-2026-${lastFour}`;
  }, [candidate.phone]);

  const expectedLastTwo = rollNo.slice(-2);

  // Stage: 'admit' | 'exam' | 'loading_result' | 'result'
  const [stage, setStage] = useState('admit');
  const [isMuted, setIsMuted] = useState(false);
  const mutedRef = useRef(false);
  useEffect(() => {
    mutedRef.current = isMuted;
  }, [isMuted]);

  // --- STAGE 1: ADMIT CARD & INVERTED SIGNATURE ---
  const sigCanvasRef = useRef(null);
  const isDrawingSig = useRef(false);
  const lastSigPoint = useRef(null);
  const [sigStrokeCount, setSigStrokeCount] = useState(0);
  const [sigMsg, setSigMsg] = useState('');
  const [startDodges, setStartDodges] = useState(0);
  const [startOffset, setStartOffset] = useState({ x: 0, y: 0 });

  const startInvertedSign = (e) => {
    const canvas = sigCanvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const rawX = e.clientX - rect.left;
    const rawY = e.clientY - rect.top;
    isDrawingSig.current = true;
    lastSigPoint.current = { x: rect.width - rawX, y: rect.height - rawY };
  };

  const drawInvertedSign = (e) => {
    if (!isDrawingSig.current || !sigCanvasRef.current) return;
    const canvas = sigCanvasRef.current;
    const ctx = canvas.getContext('2d');
    const rect = canvas.getBoundingClientRect();
    const rawX = e.clientX - rect.left;
    const rawY = e.clientY - rect.top;

    const invX = rect.width - rawX + (Math.random() - 0.5) * 3;
    const invY = rect.height - rawY + (Math.random() - 0.5) * 3;

    if (Math.random() > 0.22) {
      ctx.strokeStyle = '#111111';
      ctx.lineWidth = 1.8;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(lastSigPoint.current.x, lastSigPoint.current.y);
      ctx.lineTo(invX, invY);
      ctx.stroke();
      setSigStrokeCount((c) => c + 1);
    }
    lastSigPoint.current = { x: invX, y: invY };
  };

  const stopInvertedSign = () => {
    isDrawingSig.current = false;
  };

  const clearSignature = () => {
    const canvas = sigCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setSigStrokeCount(0);
    setSigMsg('');
  };

  const handleStartHover = () => {
    if (startDodges < 3) {
      setStartDodges((d) => d + 1);
      setStartOffset({
        x: (Math.random() > 0.5 ? 1 : -1) * (85 + Math.random() * 60),
        y: (Math.random() - 0.5) * 28,
      });
      playSound('boing', mutedRef.current);
    }
  };

  const handleStartExam = () => {
    if (sigStrokeCount < 16) {
      setSigMsg('Signature rejected! Please complete the signature.');
      playSound('alarm', mutedRef.current);
      return;
    }
    setSigMsg('');
    playSound('success', mutedRef.current);
    setStage('exam');
  };

  // --- STAGE 2: LIVE EXAM TORTURES ---
  const [timeLeft, setTimeLeft] = useState(180);
  const [isBuffering, setIsBuffering] = useState(false);
  const [cheatingAlert, setCheatingAlert] = useState(false);
  const [patienceLoss, setPatienceLoss] = useState(0);
  const [layoutShiftBanner, setLayoutShiftBanner] = useState(false);

  // Drunk Timer + Server Busy Overlay
  useEffect(() => {
    if (stage !== 'exam') return;

    const timerInterval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) return 180;
        const drift = Math.random();
        if (drift < 0.22) return prev + 3;
        if (drift < 0.45) return Math.max(1, prev - 4);
        return prev - 1;
      });
    }, 900);

    const bufferInterval = setInterval(() => {
      if (Math.random() < 0.35) {
        setIsBuffering(true);
        playSound('alarm', mutedRef.current);
        setTimeout(() => setIsBuffering(false), 2200);
      }
    }, 13000);

    return () => {
      clearInterval(timerInterval);
      clearInterval(bufferInterval);
    };
  }, [stage]);

  // Q1: Gaslighting Question + Cumulative Layout Shift Trap
  const [q1Options, setQ1Options] = useState([
    { id: 'A', text: 'Option A' },
    { id: 'B', text: 'Option B' },
    { id: 'C', text: 'Option C' },
    { id: 'D', text: 'Option D' },
  ]);
  const [q1ClickedHistory, setQ1ClickedHistory] = useState([]);
  const [q1Answer, setQ1Answer] = useState('');
  const [q1Dodges, setQ1Dodges] = useState(0);

  const handleQ1Click = (opt) => {
    // Cumulative Layout Shift trap on first click
    if (!layoutShiftBanner) {
      setLayoutShiftBanner(true);
      playSound('boing', mutedRef.current);
    }

    if (q1Dodges < 2) {
      setQ1Dodges((d) => d + 1);
      setQ1Options((prev) => [...prev].sort(() => Math.random() - 0.5));
      setQ1ClickedHistory((prev) => [...prev, opt.id]);
      playSound('boing', mutedRef.current);
      return;
    }

    setQ1Answer(opt.id);
    playSound('tick', mutedRef.current, 720);
  };

  // Q2: Boundaryless Falling-Ball Complex Slider (Target: 79 + 0i)
  const q2ArenaRef = useRef(null);
  const [ballPos, setBallPos] = useState({ x: 180, y: 42 }); // Track line is at y = 42, x from 40 to 460
  const [isDraggingBall, setIsDraggingBall] = useState(false);
  const [ballFallen, setBallFallen] = useState(false);
  const fallVelocity = useRef(0);
  const dragTimerRef = useRef(0);

  // Track geometry: x = 40..460 maps to 0..100 (so 79 is at x = 40 + 0.79 * 420 = 371.8)
  const realVal = Math.round(((ballPos.x - 40) / 420) * 100);
  const imagVal = Math.round(42 - ballPos.y); // Above line = +i, below line = -i

  // Gravity loop when ball falls off the track!
  useEffect(() => {
    if (stage !== 'exam') return;
    let animId;

    const tick = () => {
      if (isDraggingBall) {
        dragTimerRef.current += 1;
        // After holding for ~2.5s (150 frames), ball slips out of grip and falls!
        if (dragTimerRef.current > 150) {
          setIsDraggingBall(false);
          setBallFallen(true);
          fallVelocity.current = 1.5;
          playSound('snap', mutedRef.current);
        }
      } else {
        dragTimerRef.current = 0;
        // Check if ball is off the track (x < 40 or x > 460 or |y - 42| > 10)
        const offTrack =
          ballPos.x < 40 || ballPos.x > 460 || Math.abs(ballPos.y - 42) > 10 || ballFallen;

        if (offTrack && ballPos.y < 126) {
          fallVelocity.current += 0.65; // Gravity acceleration
          setBallPos((prev) => {
            const nextY = Math.min(126, prev.y + fallVelocity.current);
            if (nextY >= 126 && fallVelocity.current > 3) {
              fallVelocity.current = -fallVelocity.current * 0.35; // Little bounce on floor
              playSound('tick', mutedRef.current, 180);
            }
            return { ...prev, y: nextY };
          });
        } else {
          fallVelocity.current = 0;
        }
      }
      animId = requestAnimationFrame(tick);
    };

    animId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animId);
  }, [stage, isDraggingBall, ballPos.x, ballPos.y, ballFallen]);

  useEffect(() => {
    const onMove = (e) => {
      if (!isDraggingBall || !q2ArenaRef.current) return;
      const rect = q2ArenaRef.current.getBoundingClientRect();
      // Boundaryless! Allow ball to leave the track line freely inside arena
      const nx = Math.max(12, Math.min(rect.width - 12, e.clientX - rect.left));
      const ny = Math.max(12, Math.min(126, e.clientY - rect.top));
      setBallPos({ x: nx, y: ny });
      setBallFallen(false);
    };

    const onUp = () => {
      if (isDraggingBall) {
        setIsDraggingBall(false);
        // Snap gently ONLY if super close to track line
        setBallPos((prev) => {
          if (prev.x >= 40 && prev.x <= 460 && Math.abs(prev.y - 42) <= 9) {
            return { ...prev, y: 42 };
          }
          setBallFallen(true);
          return prev;
        });
      }
    };

    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
  }, [isDraggingBall]);

  const respawnSliderBall = () => {
    setBallFallen(false);
    fallVelocity.current = 0;
    setBallPos({ x: 180, y: 42 });
    playSound('boing', mutedRef.current);
  };

  // Q3: Reverse-Typing Gravity Text Box ("BHARAT" -> must type "TARAHB")
  const q3ArenaRef = useRef(null);
  const q3BoxRef = useRef(null);
  const q3InputElRef = useRef(null);
  const q3Physics = useRef({ engine: null, body: null, hinge: null, broken: false });
  const [q3Answer, setQ3Answer] = useState('');

  useEffect(() => {
    if (stage !== 'exam') return;
    const { Engine, World, Bodies, Constraint } = Matter;
    const areaEl = q3ArenaRef.current;
    if (!areaEl) return;

    const width = areaEl.clientWidth || 560;
    const height = 135;
    const centerX = width / 2;

    const engine = Engine.create();
    const world = engine.world;

    const boxBody = Bodies.rectangle(centerX, 34, 300, 42, {
      restitution: 0.5,
      frictionAir: 0.025,
    });
    const floor = Bodies.rectangle(width / 2, height + 20, width + 80, 40, { isStatic: true });
    const leftWall = Bodies.rectangle(-20, height / 2, 40, height + 80, { isStatic: true });
    const rightWall = Bodies.rectangle(width + 20, height / 2, 40, height + 80, { isStatic: true });

    const hinge = Constraint.create({
      pointA: { x: centerX, y: 34 },
      bodyB: boxBody,
      stiffness: 0.8,
      length: 0,
    });

    World.add(world, [boxBody, floor, leftWall, rightWall, hinge]);
    q3Physics.current = { engine, body: boxBody, hinge, broken: false };

    let animId;
    const loop = () => {
      Engine.update(engine, 1000 / 60);
      if (q3BoxRef.current && boxBody) {
        q3BoxRef.current.style.transform = `translate(${boxBody.position.x - 150}px, ${boxBody.position.y - 21}px) rotate(${boxBody.angle}rad)`;
      }
      animId = requestAnimationFrame(loop);
    };
    loop();

    return () => {
      cancelAnimationFrame(animId);
      World.clear(world, false);
      Engine.clear(engine);
    };
  }, [stage]);

  const handleQ3Input = (e) => {
    const val = e.target.value;
    setQ3Answer(val);
    playSound('tick', mutedRef.current, 240);

    // Cursor Hijack: forces caret back to index 0 after every character!
    requestAnimationFrame(() => {
      if (q3InputElRef.current) {
        q3InputElRef.current.setSelectionRange(0, 0);
      }
    });

    const { engine, body, hinge, broken } = q3Physics.current;
    if (!engine || !body) return;
    Matter.Body.setAngularVelocity(body, body.angularVelocity + (val.length % 2 === 0 ? 0.06 : -0.06));
    if (val.length >= 4 && !broken) {
      Matter.World.remove(engine.world, hinge);
      q3Physics.current.broken = true;
      playSound('snap', mutedRef.current);
    }
  };

  // Q4: Anti-Fitts's Law Micro-Target ("Yes") vs Giant Trap ("I AM A ROBOT")
  const [q4Answer, setQ4Answer] = useState('');
  const [floatTick, setFloatTick] = useState(0);
  useEffect(() => {
    if (stage !== 'exam') return;
    const interval = setInterval(() => {
      setFloatTick((t) => t + 1);
    }, 650);
    return () => clearInterval(interval);
  }, [stage]);

  // Q5: Self-Erasing Rotary Roll Number Verification
  const [q5Dialed, setQ5Dialed] = useState('');
  const [q5EraseWarning, setQ5EraseWarning] = useState('');
  const miniDialRef = useRef(null);
  const [miniRotation, setMiniRotation] = useState(0);
  const [miniActiveDigit, setMiniActiveDigit] = useState(null);
  const [miniReturning, setMiniReturning] = useState(false);

  // Self-erasing memory leak if 2nd digit takes > 6 seconds
  useEffect(() => {
    if (stage !== 'exam' || q5Dialed.length !== 1) return;
    const timeout = setTimeout(() => {
      setQ5Dialed('');
      setQ5EraseWarning('Server Sync Timeout! First digit evaporated. Dial faster!');
      playSound('alarm', mutedRef.current);
    }, 6000);
    return () => clearTimeout(timeout);
  }, [stage, q5Dialed]);

  const miniDrag = useRef({
    isDragging: false,
    prevMouseAngle: 0,
    accumulatedRot: 0,
    maxAllowedRot: 0,
    digit: null,
    lastTickStep: 0,
  });

  const getMiniAngle = (clientX, clientY) => {
    if (!miniDialRef.current) return 0;
    const rect = miniDialRef.current.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    return (Math.atan2(clientY - cy, clientX - cx) * 180) / Math.PI;
  };

  const startMiniDial = (e, digitObj) => {
    e.preventDefault();
    e.stopPropagation();
    if (miniReturning || q5Dialed.length >= 2) return;

    let reqRot = STOPPER_ANGLE - digitObj.angle;
    if (reqRot <= 0) reqRot += 360;

    setMiniActiveDigit(digitObj.digit);
    miniDrag.current = {
      isDragging: true,
      prevMouseAngle: getMiniAngle(e.clientX, e.clientY),
      accumulatedRot: 0,
      maxAllowedRot: reqRot,
      digit: digitObj.digit,
      lastTickStep: 0,
    };
  };

  useEffect(() => {
    const onMove = (e) => {
      const ds = miniDrag.current;
      if (!ds.isDragging) return;
      const curAngle = getMiniAngle(e.clientX, e.clientY);
      let delta = curAngle - ds.prevMouseAngle;
      if (delta > 180) delta -= 360;
      if (delta < -180) delta += 360;
      ds.prevMouseAngle = curAngle;
      ds.accumulatedRot = Math.max(0, Math.min(ds.accumulatedRot + delta, ds.maxAllowedRot));

      const step = Math.floor(ds.accumulatedRot / 22);
      if (step !== ds.lastTickStep) {
        playSound('tick', mutedRef.current, 600 + step * 20);
        ds.lastTickStep = step;
      }
      setMiniRotation(ds.accumulatedRot);
    };

    const onUp = () => {
      const ds = miniDrag.current;
      if (!ds.isDragging) return;
      ds.isDragging = false;

      if (ds.accumulatedRot >= ds.maxAllowedRot - 14 && ds.digit !== null) {
        setQ5EraseWarning('');
        setQ5Dialed((prev) => (prev.length < 2 ? prev + ds.digit : prev));
        playSound('tick', mutedRef.current, 920);
      }

      setMiniReturning(true);
      setMiniRotation(0);
      setMiniActiveDigit(null);
      setTimeout(() => setMiniReturning(false), 400);
    };

    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
  }, []);

  // --- TABLE FAN WIND TUNNEL ON SUBMIT ---
  const [fanOn, setFanOn] = useState(true);
  const [windBlownCount, setWindBlownCount] = useState(0);
  const [submitBlownOffset, setSubmitBlownOffset] = useState(0);
  const [ghostCursor, setGhostCursor] = useState(null); // Shows blown cursor flying left!
  const windZoneRef = useRef(null);

  const handleWindZoneMouseMove = (e) => {
    if (!fanOn || !windZoneRef.current) return;
    const rect = windZoneRef.current.getBoundingClientRect();
    const relX = e.clientX - rect.left;
    const relY = e.clientY - rect.top;

    // Fan sits on the right; wind blows from right (x > 160) towards left!
    if (relX > 150 && relX < rect.width - 75) {
      setWindBlownCount((c) => c + 1);
      setSubmitBlownOffset(-145 - Math.random() * 45);
      // Spawn a blown fake cursor flying to the left edge
      setGhostCursor({ x: Math.max(12, relX - 180), y: relY });
      playSound('wind', mutedRef.current);
    }
  };

  // --- STAGE 2.5: 99% STUCK MOUSE-SHAKE MARKSHEET PIPE ---
  const [loadProgress, setLoadProgress] = useState(99);
  const [shakeCount, setShakeCount] = useState(0);
  const lastMouseX = useRef(null);
  const [examError, setExamError] = useState('');
  const [finalScore, setFinalScore] = useState(0);

  const handleFinalSubmit = () => {
    if (fanOn) {
      setExamError('⚠️ Strong Table Fan Wind! Turn OFF the Sarkari Fan on the right before clicking Submit!');
      playSound('wind', mutedRef.current);
      return;
    }

    if (!q1Answer || !q3Answer.trim() || !q4Answer || q5Dialed.length < 2) {
      setExamError('Incomplete Pariksha! Answer all 5 questions (including rotary Roll No) first.');
      playSound('alarm', mutedRef.current);
      return;
    }

    let score = 0;
    if (q1Answer) score += 1; // Gaslighting question: any final click counts
    if (Math.abs(realVal - 79) <= 3 && Math.abs(imagVal) <= 4 && !ballFallen) score += 1;
    if (q3Answer.trim().toUpperCase() === 'BHARAT') score += 1;
    if (q4Answer === 'YES') score += 1;
    if (q5Dialed === expectedLastTwo) score += 1;

    setFinalScore(score);
    setExamError('');
    setLoadProgress(99);
    setShakeCount(0);
    setStage('loading_result');
  };

  const handlePipeMouseMove = (e) => {
    if (stage !== 'loading_result') return;
    if (lastMouseX.current !== null && Math.abs(e.clientX - lastMouseX.current) > 35) {
      setShakeCount((prev) => {
        const next = prev + 1;
        playSound('tick', mutedRef.current, 500 + next * 30);
        if (next >= 12) {
          setLoadProgress(100);
          playSound('success', mutedRef.current);
          setTimeout(() => setStage('result'), 350);
        }
        return next;
      });
    }
    lastMouseX.current = e.clientX;
  };

  const resetExam = () => {
    setQ1Answer('');
    setQ1Dodges(0);
    setQ1ClickedHistory([]);
    setLayoutShiftBanner(false);
    respawnSliderBall();
    setQ3Answer('');
    setQ4Answer('');
    setQ5Dialed('');
    setQ5EraseWarning('');
    setFanOn(true);
    setSubmitBlownOffset(0);
    setWindBlownCount(0);
    setPatienceLoss(0);
    setTimeLeft(180);
    setStage('admit');
  };

  const formatTimer = (sec) => {
    const m = String(Math.floor(sec / 60)).padStart(2, '0');
    const s = String(sec % 60).padStart(2, '0');
    return `${m}:${s}`;
  };

  const stopperRad = (STOPPER_ANGLE * Math.PI) / 180;
  const miniStopperX = 80 + 64 * Math.cos(stopperRad) - 9;
  const miniStopperY = 80 + 64 * Math.sin(stopperRad) - 2;

  return (
    <div
      style={styles.page}
      onMouseMove={handlePipeMouseMove}
      onMouseLeave={() => {
        if (stage === 'exam') {
          setCheatingAlert(true);
          setPatienceLoss((p) => p + 1);
          playSound('alarm', mutedRef.current);
        }
      }}
      onMouseEnter={() => setCheatingAlert(false)}
    >
      {/* Inline Keyframes for Spinning Fan & Wind */}
      <style>{`
        @keyframes spinBlades {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes windBlow {
          0% { transform: translateX(0px); opacity: 0.9; }
          100% { transform: translateX(-160px); opacity: 0; }
        }
      `}</style>

      {/* Server Busy Freeze Overlay */}
      {isBuffering && (
        <div style={styles.bufferOverlay}>
          <div style={styles.bufferBox}>
            <strong>⏳ Non-Trustable Agency Server Busy...</strong>
            <p style={{ margin: '6px 0 0', fontSize: '13px' }}>
              Please hold your breath. Reconnecting to Tatkal Pariksha Database...
            </p>
          </div>
        </div>
      )}

      {/* Top Navigation Bar */}
      <div style={styles.topBar}>
        <span style={styles.badge}>Bad UI Battle — Portal</span>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            type="button"
            onClick={() => setIsMuted((m) => !m)}
            style={styles.retroBtn}
          >
            {isMuted ? '🔇 Sound: OFF' : '🔊 Sound: ON'}
          </button>
          {onLogout && (
            <button type="button" onClick={onLogout} style={styles.retroBtn}>
              Logout
            </button>
          )}
        </div>
      </div>

      {/* Main Retro Document Container */}
      <div style={styles.container}>
        <header style={styles.header}>
          <h1 style={styles.mainTitle}>SARKARI PARIKSHA</h1>
          <p style={styles.agencyTitle}>Non-Trustable Agency (NTA)</p>
          <div style={styles.emblem}>🏛️</div>
        </header>

        {/* Cumulative Layout Shift Trap Banner */}
        {layoutShiftBanner && stage === 'exam' && (
          <div style={styles.clsBanner}>
            📢 <strong>URGENT NTA NOTICE:</strong> Due to extreme server confusion, all options have been shifted downward by 48 pixels. Please aim carefully!
          </div>
        )}

        {/* Anti-Cheating Warning Banner */}
        {cheatingAlert && (
          <div style={styles.cheatBanner}>
            ⚠️ CHEATING DETECTED! Mouse left exam window. Patience penalty logged!
          </div>
        )}

        {/* ================= STAGE 1: ADMIT CARD ================= */}
        {stage === 'admit' && (
          <section style={styles.boxSection}>
            <div style={styles.sectionHeaderTag}>ADMIT CARD — HALL TICKET</div>

            <div style={styles.admitGrid}>
              <div style={styles.admitDetails}>
                <p style={styles.detailLine}>
                  <strong>Roll Number:</strong> {rollNo}
                </p>
                <p style={styles.detailLine}>
                  <strong>Candidate:</strong> {candidate.name}
                </p>
                <p style={styles.detailLine}>
                  <strong>Gender Ratio:</strong> {candidate.gender?.label || '51% Man, 49% Woman'}
                </p>
                <p style={styles.detailLine}>
                  <strong>Date of Birth:</strong> {candidate.dob}
                </p>
                <p style={styles.detailLine}>
                  <strong>Registered Mobile:</strong> {candidate.phone}
                </p>
                <p style={styles.detailLine}>
                  <strong>Exam Center:</strong> Server Room #404, Basement
                </p>
              </div>

              {/* Inverted Signature Box */}
              <div style={styles.sigColumn}>
                <div style={styles.sigLabel}>Candidate Signature</div>
                <canvas
                  ref={sigCanvasRef}
                  width={210}
                  height={95}
                  onMouseDown={startInvertedSign}
                  onMouseMove={drawInvertedSign}
                  onMouseUp={stopInvertedSign}
                  onMouseLeave={stopInvertedSign}
                  style={styles.sigCanvas}
                />
                <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '4px' }}>
                  <button type="button" onClick={clearSignature} style={styles.miniBtn}>
                    Clear
                  </button>
                </div>
              </div>
            </div>

            {sigMsg && <p style={styles.errorText}>{sigMsg}</p>}

            <div style={styles.centerAction}>
              <button
                type="button"
                onMouseEnter={handleStartHover}
                onClick={handleStartExam}
                style={{
                  ...styles.primaryBtn,
                  transform: `translate(${startOffset.x}px, ${startOffset.y}px)`,
                }}
              >
                Verify &amp; Start Pariksha
              </button>
            </div>
          </section>
        )}

        {/* ================= STAGE 2: LIVE EXAM ================= */}
        {stage === 'exam' && (
          <section style={styles.boxSection}>
            <div style={styles.sectionHeaderTag}>LIVE EXAM — DO NOT BLINK</div>

            <div style={styles.timerBar}>
              <span>Candidate: <strong>{candidate.name}</strong> ({rollNo})</span>
              <span style={styles.drunkTimer}>Time Left: {formatTimer(timeLeft)}</span>
            </div>

            {examError && <div style={styles.errorBanner}>{examError}</div>}

            {/* Q1: Gaslighting Question + Layout Shift */}
            <div style={styles.questionBlock}>
              <p style={styles.qTitle}>
                Q1. Which option did you <strong>NOT</strong> click yet?
              </p>
              <div style={styles.q1Row}>
                {q1Options.map((opt) => {
                  const isSelected = q1Answer === opt.id;
                  const wasPrev = q1ClickedHistory.includes(opt.id);
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handleQ1Click(opt)}
                      style={{
                        ...styles.optionBtn,
                        backgroundColor: isSelected ? '#111111' : '#efefef',
                        color: isSelected ? '#ffffff' : '#111111',
                        textDecoration: wasPrev && !isSelected ? 'line-through' : 'none',
                      }}
                    >
                      <strong>{opt.id}:</strong> {opt.text}
                    </button>
                  );
                })}
              </div>
            </div>

            <hr style={styles.thinHr} />

            {/* Q2: Boundaryless Falling-Ball Complex Slider (Target: 79 + 0i) */}
            <div style={styles.questionBlock}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <p style={{ ...styles.qTitle, margin: 0 }}>
                  Q2. Set slider to exact <strong>79 + 0i</strong> (2026 − 1947):
                </p>
                <button type="button" onClick={respawnSliderBall} style={styles.miniBtn}>
                  Respawn Ball
                </button>
              </div>

              <div ref={q2ArenaRef} style={styles.boundarylessArena}>
                {/* Complex Number Readout */}
                <div style={styles.complexReadout}>
                  {realVal} {imagVal >= 0 ? `+ ${imagVal}i` : `- ${Math.abs(imagVal)}i`}
                  {ballFallen && <span style={{ color: '#b91c1c', fontSize: '12px', marginLeft: '8px' }}>(Ball fell off track!)</span>}
                </div>

                {/* Speaker / Track Icon + Track Line (x = 40 to 460, y = 42) */}
                <span style={styles.trackIcon}>🔊</span>
                <div style={styles.boundarylessTrackLine} />

                {/* Draggable Falling Ball Thumb */}
                <div
                  onMouseDown={(e) => {
                    e.preventDefault();
                    setIsDraggingBall(true);
                    setBallFallen(false);
                  }}
                  style={{
                    ...styles.sliderBallThumb,
                    left: `${ballPos.x - 10}px`,
                    top: `${ballPos.y - 10}px`,
                    backgroundColor: ballFallen ? '#b91c1c' : '#111111',
                  }}
                />
              </div>
            </div>

            <hr style={styles.thinHr} />

            {/* Q3: Reverse-Typing Gravity Text Box */}
            <div style={styles.questionBlock}>
              <p style={styles.qTitle}>
                Q3. Type <code>BHARAT</code> in the box:
              </p>
              <div ref={q3ArenaRef} style={styles.q3PhysicsArena}>
                <div ref={q3BoxRef} style={styles.gravityInputBox}>
                  <input
                    ref={q3InputElRef}
                    type="text"
                    placeholder="Type here..."
                    value={q3Answer}
                    onChange={handleQ3Input}
                    style={styles.input}
                  />
                </div>
              </div>
            </div>

            <hr style={styles.thinHr} />

            {/* Q4: Anti-Fitts's Law Micro-Target vs Giant Trap */}
            <div style={styles.questionBlock}>
              <p style={styles.qTitle}>
                Q4. Prove you are human: Click the tiny <strong>"Yes"</strong> dot:
              </p>
              <div style={styles.antiFittsBox}>
                <button
                  type="button"
                  onClick={() => {
                    setQ4Answer('ROBOT');
                    setPatienceLoss((p) => p + 1);
                    playSound('alarm', mutedRef.current);
                  }}
                  style={{
                    ...styles.giantTrapBtn,
                    backgroundColor: q4Answer === 'ROBOT' ? '#b91c1c' : '#efefef',
                    color: q4Answer === 'ROBOT' ? '#ffffff' : '#111111',
                  }}
                >
                  🤖 I AM A ROBOT
                </button>

                {/* Tiny Floating Micro-Target "Yes" */}
                <button
                  type="button"
                  onClick={() => {
                    setQ4Answer('YES');
                    playSound('success', mutedRef.current);
                  }}
                  style={{
                    ...styles.microYesBtn,
                    transform: `translate(${Math.sin(floatTick) * 35}px, ${Math.cos(floatTick * 1.3) * 10}px)`,
                    backgroundColor: q4Answer === 'YES' ? '#15803d' : '#ffffff',
                    color: q4Answer === 'YES' ? '#ffffff' : '#111111',
                  }}
                >
                  Yes
                </button>
              </div>
            </div>

            <hr style={styles.thinHr} />

            {/* Q5: Self-Erasing Rotary Roll Number Verification */}
            <div style={styles.questionBlock}>
              <p style={styles.qTitle}>
                Q5. Dial last 2 digits of Roll No (<strong>{expectedLastTwo}</strong>):
              </p>
              {q5EraseWarning && (
                <p style={{ color: '#b91c1c', fontSize: '12px', fontWeight: 600, margin: '0 0 8px' }}>
                  ⚠️ {q5EraseWarning}
                </p>
              )}
              <div style={styles.rotaryQ5Row}>
                <div style={styles.dialSlotBox}>
                  <span style={styles.dialSlot}>{q5Dialed[0] || '_'}</span>
                  <span style={styles.dialSlot}>{q5Dialed[1] || '_'}</span>
                  {q5Dialed.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setQ5Dialed('')}
                      style={styles.miniBtn}
                    >
                      Reset
                    </button>
                  )}
                </div>

                {/* Mini Rotary Dial */}
                <div ref={miniDialRef} style={styles.miniWheelOuter}>
                  <div
                    style={{
                      ...styles.miniWheelDisc,
                      transform: `rotate(${miniRotation}deg)`,
                      transition: miniReturning
                        ? 'transform 0.4s cubic-bezier(0.25, 1.25, 0.5, 1)'
                        : 'none',
                    }}
                  >
                    {MINI_DIAL_NUMBERS.map((item) => {
                      const rad = (item.angle * Math.PI) / 180;
                      const radius = 55;
                      const x = 80 + radius * Math.cos(rad) - 14;
                      const y = 80 + radius * Math.sin(rad) - 14;
                      const isSel = miniActiveDigit === item.digit;

                      return (
                        <div
                          key={item.digit}
                          onMouseDown={(e) => startMiniDial(e, item)}
                          style={{
                            ...styles.miniHole,
                            left: `${x}px`,
                            top: `${y}px`,
                            backgroundColor: isSel ? '#111111' : '#ffffff',
                            color: isSel ? '#ffffff' : '#111111',
                            transform: `rotate(${-miniRotation}deg)`,
                          }}
                        >
                          {item.digit}
                        </div>
                      );
                    })}
                  </div>
                  <div style={styles.miniWheelCenter} />
                  <div
                    style={{
                      ...styles.miniStopper,
                      left: `${miniStopperX}px`,
                      top: `${miniStopperY}px`,
                      transform: `rotate(${STOPPER_ANGLE}deg)`,
                    }}
                  />
                </div>
              </div>
            </div>

            <hr style={styles.thinHr} />

            {/* FINAL SUBMIT — SARKARI TABLE FAN WIND TUNNEL */}
            <div
              ref={windZoneRef}
              onMouseMove={handleWindZoneMouseMove}
              onMouseLeave={() => setGhostCursor(null)}
              style={styles.windTunnelArena}
            >
              {/* Ghost Blown Cursor Visual */}
              {fanOn && ghostCursor && (
                <div
                  style={{
                    position: 'absolute',
                    left: `${ghostCursor.x}px`,
                    top: `${ghostCursor.y}px`,
                    fontSize: '18px',
                    pointerEvents: 'none',
                    transition: 'left 0.15s ease-out',
                    zIndex: 6,
                  }}
                >
                  ↖️💨
                </div>
              )}

              {/* Submit Button Blown Left by Wind */}
              <button
                type="button"
                onClick={handleFinalSubmit}
                style={{
                  ...styles.primaryBtn,
                  transform: fanOn ? `translateX(${submitBlownOffset}px)` : 'translateX(0px)',
                  transition: 'transform 0.25s cubic-bezier(0.2, 1.3, 0.4, 1)',
                  zIndex: 4,
                }}
              >
                Submit Pariksha
              </button>

              {/* Animated Blue Wind Stream Lines */}
              {fanOn && (
                <div style={styles.windStreams}>
                  <span style={{ ...styles.windLine, animationDelay: '0s' }}>〰️〰️</span>
                  <span style={{ ...styles.windLine, animationDelay: '0.35s' }}>〰️〰️</span>
                  <span style={{ ...styles.windLine, animationDelay: '0.7s' }}>〰️〰️</span>
                </div>
              )}

              {/* Vintage Sarkari Table Fan on the Right */}
              <div style={styles.tableFanUnit}>
                <div style={styles.fanCage}>
                  <div
                    style={{
                      ...styles.fanBlades,
                      animation: fanOn ? 'spinBlades 0.14s linear infinite' : 'none',
                    }}
                  >
                    <div style={styles.bladeVertical} />
                    <div style={styles.bladeHorizontal} />
                  </div>
                  <div style={styles.fanHub} />
                </div>
                <div style={styles.fanStand} />
                <button
                  type="button"
                  onClick={() => {
                    setFanOn((f) => !f);
                    setSubmitBlownOffset(0);
                    setGhostCursor(null);
                    playSound('tick', mutedRef.current, 420);
                  }}
                  style={styles.fanSwitchBtn}
                >
                  {fanOn ? 'Fan: ON' : 'Fan: OFF'}
                </button>
              </div>
            </div>
          </section>
        )}

        {/* ================= STAGE 2.5: 99% STUCK MOUSE-SHAKE PIPE ================= */}
        {stage === 'loading_result' && (
          <section style={styles.boxSection}>
            <div style={styles.sectionHeaderTag}>PROCESSING MARKSHEET</div>
            <div style={{ textAlign: 'center', padding: '20px 10px' }}>
              <p style={{ fontSize: '16px', fontWeight: 700, marginBottom: '8px' }}>
                Compiling Result: {loadProgress}%
              </p>
              <div style={styles.progressOuter}>
                <div style={{ ...styles.progressInner, width: `${loadProgress}%` }} />
              </div>
              <p style={{ fontSize: '13px', color: '#444444', marginTop: '14px' }}>
                ⚠️ Server pipe jammed at 99%! <strong>Shake your mouse left & right vigorously</strong> to push the result out ({shakeCount}/12 shakes).
              </p>
            </div>
          </section>
        )}

        {/* ================= STAGE 3: OFFICIAL MARKSHEET ================= */}
        {stage === 'result' && (
          <section style={styles.boxSection}>
            <div style={styles.sectionHeaderTag}>OFFICIAL STATEMENT OF MARKS</div>

            <div style={styles.marksheetHeader}>
              <p><strong>Candidate Name:</strong> {candidate.name}</p>
              <p><strong>Roll Number:</strong> {rollNo}</p>
              <p><strong>Gender Composition:</strong> {candidate.gender?.label}</p>
              <p><strong>Date of Birth:</strong> {candidate.dob}</p>
              <p><strong>Times Blown Away by Sarkari Fan:</strong> {windBlownCount}</p>
            </div>

            <table style={styles.marksTable}>
              <thead>
                <tr>
                  <th style={styles.th}>Subject / Torture</th>
                  <th style={styles.th}>Max Marks</th>
                  <th style={styles.th}>Obtained</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td style={styles.td}>Disaster Questions (Q1–Q5)</td>
                  <td style={styles.td}>5</td>
                  <td style={styles.td}>{finalScore}</td>
                </tr>
                <tr>
                  <td style={styles.td}>Mouse Cursor Patience</td>
                  <td style={styles.td}>5</td>
                  <td style={styles.td}>{Math.max(0, 5 - patienceLoss)}</td>
                </tr>
                <tr>
                  <td style={styles.td}><strong>Total Aggregate</strong></td>
                  <td style={styles.td}><strong>10</strong></td>
                  <td style={styles.td}>
                    <strong>{finalScore + Math.max(0, 5 - patienceLoss)} / 10</strong>
                  </td>
                </tr>
              </tbody>
            </table>

            <div style={styles.verdictBox}>
              <strong>Final Verdict:</strong>{' '}
              {finalScore >= 3
                ? 'PASSED UNDER MOUSE PATIENCE QUOTA (Approved by Non-Trustable Agency)'
                : 'FAILED SUCCESSFULLY (Better Luck Next Server Crash)'}
            </div>

            <div style={{ ...styles.centerAction, gap: '12px' }}>
              <button type="button" onClick={resetExam} style={styles.primaryBtn}>
                Re-Appear in Pariksha
              </button>
              {onLogout && (
                <button type="button" onClick={onLogout} style={styles.retroBtn}>
                  Logout
                </button>
              )}
            </div>
          </section>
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
  bufferOverlay: {
    position: 'fixed',
    inset: 0,
    backgroundColor: 'rgba(255, 255, 255, 0.85)',
    zIndex: 999,
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
  },
  bufferBox: {
    backgroundColor: '#efefef',
    border: '2px solid #111111',
    padding: '18px 24px',
    textAlign: 'center',
    maxWidth: '380px',
  },
  topBar: {
    maxWidth: '680px',
    margin: '0 auto',
    padding: '16px 20px 0',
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
    maxWidth: '680px',
    margin: '0 auto',
    padding: '10px 20px 40px',
  },
  header: {
    textAlign: 'center',
    marginBottom: '20px',
  },
  mainTitle: {
    fontFamily: 'Georgia, "Times New Roman", serif',
    fontSize: '34px',
    fontWeight: 700,
    letterSpacing: '1px',
    margin: '8px 0 2px',
    color: '#111111',
  },
  agencyTitle: {
    fontFamily: 'Georgia, "Times New Roman", serif',
    fontSize: '17px',
    color: '#333333',
    margin: '0 0 6px',
  },
  emblem: {
    fontSize: '26px',
  },
  clsBanner: {
    backgroundColor: '#efefef',
    border: '1.5px solid #111111',
    padding: '10px 14px',
    fontSize: '13px',
    marginBottom: '14px',
  },
  cheatBanner: {
    backgroundColor: '#fef2f2',
    border: '1px solid #b91c1c',
    color: '#b91c1c',
    padding: '8px 12px',
    fontSize: '12px',
    fontWeight: 700,
    textAlign: 'center',
    marginBottom: '16px',
  },
  boxSection: {
    position: 'relative',
    border: '1.5px solid #888888',
    backgroundColor: '#ffffff',
    padding: '24px 20px 22px',
    marginTop: '14px',
  },
  sectionHeaderTag: {
    position: 'absolute',
    top: '-11px',
    left: '50%',
    transform: 'translateX(-50%)',
    backgroundColor: '#ffffff',
    padding: '0 12px',
    fontSize: '12px',
    fontWeight: 700,
    letterSpacing: '0.6px',
    color: '#111111',
    whiteSpace: 'nowrap',
  },
  admitGrid: {
    display: 'flex',
    justifyContent: 'space-between',
    gap: '20px',
    flexWrap: 'wrap',
  },
  admitDetails: {
    flex: '1 1 280px',
    fontSize: '14px',
    lineHeight: 1.7,
  },
  detailLine: {
    margin: '2px 0',
  },
  sigColumn: {
    width: '212px',
  },
  sigLabel: {
    fontSize: '13px',
    fontWeight: 600,
    marginBottom: '4px',
    textAlign: 'center',
  },
  sigCanvas: {
    border: '1px solid #888888',
    backgroundColor: '#fafafa',
    cursor: 'crosshair',
    display: 'block',
  },
  timerBar: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: '12px',
    marginBottom: '16px',
    borderBottom: '1px dashed #cccccc',
    fontSize: '13px',
    flexWrap: 'wrap',
    gap: '8px',
  },
  drunkTimer: {
    fontFamily: 'monospace',
    fontSize: '16px',
    fontWeight: 700,
    color: '#b91c1c',
  },
  questionBlock: {
    margin: '14px 0',
  },
  qTitle: {
    fontSize: '15px',
    margin: '0 0 10px',
    color: '#111111',
  },
  q1Row: {
    display: 'flex',
    gap: '10px',
    flexWrap: 'wrap',
  },
  optionBtn: {
    border: '1px solid #888888',
    borderRadius: '2px',
    padding: '6px 14px',
    fontSize: '13px',
    cursor: 'pointer',
  },
  boundarylessArena: {
    position: 'relative',
    width: '100%',
    height: '142px',
    border: '1px solid #cccccc',
    backgroundColor: '#fafafa',
    overflow: 'hidden',
  },
  complexReadout: {
    textAlign: 'center',
    fontSize: '18px',
    fontWeight: 600,
    paddingTop: '6px',
    color: '#222222',
  },
  trackIcon: {
    position: 'absolute',
    left: '14px',
    top: '32px',
    fontSize: '16px',
  },
  boundarylessTrackLine: {
    position: 'absolute',
    left: '40px',
    top: '41px',
    width: '420px',
    height: '3px',
    backgroundColor: '#888888',
  },
  sliderBallThumb: {
    position: 'absolute',
    width: '20px',
    height: '20px',
    borderRadius: '50%',
    border: '2px solid #ffffff',
    boxShadow: '0 1px 4px rgba(0,0,0,0.4)',
    cursor: 'grab',
    zIndex: 5,
  },
  q3PhysicsArena: {
    position: 'relative',
    width: '100%',
    height: '135px',
    backgroundColor: '#fafafa',
    border: '1px solid #cccccc',
    overflow: 'hidden',
  },
  gravityInputBox: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '300px',
    height: '42px',
    backgroundColor: '#ffffff',
    border: '1px solid #888888',
    display: 'flex',
    alignItems: 'center',
    padding: '0 10px',
    boxSizing: 'border-box',
  },
  input: {
    width: '100%',
    border: 'none',
    outline: 'none',
    fontSize: '14px',
    background: 'transparent',
  },
  antiFittsBox: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    gap: '24px',
    padding: '10px 0',
  },
  giantTrapBtn: {
    flex: 1,
    padding: '16px 20px',
    fontSize: '15px',
    fontWeight: 700,
    border: '2px solid #111111',
    cursor: 'pointer',
  },
  microYesBtn: {
    padding: '2px 5px',
    fontSize: '10px',
    border: '1px solid #888888',
    cursor: 'pointer',
    transition: 'transform 0.5s ease-in-out',
  },
  rotaryQ5Row: {
    display: 'flex',
    alignItems: 'center',
    gap: '26px',
    flexWrap: 'wrap',
  },
  dialSlotBox: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
  },
  dialSlot: {
    width: '28px',
    height: '32px',
    borderBottom: '2px solid #111111',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    fontSize: '18px',
    fontWeight: 700,
  },
  miniWheelOuter: {
    position: 'relative',
    width: '160px',
    height: '160px',
    borderRadius: '50%',
    border: '2px solid #888888',
    backgroundColor: '#efefef',
  },
  miniWheelDisc: {
    position: 'relative',
    width: '100%',
    height: '100%',
    borderRadius: '50%',
  },
  miniHole: {
    position: 'absolute',
    width: '28px',
    height: '28px',
    borderRadius: '50%',
    border: '1px solid #888888',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    fontSize: '12px',
    fontWeight: 600,
    cursor: 'grab',
  },
  miniWheelCenter: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    width: '66px',
    height: '66px',
    transform: 'translate(-50%, -50%)',
    borderRadius: '50%',
    backgroundColor: '#ffffff',
    border: '1px solid #888888',
    pointerEvents: 'none',
  },
  miniStopper: {
    position: 'absolute',
    width: '18px',
    height: '4px',
    backgroundColor: '#333333',
    pointerEvents: 'none',
    zIndex: 5,
  },
  windTunnelArena: {
    position: 'relative',
    width: '100%',
    height: '110px',
    marginTop: '18px',
    border: '1px dashed #888888',
    backgroundColor: '#fafafa',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  windStreams: {
    position: 'absolute',
    right: '95px',
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
    pointerEvents: 'none',
    color: '#2563eb',
    fontSize: '16px',
  },
  windLine: {
    display: 'inline-block',
    animation: 'windBlow 1s linear infinite',
  },
  tableFanUnit: {
    position: 'absolute',
    right: '14px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
  },
  fanCage: {
    position: 'relative',
    width: '54px',
    height: '54px',
    borderRadius: '50%',
    border: '2px solid #333333',
    backgroundColor: '#ffffff',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
  },
  fanBlades: {
    position: 'relative',
    width: '44px',
    height: '44px',
  },
  bladeVertical: {
    position: 'absolute',
    left: '19px',
    top: '2px',
    width: '6px',
    height: '40px',
    backgroundColor: '#666666',
    borderRadius: '3px',
  },
  bladeHorizontal: {
    position: 'absolute',
    left: '2px',
    top: '19px',
    width: '40px',
    height: '6px',
    backgroundColor: '#666666',
    borderRadius: '3px',
  },
  fanHub: {
    position: 'absolute',
    width: '12px',
    height: '12px',
    borderRadius: '50%',
    backgroundColor: '#111111',
  },
  fanStand: {
    width: '6px',
    height: '10px',
    backgroundColor: '#333333',
  },
  fanSwitchBtn: {
    backgroundColor: '#efefef',
    border: '1px solid #111111',
    fontSize: '10px',
    fontWeight: 700,
    padding: '2px 6px',
    cursor: 'pointer',
  },
  progressOuter: {
    width: '100%',
    height: '20px',
    border: '1.5px solid #111111',
    backgroundColor: '#efefef',
  },
  progressInner: {
    height: '100%',
    backgroundColor: '#111111',
    transition: 'width 0.2s ease',
  },
  thinHr: {
    border: 'none',
    borderTop: '1px solid #e5e5e5',
    margin: '16px 0',
  },
  centerAction: {
    marginTop: '24px',
    display: 'flex',
    justifyContent: 'center',
    minHeight: '46px',
  },
  primaryBtn: {
    backgroundColor: '#efefef',
    border: '1.5px solid #111111',
    borderRadius: '2px',
    padding: '9px 24px',
    fontSize: '15px',
    fontWeight: 700,
    color: '#111111',
    cursor: 'pointer',
    transition: 'transform 0.2s ease-out',
  },
  retroBtn: {
    backgroundColor: '#efefef',
    border: '1px solid #888888',
    borderRadius: '2px',
    padding: '5px 12px',
    fontSize: '12px',
    color: '#111111',
    cursor: 'pointer',
  },
  miniBtn: {
    backgroundColor: '#efefef',
    border: '1px solid #888888',
    borderRadius: '2px',
    padding: '2px 8px',
    fontSize: '11px',
    cursor: 'pointer',
  },
  errorBanner: {
    backgroundColor: '#efefef',
    border: '1px solid #b91c1c',
    color: '#b91c1c',
    padding: '8px 12px',
    fontSize: '13px',
    fontWeight: 600,
    marginBottom: '14px',
  },
  errorText: {
    color: '#b91c1c',
    fontSize: '12px',
    fontWeight: 600,
    marginTop: '10px',
    textAlign: 'center',
  },
  marksheetHeader: {
    fontSize: '14px',
    lineHeight: 1.6,
    marginBottom: '16px',
  },
  marksTable: {
    width: '100%',
    borderCollapse: 'collapse',
    fontSize: '14px',
    marginBottom: '16px',
  },
  th: {
    border: '1px solid #888888',
    backgroundColor: '#efefef',
    padding: '8px',
    textAlign: 'left',
  },
  td: {
    border: '1px solid #888888',
    padding: '8px',
  },
  verdictBox: {
    backgroundColor: '#fafafa',
    border: '1px dashed #888888',
    padding: '10px 14px',
    fontSize: '13px',
  },
};