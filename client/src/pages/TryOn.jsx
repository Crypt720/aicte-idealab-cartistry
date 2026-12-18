import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Camera,
  Download,
  Eye,
  EyeOff,
  Image as ImageIcon,
  Send,
  Sliders,
  Sparkles,
  Upload,
  VideoOff,
} from 'lucide-react';
import { getSarees } from '../services/sareeService';
import { FALLBACK_SAREES, formatINR } from '../data/mockSarees';
import { FALLBACK_CUSTOMIZER_OPTIONS } from '../data/customizerOptions';
import { useEnquiry } from '../context/EnquiryContext';
import {
  extractBodyAnchors,
  getFallbackAnchors,
  getPoseLandmarker,
  renderSareeOverlay,
  smoothAnchors,
} from '../utils/poseDrapeEngine';
import { Button } from '../components/ui/Button';
import { GlassPanel } from '../components/ui/GlassPanel';
import { Badge } from '../components/ui/Badge';
import { Loader } from '../components/ui/Loader';

const STUDIO_PORTRAITS = [
  { id: 'courtyard', label: 'Studio Portrait I', src: '/images/hero-wine-katan.jpg' },
  { id: 'atelier-wall', label: 'Studio Portrait II', src: '/images/ivory-organza.jpg' },
];

export function TryOn() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { addEnquiryItem, showToast } = useEnquiry();

  const initialMode = searchParams.get('mode') === 'upload' ? 'upload' : 'demo';
  const [mode, setMode] = useState(initialMode); // 'camera' | 'upload' | 'demo'
  const [sarees, setSarees] = useState(FALLBACK_SAREES);
  const [selectedSlug, setSelectedSlug] = useState(
    searchParams.get('saree') || FALLBACK_SAREES[0].slug
  );

  // Active style overlay (can come from selected saree or customizer params)
  const [colourHex, setColourHex] = useState(
    searchParams.get('colour') || FALLBACK_SAREES[0].colourHex
  );
  const [borderHex, setBorderHex] = useState(
    searchParams.get('border') || FALLBACK_SAREES[0].borderHex
  );
  const [opacity, setOpacity] = useState(0.86);
  const [scale, setScale] = useState(1.0);
  const [verticalOffset, setVerticalOffset] = useState(0);
  const [palluShoulder, setPalluShoulder] = useState('left');
  const [showLandmarks, setShowLandmarks] = useState(true);

  const [demoPortrait, setDemoPortrait] = useState(STUDIO_PORTRAITS[0].src);
  const [uploadedUrl, setUploadedUrl] = useState('');
  const [poseStatus, setPoseStatus] = useState('Initializing MediaPipe Pose...');
  const [detecting, setDetecting] = useState(false);
  const [cameraError, setCameraError] = useState('');

  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const fileInputRef = useRef(null);
  const streamRef = useRef(null);
  const rafRef = useRef(null);
  const smoothedAnchorsRef = useRef(null);
  const staticAnchorsRef = useRef(null);
  const staticImageRef = useRef(null);

  const activeSaree = useMemo(
    () => sarees.find((s) => s.slug === selectedSlug) || sarees[0],
    [sarees, selectedSlug]
  );

  const styleConfig = useMemo(
    () => ({
      colourHex,
      borderHex,
      opacity,
      scale,
      verticalOffset,
      palluShoulder,
      showLandmarks,
    }),
    [colourHex, borderHex, opacity, scale, verticalOffset, palluShoulder, showLandmarks]
  );

  // Load catalog
  useEffect(() => {
    getSarees()
      .then((res) => {
        if (res.items?.length) setSarees(res.items);
      })
      .catch(() => {});
  }, []);

  // Sync preset if navigated from product card or customizer
  useEffect(() => {
    const custom = searchParams.get('custom');
    const sareeParam = searchParams.get('saree');
    if (custom === '1') {
      if (searchParams.get('colour')) setColourHex(searchParams.get('colour'));
      if (searchParams.get('border')) setBorderHex(searchParams.get('border'));
      return;
    }
    if (sareeParam) {
      const match = sarees.find((s) => s.slug === sareeParam);
      if (match) {
        setSelectedSlug(match.slug);
        setColourHex(match.colourHex);
        setBorderHex(match.borderHex || '#B99A69');
      }
    }
  }, [searchParams, sarees]);

  const stopCamera = useCallback(() => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  }, []);

  // Draw static photo + saree overlay whenever image or style tweaks change
  const redrawStaticCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    const img = staticImageRef.current;
    if (!canvas || !img) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;

    ctx.clearRect(0, 0, w, h);

    // Cover-crop draw into 3:4 canvas
    const imgRatio = img.naturalWidth / img.naturalHeight;
    const canvasRatio = w / h;
    let sx = 0;
    let sy = 0;
    let sw = img.naturalWidth;
    let sh = img.naturalHeight;
    if (imgRatio > canvasRatio) {
      sw = img.naturalHeight * canvasRatio;
      sx = (img.naturalWidth - sw) / 2;
    } else {
      sh = img.naturalWidth / canvasRatio;
      sy = 0;
    }
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, w, h);

    const anchors = staticAnchorsRef.current || getFallbackAnchors(w, h);
    renderSareeOverlay(ctx, anchors, w, h, styleConfig);
  }, [styleConfig]);

  // Run MediaPipe Pose detection on static photo (upload or studio demo)
  const analyzeStaticImage = useCallback(
    async (src) => {
      if (!src) return;
      setDetecting(true);
      setPoseStatus('Detecting shoulder & hip landmarks...');
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = async () => {
        staticImageRef.current = img;
        const canvas = canvasRef.current;
        if (!canvas) return;
        canvas.width = 600;
        canvas.height = 800;

        // First draw base image cleanly
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

        try {
          const landmarker = await getPoseLandmarker('IMAGE');
          const result = landmarker.detect(canvas);
          if (result?.landmarks?.[0]) {
            staticAnchorsRef.current = extractBodyAnchors(
              result.landmarks[0],
              canvas.width,
              canvas.height
            );
            setPoseStatus('Pose locked · Shoulders & hips tracked');
          } else {
            staticAnchorsRef.current = getFallbackAnchors(canvas.width, canvas.height);
            setPoseStatus('Pose approximated · Adjust sliders to refine fit');
          }
        } catch {
          staticAnchorsRef.current = getFallbackAnchors(canvas.width, canvas.height);
          setPoseStatus('Offline pose fit active · Adjust sliders to refine');
        } finally {
          setDetecting(false);
          redrawStaticCanvas();
        }
      };
      img.src = src;
    },
    [redrawStaticCanvas]
  );

  // Re-render static canvas immediately when user changes saree/colour/sliders
  useEffect(() => {
    if (mode !== 'camera' && staticImageRef.current) {
      redrawStaticCanvas();
    }
  }, [mode, redrawStaticCanvas]);

  // Mode lifecycle management
  useEffect(() => {
    setCameraError('');
    if (mode === 'demo') {
      stopCamera();
      analyzeStaticImage(demoPortrait);
      return;
    }
    if (mode === 'upload') {
      stopCamera();
      if (uploadedUrl) {
        analyzeStaticImage(uploadedUrl);
      } else {
        setPoseStatus('Upload a full or three-quarter portrait photo');
      }
      return;
    }

    // Camera Mode
    let cancelled = false;
    let lastVideoTime = -1;
    let landmarker = null;

    async function startCameraAndTrack() {
      setDetecting(true);
      setPoseStatus('Starting camera & MediaPipe Pose...');
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'user', width: { ideal: 720 }, height: { ideal: 960 } },
          audio: false,
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        const video = videoRef.current;
        if (!video) return;
        video.srcObject = stream;
        await video.play();

        try {
          landmarker = await getPoseLandmarker('VIDEO');
          setPoseStatus('Live AI Pose Tracking Active');
        } catch {
          setPoseStatus('Camera active · Using guided fit');
        }
        setDetecting(false);

        const renderFrame = () => {
          if (cancelled) return;
          const v = videoRef.current;
          const c = canvasRef.current;
          if (v && c && v.readyState >= 2) {
            if (c.width !== v.videoWidth || c.height !== v.videoHeight) {
              c.width = v.videoWidth || 600;
              c.height = v.videoHeight || 800;
            }
            const ctx = c.getContext('2d');
            ctx.save();
            // Mirror live selfie view cleanly
            ctx.scale(-1, 1);
            ctx.drawImage(v, -c.width, 0, c.width, c.height);
            ctx.restore();

            if (landmarker && v.currentTime !== lastVideoTime) {
              lastVideoTime = v.currentTime;
              try {
                const res = landmarker.detectForVideo(v, performance.now());
                if (res?.landmarks?.[0]) {
                  const raw = extractBodyAnchors(res.landmarks[0], c.width, c.height);
                  // Mirror X coordinates to match mirrored selfie canvas
                  const mirrored = {
                    leftShoulder: { ...raw.leftShoulder, x: c.width - raw.leftShoulder.x },
                    rightShoulder: { ...raw.rightShoulder, x: c.width - raw.rightShoulder.x },
                    leftHip: { ...raw.leftHip, x: c.width - raw.leftHip.x },
                    rightHip: { ...raw.rightHip, x: c.width - raw.rightHip.x },
                    leftKnee: raw.leftKnee ? { ...raw.leftKnee, x: c.width - raw.leftKnee.x } : null,
                    rightKnee: raw.rightKnee ? { ...raw.rightKnee, x: c.width - raw.rightKnee.x } : null,
                  };
                  smoothedAnchorsRef.current = smoothAnchors(smoothedAnchorsRef.current, mirrored);
                }
              } catch {
                // Keep previous smoothed anchors
              }
            }

            const activeAnchors =
              smoothedAnchorsRef.current || getFallbackAnchors(c.width, c.height);
            renderSareeOverlay(ctx, activeAnchors, c.width, c.height, styleConfigRef.current);
          }
          rafRef.current = requestAnimationFrame(renderFrame);
        };

        rafRef.current = requestAnimationFrame(renderFrame);
      } catch (err) {
        setDetecting(false);
        setCameraError(
          err?.name === 'NotAllowedError'
            ? 'Camera permission was declined. You can upload a photo or test with a Studio Portrait instead.'
            : 'Camera unavailable on this device. Upload a photo or use Studio Portrait mode.'
        );
        setPoseStatus('Camera unavailable');
      }
    }

    startCameraAndTrack();
    return () => {
      cancelled = true;
      stopCamera();
    };
  }, [mode, demoPortrait, uploadedUrl, analyzeStaticImage, stopCamera]);

  // Keep latest styleConfig accessible inside live camera requestAnimationFrame loop
  const styleConfigRef = useRef(styleConfig);
  useEffect(() => {
    styleConfigRef.current = styleConfig;
  }, [styleConfig]);

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setUploadedUrl(url);
    setMode('upload');
  };

  const handleSelectSaree = (saree) => {
    setSelectedSlug(saree.slug);
    setColourHex(saree.colourHex);
    setBorderHex(saree.borderHex || '#B99A69');
  };

  const handleDownloadSnapshot = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = `cartistry-tryon-${activeSaree.slug}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
    showToast('Try-On snapshot saved');
  };

  const handleSendToEnquiry = () => {
    addEnquiryItem({
      sareeSlug: activeSaree.slug,
      title: `${activeSaree.title} (AR Try-On Look)`,
      isCustomized: true,
      specifications: {
        fabric: activeSaree.fabric,
        colour: colourHex,
        colourHex,
        border: `Zari (${borderHex})`,
        pallu: palluShoulder === 'left' ? 'Left Shoulder Nivi Drape' : 'Right Shoulder Seedha Drape',
        blouse: activeSaree.blouseRecommendation?.style,
      },
      estimatedPrice: activeSaree.price,
      notes: 'Previewed via Cartistry AI Pose AR Try-On.',
    });
    navigate('/enquiry');
  };

  return (
    <div className="container section-space" style={{ paddingTop: 'clamp(1.75rem, 4vw, 3rem)' }}>
      {/* Header */}
      <div className="reveal-up" style={{ marginBottom: '2rem' }}>
        <span className="eyebrow">MediaPipe Pose AR Atelier</span>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'flex-end',
            justifyContent: 'space-between',
            gap: '1rem',
            marginTop: '0.75rem',
          }}
        >
          <div>
            <h1 style={{ fontSize: 'var(--text-3xl)' }}>
              Virtual <em>drape</em> on your silhouette.
            </h1>
            <p style={{ marginTop: '0.45rem', color: 'var(--text-secondary)', fontSize: 'var(--text-sm)', maxWidth: '38rem' }}>
              Detects shoulder and hip landmarks via MediaPipe Pose to position the saree body, pleats, border, and diagonal pallu—live on your camera, uploaded photo, or studio portrait.
            </p>
          </div>

          <div className="tab-strip" role="tablist" aria-label="Try-on input source">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'camera'}
              className={`tab-pill ${mode === 'camera' ? 'is-active' : ''}`}
              onClick={() => setMode('camera')}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                <Camera size={14} />
                <span>Live Camera</span>
              </span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'upload'}
              className={`tab-pill ${mode === 'upload' ? 'is-active' : ''}`}
              onClick={() => {
                setMode('upload');
                if (!uploadedUrl) fileInputRef.current?.click();
              }}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                <Upload size={14} />
                <span>Upload Photo</span>
              </span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'demo'}
              className={`tab-pill ${mode === 'demo' ? 'is-active' : ''}`}
              onClick={() => setMode('demo')}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                <ImageIcon size={14} />
                <span>Studio Portrait</span>
              </span>
            </button>
          </div>
        </div>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handlePhotoUpload}
        style={{ display: 'none' }}
      />

      <div className="tryon-grid">
        {/* Left: Interactive Try-On Canvas Stage */}
        <div className="reveal-soft">
          <div className="tryon-stage">
            <video
              ref={videoRef}
              playsInline
              muted
              className="tryon-video is-mirrored"
              style={{ display: mode === 'camera' ? 'block' : 'none', opacity: 0 }}
            />
            <canvas ref={canvasRef} className="tryon-canvas" />

            <div className="tryon-overlay-top">
              <Badge variant="glass">
                <span className={`tryon-status-dot ${mode === 'camera' && !cameraError ? 'is-live' : ''}`} />
                <span>{poseStatus}</span>
              </Badge>

              <Button
                variant="glass"
                size="sm"
                onClick={() => setShowLandmarks((v) => !v)}
                aria-label="Toggle shoulder and hip tracking guides"
              >
                {showLandmarks ? <Eye size={14} /> : <EyeOff size={14} />}
                <span>{showLandmarks ? 'Hide Guides' : 'Show Guides'}</span>
              </Button>
            </div>

            {detecting && (
              <GlassPanel style={{ position: 'relative', zIndex: 5, padding: '0.9rem 1.3rem', borderRadius: 'var(--radius-pill)' }}>
                <Loader label="Calibrating MediaPipe Pose..." />
              </GlassPanel>
            )}

            {mode === 'upload' && !uploadedUrl && (
              <GlassPanel style={{ position: 'relative', zIndex: 5, padding: '2rem', borderRadius: 'var(--radius-md)', textAlign: 'center', maxWidth: '22rem' }}>
                <Upload size={26} style={{ marginInline: 'auto', color: 'var(--color-wine)' }} />
                <h3 style={{ fontSize: '1.5rem', marginTop: '0.75rem' }}>Upload your photo</h3>
                <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)', marginTop: '0.35rem' }}>
                  Front-facing portrait with visible shoulders and hips gives the cleanest drape alignment.
                </p>
                <Button
                  variant="wine"
                  size="md"
                  onClick={() => fileInputRef.current?.click()}
                  style={{ marginTop: '1rem' }}
                >
                  Choose Image
                </Button>
              </GlassPanel>
            )}

            {mode === 'camera' && cameraError && (
              <GlassPanel style={{ position: 'relative', zIndex: 5, padding: '2rem', borderRadius: 'var(--radius-md)', textAlign: 'center', maxWidth: '24rem' }}>
                <VideoOff size={26} style={{ marginInline: 'auto', color: 'var(--color-wine)' }} />
                <h3 style={{ fontSize: '1.45rem', marginTop: '0.75rem' }}>Camera unavailable</h3>
                <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)', marginTop: '0.4rem' }}>
                  {cameraError}
                </p>
                <div style={{ display: 'flex', gap: '0.6rem', justifyContent: 'center', marginTop: '1.1rem', flexWrap: 'wrap' }}>
                  <Button variant="wine" size="sm" onClick={() => fileInputRef.current?.click()}>
                    Upload Photo
                  </Button>
                  <Button variant="sand" size="sm" onClick={() => setMode('demo')}>
                    Studio Portrait
                  </Button>
                </div>
              </GlassPanel>
            )}

            <div className="tryon-overlay-bottom">
              {mode === 'demo' && (
                <div style={{ display: 'flex', gap: '0.45rem' }}>
                  {STUDIO_PORTRAITS.map((p) => (
                    <Button
                      key={p.id}
                      variant={demoPortrait === p.src ? 'wine' : 'glass'}
                      size="sm"
                      onClick={() => setDemoPortrait(p.src)}
                    >
                      {p.label}
                    </Button>
                  ))}
                </div>
              )}

              {mode === 'upload' && uploadedUrl && (
                <Button variant="glass" size="sm" onClick={() => fileInputRef.current?.click()}>
                  <Upload size={14} />
                  <span>Change Photo</span>
                </Button>
              )}

              <Button variant="glass" size="sm" onClick={handleDownloadSnapshot}>
                <Download size={14} />
                <span>Save Look</span>
              </Button>
            </div>
          </div>
        </div>

        {/* Right: Interactive Saree Previews & Simple Customization Controls */}
        <div className="reveal-up stagger-1" style={{ display: 'flex', flexDirection: 'column', gap: '1.35rem' }}>
          {/* Saree Picker */}
          <GlassPanel style={{ padding: '1.35rem', borderRadius: 'var(--radius-md)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.85rem' }}>
              <h2 style={{ fontSize: 'var(--text-lg)' }}>Choose Saree Drape</h2>
              <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
                {formatINR(activeSaree.price)}
              </span>
            </div>

            <div className="tryon-saree-strip">
              {sarees.map((s) => (
                <button
                  key={s.slug}
                  type="button"
                  className={`tryon-saree-chip ${selectedSlug === s.slug ? 'is-selected' : ''}`}
                  onClick={() => handleSelectSaree(s)}
                >
                  <div className="tryon-saree-chip-thumb">
                    <img src={s.images.primary} alt={s.title} loading="lazy" />
                  </div>
                  <div style={{ fontSize: '0.72rem', fontWeight: 500, marginTop: '0.45rem', lineHeight: 1.2 }}>
                    {s.title}
                  </div>
                  <div style={{ fontSize: '0.66rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>
                    {s.fabric}
                  </div>
                </button>
              ))}
            </div>
          </GlassPanel>

          {/* Quick Colour & Border Tweaks */}
          <GlassPanel style={{ padding: '1.35rem', borderRadius: 'var(--radius-md)' }}>
            <h3 style={{ fontSize: 'var(--text-lg)', marginBottom: '0.85rem' }}>
              Instant Colour &amp; Drape Controls
            </h3>

            <div>
              <span className="field-label">Body Colourway</span>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.55rem' }}>
                {FALLBACK_CUSTOMIZER_OPTIONS.colours.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    title={c.name}
                    aria-label={c.name}
                    onClick={() => setColourHex(c.hex)}
                    style={{
                      width: 30,
                      height: 30,
                      borderRadius: '50%',
                      backgroundColor: c.hex,
                      border:
                        colourHex.toLowerCase() === c.hex.toLowerCase()
                          ? '2.5px solid var(--color-wine)'
                          : '1px solid rgba(41,35,33,0.22)',
                      boxShadow:
                        colourHex.toLowerCase() === c.hex.toLowerCase()
                          ? '0 0 0 2px var(--color-ivory), 0 0 0 4px var(--color-wine)'
                          : 'none',
                      cursor: 'pointer',
                      transition: 'transform 180ms var(--ease-spring)',
                    }}
                  />
                ))}
              </div>
            </div>

            <div style={{ marginTop: '1.15rem' }}>
              <span className="field-label">Pallu Shoulder Style</span>
              <div style={{ display: 'flex', gap: '0.6rem' }}>
                <button
                  type="button"
                  className={`tab-pill ${palluShoulder === 'left' ? 'is-active' : ''}`}
                  onClick={() => setPalluShoulder('left')}
                  style={{ flex: 1 }}
                >
                  Left Shoulder (Nivi)
                </button>
                <button
                  type="button"
                  className={`tab-pill ${palluShoulder === 'right' ? 'is-active' : ''}`}
                  onClick={() => setPalluShoulder('right')}
                  style={{ flex: 1 }}
                >
                  Right Shoulder (Seedha)
                </button>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginTop: '1.15rem' }}>
              <div>
                <label htmlFor="tryon-opacity" className="field-label">
                  Fabric Sheer Blend ({Math.round(opacity * 100)}%)
                </label>
                <input
                  id="tryon-opacity"
                  type="range"
                  min="0.6"
                  max="0.96"
                  step="0.02"
                  value={opacity}
                  onChange={(e) => setOpacity(Number(e.target.value))}
                  className="tryon-range"
                />
              </div>

              <div>
                <label htmlFor="tryon-scale" className="field-label">
                  Drape Width ({Math.round(scale * 100)}%)
                </label>
                <input
                  id="tryon-scale"
                  type="range"
                  min="0.82"
                  max="1.22"
                  step="0.02"
                  value={scale}
                  onChange={(e) => setScale(Number(e.target.value))}
                  className="tryon-range"
                />
              </div>
            </div>

            <div style={{ marginTop: '0.85rem' }}>
              <label htmlFor="tryon-offset" className="field-label">
                Vertical Waist Alignment ({verticalOffset > 0 ? `+${verticalOffset}` : verticalOffset}px)
              </label>
              <input
                id="tryon-offset"
                type="range"
                min="-40"
                max="40"
                step="2"
                value={verticalOffset}
                onChange={(e) => setVerticalOffset(Number(e.target.value))}
                className="tryon-range"
              />
            </div>
          </GlassPanel>

          {/* Actions */}
          <GlassPanel tone="sand" style={{ padding: '1.35rem', borderRadius: 'var(--radius-md)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
              <Sparkles size={16} style={{ color: 'var(--color-wine)' }} />
              <span style={{ fontWeight: 500, fontSize: 'var(--text-sm)' }}>
                Love how this tone complements you?
              </span>
            </div>
            <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)', marginBottom: '1rem' }}>
              Send this exact colour &amp; drape specification to the shopkeeper or refine the border and blouse further in 2D.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
              <Button variant="wine" size="md" onClick={handleSendToEnquiry} style={{ flex: 1 }}>
                <Send size={15} />
                <span>Send Look to Enquiry</span>
              </Button>
              <Button
                to={`/customizer?preset=${activeSaree.slug}`}
                variant="glass"
                size="md"
              >
                <Sliders size={15} />
                <span>Fine-Tune in 2D</span>
              </Button>
            </div>
          </GlassPanel>
        </div>
      </div>
    </div>
  );
}
