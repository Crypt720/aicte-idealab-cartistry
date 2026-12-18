import { FilesetResolver, PoseLandmarker } from '@mediapipe/tasks-vision';

const WASM_ROOT =
  'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.18/wasm';
const MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task';

let imageLandmarkerPromise = null;
let videoLandmarkerPromise = null;

/**
 * Lazily initializes and caches the MediaPipe PoseLandmarker for the requested running mode.
 */
export async function getPoseLandmarker(runningMode = 'IMAGE') {
  if (runningMode === 'VIDEO') {
    if (!videoLandmarkerPromise) {
      videoLandmarkerPromise = (async () => {
        const vision = await FilesetResolver.forVisionTasks(WASM_ROOT);
        return PoseLandmarker.createFromOptions(vision, {
          baseOptions: { modelAssetPath: MODEL_URL, delegate: 'GPU' },
          runningMode: 'VIDEO',
          numPoses: 1,
          minPoseDetectionConfidence: 0.45,
          minPosePresenceConfidence: 0.45,
          minTrackingConfidence: 0.45,
        });
      })().catch((err) => {
        videoLandmarkerPromise = null;
        throw err;
      });
    }
    return videoLandmarkerPromise;
  }

  if (!imageLandmarkerPromise) {
    imageLandmarkerPromise = (async () => {
      const vision = await FilesetResolver.forVisionTasks(WASM_ROOT);
      return PoseLandmarker.createFromOptions(vision, {
        baseOptions: { modelAssetPath: MODEL_URL, delegate: 'GPU' },
        runningMode: 'IMAGE',
        numPoses: 1,
        minPoseDetectionConfidence: 0.4,
      });
    })().catch((err) => {
      imageLandmarkerPromise = null;
      throw err;
    });
  }
  return imageLandmarkerPromise;
}

/**
 * Extracts key anatomical anchors (shoulders, hips, knees) in pixel coordinates.
 */
export function extractBodyAnchors(landmarks, width, height) {
  if (!landmarks || landmarks.length < 25) return null;

  const pt = (idx) => {
    const lm = landmarks[idx];
    return {
      x: lm.x * width,
      y: lm.y * height,
      visibility: lm.visibility ?? 1,
    };
  };

  const leftShoulder = pt(11);
  const rightShoulder = pt(12);
  const leftHip = pt(23);
  const rightHip = pt(24);
  const leftKnee = landmarks[25] ? pt(25) : null;
  const rightKnee = landmarks[26] ? pt(26) : null;

  return {
    leftShoulder,
    rightShoulder,
    leftHip,
    rightHip,
    leftKnee,
    rightKnee,
  };
}

/**
 * Provides balanced fallback anchors when a person is partially framed or offline.
 */
export function getFallbackAnchors(width, height) {
  return {
    leftShoulder: { x: width * 0.61, y: height * 0.27, visibility: 0.5 },
    rightShoulder: { x: width * 0.39, y: height * 0.27, visibility: 0.5 },
    leftHip: { x: width * 0.59, y: height * 0.52, visibility: 0.5 },
    rightHip: { x: width * 0.41, y: height * 0.52, visibility: 0.5 },
    leftKnee: { x: width * 0.58, y: height * 0.74, visibility: 0.4 },
    rightKnee: { x: width * 0.42, y: height * 0.74, visibility: 0.4 },
  };
}

/**
 * Exponential smoothing for live video landmark stability.
 */
export function smoothAnchors(prev, next, alpha = 0.38) {
  if (!prev) return next;
  const blend = (a, b) => ({
    x: a.x + (b.x - a.x) * alpha,
    y: a.y + (b.y - a.y) * alpha,
    visibility: b.visibility,
  });

  return {
    leftShoulder: blend(prev.leftShoulder, next.leftShoulder),
    rightShoulder: blend(prev.rightShoulder, next.rightShoulder),
    leftHip: blend(prev.leftHip, next.leftHip),
    rightHip: blend(prev.rightHip, next.rightHip),
    leftKnee: next.leftKnee && prev.leftKnee ? blend(prev.leftKnee, next.leftKnee) : next.leftKnee,
    rightKnee: next.rightKnee && prev.rightKnee ? blend(prev.rightKnee, next.rightKnee) : next.rightKnee,
  };
}

