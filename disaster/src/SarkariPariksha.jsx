import React, { useEffect, useRef, useState } from 'react';
import Matter from 'matter-js';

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
      osc.frequency.setValueAtTime(210, now);
      osc.frequency.exponentialRampToValueAtTime(85, now + 0.2);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.2);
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

const INITIAL_STROOP_ITEMS = [
  { id: 1, label: 'RED', color: '#2563eb', isMatch: false },
  { id: 2, label: 'GREEN', color: '#dc2626', isMatch: false },
  { id: 3, label: 'BLUE', color: '#16a34a', isMatch: false },
  { id: 4, label: 'BLACK', color: '#111111', isMatch: true },
];

export default function SarkariPariksha({ user: propUser, onLogout }) {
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

  // Stage: 'admit' | 'exam' | 'scratch_result' | 'result'
  const [stage, setStage] = useState('admit');
  const [isMuted, setIsMuted] = useState(false);
  const mutedRef = useRef(false);
  useEffect(() => {
    mutedRef.current = isMuted;
  }, [isMuted]);

  // --- STAGE 1: ADMIT CARD & SILENT INVERTED SIGNATURE ---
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
      setSigMsg('Signature incomplete. Please sign properly in the box.');
      playSound('alarm', mutedRef.current);
      return;
    }
    setSigMsg('');
    playSound('success', mutedRef.current);
    setStage('exam');
  };

  // --- STAGE 2: LIVE EXAM TORTURES ---
  const [timeLeft, setTimeLeft] = useState(300);
  const [isBuffering, setIsBuffering] = useState(false);
  const [cheatingAlert, setCheatingAlert] = useState(false);
  const [patienceLoss, setPatienceLoss] = useState(0);
  const [layoutShiftBanner, setLayoutShiftBanner] = useState(false);

  // Drunk Timer + Server Busy Overlay
  useEffect(() => {
    if (stage !== 'exam') return;

    const timerInterval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) return 300;
        const drift = Math.random();
        if (drift < 0.22) return prev + 3;
        if (drift < 0.45) return Math.max(1, prev - 4);
        return prev - 1;
      });
    }, 900);

    const bufferInterval = setInterval(() => {
      if (Math.random() < 0.3) {
        setIsBuffering(true);
        playSound('alarm', mutedRef.current);
        setTimeout(() => setIsBuffering(false), 2000);
      }
    }, 15000);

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
  const [ballPos, setBallPos] = useState({ x: 180, y: 42 });
  const [isDraggingBall, setIsDraggingBall] = useState(false);
  const [ballFallen, setBallFallen] = useState(false);
  const fallVelocity = useRef(0);
  const dragTimerRef = useRef(0);

  const realVal = Math.round(((ballPos.x - 40) / 420) * 100);
  const imagVal = Math.round(42 - ballPos.y);

  useEffect(() => {
    if (stage !== 'exam') return;
    let animId;

    const tick = () => {
      if (isDraggingBall) {
        dragTimerRef.current += 1;
        if (dragTimerRef.current > 150) {
          setIsDraggingBall(false);
          setBallFallen(true);
          fallVelocity.current = 1.5;
          playSound('snap', mutedRef.current);
        }
      } else {
        dragTimerRef.current = 0;
        const offTrack =
          ballPos.x < 40 || ballPos.x > 460 || Math.abs(ballPos.y - 42) > 10 || ballFallen;

        if (offTrack && ballPos.y < 126) {
          fallVelocity.current += 0.65;
          setBallPos((prev) => {
            const nextY = Math.min(126, prev.y + fallVelocity.current);
            if (nextY >= 126 && fallVelocity.current > 3) {
              fallVelocity.current = -fallVelocity.current * 0.35;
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
      const nx = Math.max(12, Math.min(rect.width - 12, e.clientX - rect.left));
      const ny = Math.max(12, Math.min(126, e.clientY - rect.top));
      setBallPos({ x: nx, y: ny });
      setBallFallen(false);
    };

    const onUp = () => {
      if (isDraggingBall) {
        setIsDraggingBall(false);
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

  // Q3: Reverse-Typing Gravity Text Box ("BHARAT")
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

  // Q4: The Cramped Tiny Window (CSS Resize Trap)
  const [q4Currency, setQ4Currency] = useState('');

  // Q5: Stroop Color-Word Dodge Trap
  const [stroopItems, setStroopItems] = useState(INITIAL_STROOP_ITEMS);
  const [stroopDodges, setStroopDodges] = useState(0);
  const [q5Selected, setQ5Selected] = useState(null);

  const handleStroopHover = (item) => {
    if (item.isMatch && stroopDodges < 3) {
      setStroopDodges((d) => d + 1);
      const colorPool = [
        { label: 'RED', color: '#dc2626' },
        { label: 'BLUE', color: '#2563eb' },
        { label: 'GREEN', color: '#16a34a' },
        { label: 'BLACK', color: '#111111' },
      ];
      const truePick = colorPool[Math.floor(Math.random() * colorPool.length)];
      const others = colorPool.filter((c) => c.label !== truePick.label);

      const rebuilt = [
        { id: 1, label: truePick.label, color: truePick.color, isMatch: true },
        { id: 2, label: others[0].label, color: others[1].color, isMatch: false },
        { id: 3, label: others[1].label, color: others[2].color, isMatch: false },
        { id: 4, label: others[2].label, color: others[0].color, isMatch: false },
      ].sort(() => Math.random() - 0.5);

      setStroopItems(rebuilt);
      playSound('boing', mutedRef.current);
    }
  };

  // Q6: Broken 4-Box OTP Verification Trap (All typed digits cram into Box 1!)
  const [otpBoxes, setOtpBoxes] = useState(['', '', '', '']);
  const [otpConfirmed, setOtpConfirmed] = useState(false);

  const handleOtpChange = (index, rawVal) => {
    const digitsOnly = rawVal.replace(/\D/g, '');
    setOtpConfirmed(false);
    setOtpBoxes((prev) => {
      const updated = [...prev];
      if (index === 0) {
        const remainingBoxesEmpty = prev[1] === '' && prev[2] === '' && prev[3] === '';
        updated[0] = digitsOnly.slice(0, remainingBoxesEmpty ? 4 : 1);
      } else {
        updated[0] = updated[0].slice(0, 1);
        updated[index] = digitsOnly.slice(-1);
      }
      return updated;
    });
    playSound('tick', mutedRef.current, 620);
  };

  const isOtpProperlySplit =
    otpBoxes[0].length === 1 &&
    otpBoxes[1].length === 1 &&
    otpBoxes[2].length === 1 &&
    otpBoxes[3].length === 1;

  // Q7: Reverse-Scroll Math Selector (15 x 6 = 90)
  const [q7ScrollVal, setQ7ScrollVal] = useState(45);
  const handleQ7Wheel = (e) => {
    e.preventDefault();
    // Scrolling down increases, scrolling up decreases (inverted intuition) + random step
    const step = Math.ceil(Math.random() * 3);
    setQ7ScrollVal((prev) => Math.max(0, Math.min(200, prev + (e.deltaY > 0 ? step : -step))));
    playSound('tick', mutedRef.current, 500);
  };

  // Q8: Orbiting Moving Radio Bubbles ("Mercury")
  const [q8Planet, setQ8Planet] = useState('');
  const [orbitAngle, setOrbitAngle] = useState(0);
  useEffect(() => {
    if (stage !== 'exam') return;
    const id = setInterval(() => {
      setOrbitAngle((a) => a + 0.14);
    }, 60);
    return () => clearInterval(id);
  }, [stage]);

  // Q9: Self-Unchecking Terms Checkbox
  const [q9Checked, setQ9Checked] = useState(false);
  useEffect(() => {
    if (stage !== 'exam' || !q9Checked) return;
    const timer = setTimeout(() => {
      setQ9Checked(false);
      playSound('boing', mutedRef.current);
    }, 2800);
    return () => clearTimeout(timer);
  }, [stage, q9Checked]);

  // Q10: Tilting Seesaw Emergency Number Slider (Target: 112)
  const [q10Val, setQ10Val] = useState(500);
  const [q10Tilt, setQ10Tilt] = useState(0);
  useEffect(() => {
    if (stage !== 'exam') return;
    const interval = setInterval(() => {
      const tilt = Math.sin(Date.now() / 700) * 8;
      setQ10Tilt(tilt);
      setQ10Val((prev) => {
        const slide = Math.round(tilt * 1.4);
        return Math.max(0, Math.min(999, prev + slide));
      });
    }, 120);
    return () => clearInterval(interval);
  }, [stage]);

  // --- HEAVY BLUE TABLE FAN WIND TUNNEL ON SUBMIT ---
  const [fanOn, setFanOn] = useState(true);
  const [windBlownCount, setWindBlownCount] = useState(0);
  const [submitBlownOffset, setSubmitBlownOffset] = useState(0);
  const [ghostCursor, setGhostCursor] = useState(null);
  const windZoneRef = useRef(null);

  const handleWindZoneMouseMove = (e) => {
    if (!fanOn || !windZoneRef.current) return;
    const rect = windZoneRef.current.getBoundingClientRect();
    const relX = e.clientX - rect.left;
    const relY = e.clientY - rect.top;

    // Wider wind zone + pushes button MUCH farther left (-235px to -275px!)
    if (relX > 90 && relX < rect.width - 70) {
      setWindBlownCount((c) => c + 1);
      setSubmitBlownOffset(-235 - Math.random() * 40);
      setGhostCursor({ x: Math.max(8, relX - 240), y: relY });
      playSound('wind', mutedRef.current);
    }
  };

  // --- STAGE 2.5: WHITE-ON-WHITE HIGHLIGHTER SCRATCH REVEAL (99.99999999999999%) ---
  const scratchCanvasRef = useRef(null);
  const isScratching = useRef(false);
  const [scratchStrokes, setScratchStrokes] = useState(0);

  const handleScratchMove = (e) => {
    if (!isScratching.current || !scratchCanvasRef.current) return;
    const canvas = scratchCanvasRef.current;
    const ctx = canvas.getContext('2d');
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.arc(x, y, 18, 0, Math.PI * 2);
    ctx.fill();
    setScratchStrokes((s) => s + 1);
  };

  const [examError, setExamError] = useState('');
  const [finalScore, setFinalScore] = useState(0);

  const handleFinalSubmit = () => {
    if (fanOn) {
      setExamError('Submission blocked by strong wind current.');
      playSound('wind', mutedRef.current);
      return;
    }

    if (!q9Checked) {
      setExamError('Submission rejected: You must agree to Q9 (Mandatory Declaration) before submitting!');
      playSound('alarm', mutedRef.current);
      return;
    }

    let score = 0;
    if (q1Answer) score += 1;
    if (Math.abs(realVal - 79) <= 3 && Math.abs(imagVal) <= 4 && !ballFallen) score += 1;
    if (q3Answer.trim().toUpperCase() === 'BHARAT') score += 1;
    if (q4Currency === 'INR') score += 1;
    if (q5Selected?.isMatch) score += 1;
    if (otpBoxes.join('') === '6212') score += 1;
    if (q7ScrollVal === 90) score += 1;
    if (q8Planet === 'Mercury') score += 1;
    if (q9Checked) score += 1;
    if (Math.abs(q10Val - 112) <= 5) score += 1;

    setFinalScore(score);
    setExamError('');
    setScratchStrokes(0);
    setStage('scratch_result');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const resetExam = () => {
    setQ1Answer('');
    setQ1Dodges(0);
    setQ1ClickedHistory([]);
    setLayoutShiftBanner(false);
    respawnSliderBall();
    setQ3Answer('');
    setQ4Currency('');
    setQ5Selected(null);
    setStroopDodges(0);
    setStroopItems(INITIAL_STROOP_ITEMS);
    setOtpBoxes(['', '', '', '']);
    setOtpConfirmed(false);
    setQ7ScrollVal(45);
    setQ8Planet('');
    setQ9Checked(false);
    setQ10Val(500);
    setFanOn(true);
    setSubmitBlownOffset(0);
    setWindBlownCount(0);
    setPatienceLoss(0);
    setTimeLeft(300);
    setStage('admit');
  };

  const formatTimer = (sec) => {
    const m = String(Math.floor(sec / 60)).padStart(2, '0');
    const s = String(sec % 60).padStart(2, '0');
    return `${m}:${s}`;
  };

  const planets = ['Venus', 'Mercury', 'Mars', 'Pluto'];

  return (
    <div
      style={styles.page}
      onMouseLeave={() => {
        if (stage === 'exam') {
          setCheatingAlert(true);
          setPatienceLoss((p) => p + 1);
          playSound('alarm', mutedRef.current);
        }
      }}
      onMouseEnter={() => setCheatingAlert(false)}
    >
      <style>{`
        @keyframes spinBlades {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes windBlowFar {
          0% { transform: translateX(0px) scaleX(1); opacity: 0.95; }
          100% { transform: translateX(-290px) scaleX(1.3); opacity: 0; }
        }
      `}</style>

      {/* Server Busy Freeze Overlay */}
      {isBuffering && (
        <div style={styles.bufferOverlay}>
          <div style={styles.bufferBox}>
            <strong>⏳ Non-Trustable Agency Server Busy...</strong>
            <p style={{ margin: '6px 0 0', fontSize: '13px' }}>
              Reconnecting to Tatkal Pariksha Database...
            </p>
          </div>
        </div>
      )}

      {/* Top Bar */}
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

      {/* Main Document Container */}
      <div style={styles.container}>
        <header style={styles.header}>
          <h1 style={styles.mainTitle}>SARKARI PARIKSHA</h1>
          <p style={styles.agencyTitle}>Non-Trustable Agency (NTA)</p>
          <div style={styles.emblem}>🏛️</div>
        </header>

        {/* Cumulative Layout Shift Trap Banner */}
        {layoutShiftBanner && stage === 'exam' && (
          <div style={styles.clsBanner}>
            📢 <strong>NTA BULLETIN:</strong> Server synchronization notice updated.
          </div>
        )}

        {/* Anti-Cheating Warning Banner */}
        {cheatingAlert && (
          <div style={styles.cheatBanner}>
            ⚠️ CHEATING DETECTED! Mouse left exam window.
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
                Verify & Start Pariksha
              </button>
            </div>
          </section>
        )}

        {/* ================= STAGE 2: LIVE EXAM (10 QUESTIONS) ================= */}
        {stage === 'exam' && (
          <section style={styles.boxSection}>
            <div style={styles.sectionHeaderTag}>LIVE EXAM — 10 QUESTIONS</div>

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
                  Reset Ball
                </button>
              </div>

              <div ref={q2ArenaRef} style={styles.boundarylessArena}>
                <div style={styles.complexReadout}>
                  {realVal} {imagVal >= 0 ? `+ ${imagVal}i` : `- ${Math.abs(imagVal)}i`}
                </div>

                <span style={styles.trackIcon}>🔊</span>
                <div style={styles.boundarylessTrackLine} />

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
                Q3. Enter the word <code>BHARAT</code> in the field below:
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

            {/* Q4: The Cramped Tiny Window (CSS Resize Trap) */}
            <div style={styles.questionBlock}>
              <p style={styles.qTitle}>
                Q4. Select the official currency of India:
              </p>
              <div style={styles.crampedWrapper}>
                <div style={styles.crampedBox}>
                  <span style={{ fontSize: '12px', color: '#777777', display: 'block', marginBottom: '26px' }}>
                    A bit cramped...
                  </span>
                  <div style={{ display: 'flex', gap: '10px', marginTop: '14px', paddingLeft: '110px' }}>
                    {['USD ($)', 'EUR (€)', 'INR (₹)', 'JPY (¥)'].map((curr) => {
                      const code = curr.split(' ')[0];
                      const active = q4Currency === code;
                      return (
                        <button
                          key={code}
                          type="button"
                          onClick={() => {
                            setQ4Currency(code);
                            playSound('tick', mutedRef.current, 740);
                          }}
                          style={{
                            ...styles.optionBtn,
                            backgroundColor: active ? '#111111' : '#efefef',
                            color: active ? '#ffffff' : '#111111',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {curr}
                        </button>
                      );
                    })}
                  </div>
                </div>
                {q4Currency && (
                  <span style={{ fontSize: '12px', color: '#333333' }}>
                    Selected: <strong>{q4Currency}</strong>
                  </span>
                )}
              </div>
            </div>

            <hr style={styles.thinHr} />

            {/* Q5: Stroop Color-Word Dodge Trap */}
            <div style={styles.questionBlock}>
              <p style={styles.qTitle}>
                Q5. Click the word whose <strong>text color</strong> matches its spelling:
              </p>
              <div style={styles.q1Row}>
                {stroopItems.map((item) => {
                  const isPicked = q5Selected?.id === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onMouseEnter={() => handleStroopHover(item)}
                      onClick={() => {
                        setQ5Selected(item);
                        playSound('tick', mutedRef.current, 780);
                      }}
                      style={{
                        ...styles.stroopBtn,
                        color: item.color,
                        borderColor: isPicked ? '#111111' : '#888888',
                        borderWidth: isPicked ? '2px' : '1px',
                      }}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <hr style={styles.thinHr} />

            {/* Q6: Broken 4-Box OTP Verification Trap (From Screenshot!) */}
            <div style={styles.questionBlock}>
              <p style={styles.qTitle}>
                Q6. Enter temporary OTP code <strong>6212</strong>:
              </p>
              <div style={{ fontSize: '12px', color: '#555555', marginBottom: '8px' }}>
                OTP Verification Code
              </div>
              <div style={styles.otpRow}>
                {otpBoxes.map((val, idx) => (
                  <input
                    key={idx}
                    type="text"
                    value={val}
                    onChange={(e) => handleOtpChange(idx, e.target.value)}
                    style={{
                      ...styles.otpBoxInput,
                      borderColor: idx === 0 ? '#a16207' : '#3b82f6',
                    }}
                  />
                ))}
              </div>
              <button
                type="button"
                disabled={!isOtpProperlySplit}
                onClick={() => {
                  setOtpConfirmed(true);
                  playSound('success', mutedRef.current);
                }}
                style={{
                  ...styles.otpConfirmBtn,
                  backgroundColor: isOtpProperlySplit ? '#efefef' : '#f3f4f6',
                  color: isOtpProperlySplit ? '#111111' : '#9ca3af',
                  borderColor: isOtpProperlySplit ? '#111111' : '#d1d5db',
                  cursor: isOtpProperlySplit ? 'pointer' : 'not-allowed',
                }}
              >
                {otpConfirmed ? 'Confirmed ✓' : 'He confirms'}
              </button>
            </div>

            <hr style={styles.thinHr} />

            {/* Q7: Reverse-Scroll Math Selector (15 x 6 = 90) */}
            <div style={styles.questionBlock}>
              <p style={styles.qTitle}>
                Q7. Calculate <strong>15 × 6</strong> using your mouse wheel inside the box:
              </p>
              <div onWheel={handleQ7Wheel} style={styles.scrollMathBox}>
                <span style={{ fontSize: '20px', fontWeight: 700 }}>{q7ScrollVal}</span>
              </div>
            </div>

            <hr style={styles.thinHr} />

            {/* Q8: Orbiting Moving Radio Bubbles ("Mercury") */}
            <div style={styles.questionBlock}>
              <p style={styles.qTitle}>
                Q8. Select the planet closest to the Sun:
              </p>
              <div style={styles.orbitArena}>
                {planets.map((planet, idx) => {
                  const angle = orbitAngle + (idx * Math.PI) / 2;
                  const rx = 140;
                  const ry = 32;
                  const x = Math.cos(angle) * rx;
                  const y = Math.sin(angle) * ry;
                  return (
                    <label
                      key={planet}
                      style={{
                        ...styles.orbitLabel,
                        transform: `translate(${x}px, ${y}px)`,
                      }}
                    >
                      <input
                        type="radio"
                        name="q8_planet"
                        checked={q8Planet === planet}
                        onChange={() => {
                          setQ8Planet(planet);
                          playSound('tick', mutedRef.current, 700);
                        }}
                      />
                      <span>{planet}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            <hr style={styles.thinHr} />

            {/* Q9: Self-Unchecking Terms Checkbox */}
            <div style={styles.questionBlock}>
              <p style={styles.qTitle}>
                Q9. Mandatory Declaration:
              </p>
              <label style={styles.checkboxRow}>
                <input
                  type="checkbox"
                  checked={q9Checked}
                  onChange={(e) => {
                    setQ9Checked(e.target.checked);
                    playSound('tick', mutedRef.current, 650);
                  }}
                />
                <span>I agree to surrender my mental peace to the Non-Trustable Agency.</span>
              </label>
            </div>

            <hr style={styles.thinHr} />

            {/* Q10: Tilting Seesaw Emergency Number Slider (112) */}
            <div style={styles.questionBlock}>
              <p style={styles.qTitle}>
                Q10. Balance the slider at India's national emergency number (<strong>112</strong>): <strong>{q10Val}</strong>
              </p>
              <div
                style={{
                  padding: '14px 10px',
                  transform: `rotate(${q10Tilt}deg)`,
                  transition: 'transform 0.12s linear',
                }}
              >
                <input
                  type="range"
                  min="0"
                  max="999"
                  value={q10Val}
                  onChange={(e) => setQ10Val(Number(e.target.value))}
                  style={{ width: '100%', accentColor: '#2563eb', cursor: 'pointer' }}
                />
              </div>
            </div>

            <hr style={styles.thinHr} />

            {/* FINAL SUBMIT — SUPER-CHARGED BLUE WIND TABLE FAN TUNNEL */}
            {examError && <div style={styles.errorBanner}>{examError}</div>}
            <div
              ref={windZoneRef}
              onMouseMove={handleWindZoneMouseMove}
              onMouseLeave={() => setGhostCursor(null)}
              style={styles.windTunnelArena}
            >
              {fanOn && ghostCursor && (
                <div
                  style={{
                    position: 'absolute',
                    left: `${ghostCursor.x}px`,
                    top: `${ghostCursor.y}px`,
                    fontSize: '20px',
                    pointerEvents: 'none',
                    transition: 'left 0.15s ease-out',
                    zIndex: 6,
                  }}
                >
                  ↖️💨
                </div>
              )}

              {/* Submit Button Blown Far Left by Heavy Wind */}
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

              {/* Heavy Blue Animated Wind Streams */}
              {fanOn && (
                <div style={styles.windStreams}>
                  <span style={{ ...styles.windLine, animationDelay: '0s' }}>〰️〰️〰️</span>
                  <span style={{ ...styles.windLine, animationDelay: '0.18s' }}>━━━━━━━━</span>
                  <span style={{ ...styles.windLine, animationDelay: '0.32s' }}>〰️〰️〰️</span>
                  <span style={{ ...styles.windLine, animationDelay: '0.48s' }}>━━━━━━━</span>
                  <span style={{ ...styles.windLine, animationDelay: '0.62s' }}>〰️〰️〰️</span>
                  <span style={{ ...styles.windLine, animationDelay: '0.78s' }}>━━━━━━━━</span>
                </div>
              )}

              <div style={styles.tableFanUnit}>
                <div style={styles.fanCage}>
                  <div
                    style={{
                      ...styles.fanBlades,
                      animation: fanOn ? 'spinBlades 0.1s linear infinite' : 'none',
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
                  {fanOn ? 'ON' : 'OFF'}
                </button>
              </div>
            </div>
          </section>
        )}

        {/* ================= STAGE 2.5: WHITE-ON-WHITE SCRATCH REVEAL (99.99999999999999%) ================= */}
        {stage === 'scratch_result' && (
          <section style={styles.boxSection}>
            <div style={styles.sectionHeaderTag}>COMPILING RESULT</div>
            <div style={{ textAlign: 'center', padding: '14px 10px' }}>
              <p style={{ fontSize: '18px', fontWeight: 700, marginBottom: '6px' }}>
                99.99999999999999%
              </p>
              <p style={{ fontSize: '13px', color: '#555555', marginBottom: '12px' }}>
                White on White
              </p>

              <div style={styles.scratchWrapper}>
                <canvas
                  ref={scratchCanvasRef}
                  width={440}
                  height={140}
                  onMouseDown={() => {
                    isScratching.current = true;
                  }}
                  onMouseMove={handleScratchMove}
                  onMouseUp={() => {
                    isScratching.current = false;
                  }}
                  onMouseLeave={() => {
                    isScratching.current = false;
                  }}
                  style={styles.scratchCanvas}
                />

                <button
                  type="button"
                  onClick={() => {
                    if (scratchStrokes < 18) return;
                    playSound('success', mutedRef.current);
                    setStage('result');
                  }}
                  style={{
                    ...styles.whiteOnWhiteBtn,
                    cursor: scratchStrokes >= 18 ? 'pointer' : 'default',
                  }}
                >
                  View Marksheet
                </button>
              </div>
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
                  <td style={styles.td}>Disaster Questions (Q1–Q10)</td>
                  <td style={styles.td}>10</td>
                  <td style={styles.td}>{finalScore}</td>
                </tr>
                <tr>
                  <td style={styles.td}>Mouse Cursor Patience</td>
                  <td style={styles.td}>5</td>
                  <td style={styles.td}>{Math.max(0, 5 - patienceLoss)}</td>
                </tr>
                <tr>
                  <td style={styles.td}><strong>Total Aggregate</strong></td>
                  <td style={styles.td}><strong>15</strong></td>
                  <td style={styles.td}>
                    <strong>{finalScore + Math.max(0, 5 - patienceLoss)} / 15</strong>
                  </td>
                </tr>
              </tbody>
            </table>

            <div style={styles.verdictBox}>
              <strong>Final Verdict:</strong>{' '}
              {finalScore >= 5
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
  stroopBtn: {
    backgroundColor: '#efefef',
    borderStyle: 'solid',
    borderRadius: '2px',
    padding: '7px 18px',
    fontSize: '14px',
    fontWeight: 800,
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
    userSelect: 'text',
    background: 'transparent',
  },
  crampedWrapper: {
    display: 'flex',
    alignItems: 'flex-end',
    gap: '14px',
    flexWrap: 'wrap',
  },
  crampedBox: {
    width: '115px',
    height: '36px',
    maxWidth: '100%',
    maxHeight: '110px',
    border: '1.5px solid #888888',
    backgroundColor: '#fafafa',
    padding: '6px 8px',
    overflow: 'hidden',
    resize: 'both',
  },
  otpRow: {
    display: 'flex',
    gap: '10px',
    marginBottom: '12px',
  },
  otpBoxInput: {
    width: '48px',
    height: '48px',
    border: '2px solid #3b82f6',
    borderRadius: '6px',
    textAlign: 'center',
    fontSize: '16px',
    fontWeight: 600,
    outline: 'none',
    backgroundColor: '#ffffff',
    userSelect: 'text',
  },
  otpConfirmBtn: {
    border: '1px solid #d1d5db',
    borderRadius: '4px',
    padding: '8px 22px',
    fontSize: '13px',
    fontWeight: 600,
  },
  scrollMathBox: {
    width: '140px',
    height: '48px',
    border: '1.5px solid #888888',
    backgroundColor: '#fafafa',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    cursor: 'ns-resize',
  },
  orbitArena: {
    position: 'relative',
    width: '100%',
    height: '105px',
    border: '1px solid #cccccc',
    backgroundColor: '#fafafa',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  orbitLabel: {
    position: 'absolute',
    display: 'inline-flex',
    alignItems: 'center',
    gap: '5px',
    fontSize: '13px',
    fontWeight: 600,
    cursor: 'pointer',
    backgroundColor: '#ffffff',
    padding: '2px 6px',
    border: '1px solid #cccccc',
  },
  checkboxRow: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '8px',
    fontSize: '14px',
    cursor: 'pointer',
  },
  windTunnelArena: {
    position: 'relative',
    width: '100%',
    height: '125px',
    marginTop: '18px',
    border: '1px dashed #888888',
    backgroundColor: '#fafafa',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingRight: '170px',
    boxSizing: 'border-box',
    overflow: 'hidden',
  },
  windStreams: {
    position: 'absolute',
    right: '90px',
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
    pointerEvents: 'none',
    color: '#2563eb',
    fontSize: '16px',
    fontWeight: 700,
  },
  windLine: {
    display: 'inline-block',
    animation: 'windBlowFar 0.85s linear infinite',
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
    width: '58px',
    height: '58px',
    borderRadius: '50%',
    border: '2px solid #333333',
    backgroundColor: '#ffffff',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
  },
  fanBlades: {
    position: 'relative',
    width: '48px',
    height: '48px',
  },
  bladeVertical: {
    position: 'absolute',
    left: '21px',
    top: '2px',
    width: '6px',
    height: '44px',
    backgroundColor: '#2563eb',
    borderRadius: '3px',
  },
  bladeHorizontal: {
    position: 'absolute',
    left: '2px',
    top: '21px',
    width: '44px',
    height: '6px',
    backgroundColor: '#2563eb',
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
    padding: '2px 8px',
    cursor: 'pointer',
  },
  scratchWrapper: {
    position: 'relative',
    width: '440px',
    maxWidth: '100%',
    height: '140px',
    margin: '0 auto',
    border: '1px solid #cccccc',
    backgroundColor: '#ffffff',
  },
  scratchCanvas: {
    display: 'block',
    width: '100%',
    height: '100%',
    cursor: 'crosshair',
  },
  whiteOnWhiteBtn: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    backgroundColor: 'transparent',
    border: '1.5px solid #ffffff',
    color: '#ffffff',
    padding: '8px 22px',
    fontSize: '15px',
    fontWeight: 700,
    zIndex: 3,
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
    transition: 'transform 0.25s cubic-bezier(0.2, 1.3, 0.4, 1)',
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