function hexToRgba(hex, alpha = 1) {
  const clean = (hex || '#6B2438').replace('#', '');
  const full =
    clean.length === 3
      ? clean.split('').map((c) => c + c).join('')
      : clean.padEnd(6, '0').slice(0, 6);
  const num = parseInt(full, 16);
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function shadeHex(hex, factor = -0.22) {
  const clean = (hex || '#6B2438').replace('#', '');
  const full =
    clean.length === 3
      ? clean.split('').map((c) => c + c).join('')
      : clean.padEnd(6, '0').slice(0, 6);
  const num = parseInt(full, 16);
  const adjust = (c) =>
    Math.max(0, Math.min(255, Math.round(c + (factor < 0 ? c * factor : (255 - c) * factor))));
  const r = adjust((num >> 16) & 255);
  const g = adjust((num >> 8) & 255);
  const b = adjust(num & 255);
  return `rgb(${r}, ${g}, ${b})`;
}

/**
 * Renders a realistic layered saree drape onto the 2D canvas aligned to shoulder & hip landmarks.
 */
export function renderSareeOverlay(ctx, anchors, canvasWidth, canvasHeight, style) {
  if (!anchors) return;

  const {
    colourHex = '#6B2438',
    borderHex = '#B99A69',
    blouseHex = null,
    opacity = 0.88,
    scale = 1.0,
    verticalOffset = 0,
    palluShoulder = 'left', // 'left' | 'right'
    showLandmarks = false,
  } = style;

  const ls = anchors.leftShoulder;
  const rs = anchors.rightShoulder;
  const lh = anchors.leftHip;
  const rh = anchors.rightHip;

  const shoulderMidX = (ls.x + rs.x) / 2;
  const shoulderMidY = (ls.y + rs.y) / 2 + verticalOffset;
  const hipMidX = (lh.x + rh.x) / 2;
  const hipMidY = (lh.y + rh.y) / 2 + verticalOffset;

  const shoulderSpan = Math.max(Math.hypot(ls.x - rs.x, ls.y - rs.y), 40) * scale;
  const hipSpan = Math.max(Math.hypot(lh.x - rh.x, lh.y - rh.y), shoulderSpan * 0.82) * scale;
  const torsoHeight = Math.max(hipMidY - shoulderMidY, shoulderSpan * 1.1);

  // Estimate ankle/hem Y using knee landmarks when visible, else natural body proportion
  const kneeAvgY =
    anchors.leftKnee && anchors.rightKnee && (anchors.leftKnee.visibility > 0.35 || anchors.rightKnee.visibility > 0.35)
      ? (anchors.leftKnee.y + anchors.rightKnee.y) / 2 + verticalOffset
      : hipMidY + torsoHeight * 0.95;

  const skirtDrop = Math.max((kneeAvgY - hipMidY) * 1.85, torsoHeight * 1.75);
  const hemY = Math.min(canvasHeight - 6, hipMidY + skirtDrop);
  const waistY = hipMidY - torsoHeight * 0.14;

  const leftWaistX = hipMidX + (lh.x >= rh.x ? 1 : -1) * (hipSpan * 0.56);
  const rightWaistX = hipMidX - (lh.x >= rh.x ? 1 : -1) * (hipSpan * 0.56);
  const hemSpread = hipSpan * 0.74;
  const leftHemX = hipMidX + (lh.x >= rh.x ? 1 : -1) * hemSpread;
  const rightHemX = hipMidX - (lh.x >= rh.x ? 1 : -1) * hemSpread;

  ctx.save();

  // 1. Subtle Blouse Layer across shoulders & upper chest
  const blouseColor = blouseHex || shadeHex(colourHex, -0.14);
  const chestY = shoulderMidY + torsoHeight * 0.56;
  const leftShX = shoulderMidX + (ls.x >= rs.x ? 1 : -1) * (shoulderSpan * 0.48);
  const rightShX = shoulderMidX - (ls.x >= rs.x ? 1 : -1) * (shoulderSpan * 0.48);

  ctx.beginPath();
  ctx.moveTo(rightShX, rs.y + verticalOffset);
  ctx.lineTo(shoulderMidX, shoulderMidY + torsoHeight * 0.16);
  ctx.lineTo(leftShX, ls.y + verticalOffset);
  ctx.lineTo(hipMidX + (lh.x >= rh.x ? 1 : -1) * (hipSpan * 0.44), chestY);
  ctx.lineTo(hipMidX - (lh.x >= rh.x ? 1 : -1) * (hipSpan * 0.44), chestY);
  ctx.closePath();
  ctx.fillStyle = hexToRgba(blouseColor, Math.min(opacity * 0.85, 0.82));
  ctx.fill();

  // 2. Lower Skirt Drape
  const skirtGrad = ctx.createLinearGradient(rightHemX, waistY, leftHemX, hemY);
  skirtGrad.addColorStop(0, hexToRgba(shadeHex(colourHex, -0.18), opacity));
  skirtGrad.addColorStop(0.45, hexToRgba(colourHex, opacity));
  skirtGrad.addColorStop(0.72, hexToRgba(shadeHex(colourHex, 0.12), opacity));
  skirtGrad.addColorStop(1, hexToRgba(shadeHex(colourHex, -0.2), opacity));

  ctx.beginPath();
  ctx.moveTo(rightWaistX, waistY);
  ctx.quadraticCurveTo(hipMidX, waistY - 8, leftWaistX, waistY);
  ctx.lineTo(leftHemX, hemY);
  ctx.quadraticCurveTo(hipMidX, hemY + 12, rightHemX, hemY);
  ctx.closePath();
  ctx.fillStyle = skirtGrad;
  ctx.fill();

  // Vertical Pleat Folds inside skirt
  ctx.save();
  ctx.clip();
  for (let i = -2; i <= 2; i += 1) {
    const t = i * 0.11;
    const topX = hipMidX + t * hipSpan;
    const botX = hipMidX + t * hipSpan * 1.15;
    const foldGrad = ctx.createLinearGradient(topX - 8, waistY, topX + 8, waistY);
    foldGrad.addColorStop(0, 'rgba(20, 15, 14, 0.18)');
    foldGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0.10)');
    foldGrad.addColorStop(1, 'rgba(20, 15, 14, 0.14)');
    ctx.beginPath();
    ctx.moveTo(topX - 6, waistY);
    ctx.lineTo(topX + 6, waistY);
    ctx.lineTo(botX + 10, hemY);
    ctx.lineTo(botX - 10, hemY);
    ctx.closePath();
    ctx.fillStyle = foldGrad;
    ctx.fill();
  }

  // Lower Zari Hem Border
  const borderHeight = Math.max(14, (hemY - waistY) * 0.095);
  ctx.fillStyle = hexToRgba(borderHex, Math.min(opacity + 0.06, 0.96));
  ctx.fillRect(
    Math.min(leftHemX, rightHemX) - 20,
    hemY - borderHeight,
    Math.abs(leftHemX - rightHemX) + 40,
    borderHeight + 16
  );

  // Subtle Zari hairline above border
  ctx.strokeStyle = hexToRgba(borderHex, 0.85);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(Math.min(leftHemX, rightHemX) - 10, hemY - borderHeight - 5);
  ctx.lineTo(Math.max(leftHemX, rightHemX) + 10, hemY - borderHeight - 5);
  ctx.stroke();
  ctx.restore();

  // 3. Diagonal Pallu Sash across torso -> selected shoulder
  const targetSh = palluShoulder === 'left' ? ls : rs;
  const oppHip = palluShoulder === 'left' ? rh : lh;
  const shDir = targetSh.x >= shoulderMidX ? 1 : -1;

  const pTopOuterX = targetSh.x + shDir * (shoulderSpan * 0.12);
  const pTopOuterY = targetSh.y + verticalOffset - 4;
  const pTopInnerX = targetSh.x - shDir * (shoulderSpan * 0.24);
  const pTopInnerY = targetSh.y + verticalOffset + 8;

  const pBotOuterX = oppHip.x - shDir * (hipSpan * 0.16);
  const pBotOuterY = waistY + torsoHeight * 0.28;
  const pBotInnerX = oppHip.x - shDir * (hipSpan * 0.02);
  const pBotInnerY = waistY + torsoHeight * 0.56;

  const palluGrad = ctx.createLinearGradient(pTopInnerX, pTopInnerY, pBotOuterX, pBotInnerY);
  palluGrad.addColorStop(0, hexToRgba(shadeHex(colourHex, 0.08), Math.min(opacity + 0.04, 0.96)));
  palluGrad.addColorStop(0.55, hexToRgba(colourHex, Math.min(opacity + 0.04, 0.96)));
  palluGrad.addColorStop(1, hexToRgba(shadeHex(colourHex, -0.16), Math.min(opacity + 0.04, 0.96)));

  ctx.beginPath();
  ctx.moveTo(pTopInnerX, pTopInnerY);
  ctx.lineTo(pTopOuterX, pTopOuterY);
  ctx.quadraticCurveTo(
    (pTopOuterX + pBotInnerX) / 2 + shDir * 14,
    (pTopOuterY + pBotInnerY) / 2,
    pBotInnerX,
    pBotInnerY
  );
  ctx.lineTo(pBotOuterX, pBotOuterY);
  ctx.quadraticCurveTo(
    (pTopInnerX + pBotOuterX) / 2 - shDir * 10,
    (pTopInnerY + pBotOuterY) / 2,
    pTopInnerX,
    pTopInnerY
  );
  ctx.closePath();
  ctx.fillStyle = palluGrad;
  ctx.fill();

  // Pallu Zari Edge Borders
  ctx.strokeStyle = hexToRgba(borderHex, 0.92);
  ctx.lineWidth = Math.max(5, shoulderSpan * 0.055);
  ctx.beginPath();
  ctx.moveTo(pTopInnerX, pTopInnerY);
  ctx.quadraticCurveTo(
    (pTopInnerX + pBotOuterX) / 2 - shDir * 10,
    (pTopInnerY + pBotOuterY) / 2,
    pBotOuterX,
    pBotOuterY
  );
  ctx.stroke();

  ctx.lineWidth = Math.max(4, shoulderSpan * 0.042);
  ctx.beginPath();
  ctx.moveTo(pTopOuterX, pTopOuterY);
  ctx.quadraticCurveTo(
    (pTopOuterX + pBotInnerX) / 2 + shDir * 14,
    (pTopOuterY + pBotInnerY) / 2,
    pBotInnerX,
    pBotInnerY
  );
  ctx.stroke();

  // 4. Optional Pose Tracking Guide (Shoulder & Hip Landmarks)
  if (showLandmarks) {
    ctx.strokeStyle = 'rgba(185, 154, 105, 0.85)';
    ctx.lineWidth = 1.6;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(ls.x, ls.y + verticalOffset);
    ctx.lineTo(rs.x, rs.y + verticalOffset);
    ctx.lineTo(rh.x, rh.y + verticalOffset);
    ctx.lineTo(lh.x, lh.y + verticalOffset);
    ctx.closePath();
    ctx.stroke();
    ctx.setLineDash([]);

    [
      { p: ls, name: 'L Shoulder' },
      { p: rs, name: 'R Shoulder' },
      { p: lh, name: 'L Hip' },
      { p: rh, name: 'R Hip' },
    ].forEach(({ p }) => {
      ctx.beginPath();
      ctx.arc(p.x, p.y + verticalOffset, 5.5, 0, Math.PI * 2);
      ctx.fillStyle = '#F8F5EF';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#6B2438';
      ctx.stroke();
    });
  }

  ctx.restore();
}
