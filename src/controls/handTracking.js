
import {
  FilesetResolver,
  HandLandmarker
} from '@mediapipe/tasks-vision';

let handLandmarker;
let video;
let cameraStream;
let animationId;

let lastVideoTime = -1;
let lastDetectionTime = 0;

let onGestureUpdate = () => {};

export async function startHandTracking(callback) {
  onGestureUpdate = callback;

  try {
    // Load MediaPipe
    const vision = await FilesetResolver.forVisionTasks(
      'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm'
    );

    handLandmarker = await HandLandmarker.createFromOptions(
      vision,
      {
        baseOptions: {
          modelAssetPath:
            'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task',
          delegate: 'GPU'
        },
        runningMode: 'VIDEO',
        numHands: 1
      }
    );

    // Request webcam
    cameraStream = await navigator.mediaDevices.getUserMedia({
      video: {
        width: 640,
        height: 480,
        facingMode: 'user'
      },
      audio: false
    });

    video = document.getElementById('hand-video');
    video.srcObject = cameraStream;

    await video.play();

    detectHands();

    return true;

  } catch (error) {
    console.error('Hand tracking error:', error);
    throw error;
  }
}

function isFingerExtended(landmarks, tip, pip) {
  return landmarks[tip].y < landmarks[pip].y;
}

function classifyGesture(landmarks) {
  const index = isFingerExtended(landmarks, 8, 6);
  const middle = isFingerExtended(landmarks, 12, 10);
  const ring = isFingerExtended(landmarks, 16, 14);
  const pinky = isFingerExtended(landmarks, 20, 18);

  const thumbUp =
    landmarks[4].y < landmarks[3].y &&
    landmarks[4].y < landmarks[2].y;

  const fingersExtended =
    [index, middle, ring, pinky].filter(Boolean).length;

  // Thumbs up
  if (
    thumbUp &&
    fingersExtended <= 1 &&
    landmarks[4].y < landmarks[0].y
  ) {
    return 'NITRO';
  }

  // Open palm
  if (fingersExtended >= 4) {
    return 'ACCELERATE';
  }

  // Closed fist
  if (fingersExtended === 0) {
    return 'BRAKE';
  }

  return 'STEER';
}

function detectHands() {
  if (!video || !handLandmarker) return;

  if (
    video.readyState >= 2 &&
    video.currentTime !== lastVideoTime
  ) {
    lastVideoTime = video.currentTime;

    const results = handLandmarker.detectForVideo(
      video,
      performance.now()
    );

    if (results.landmarks && results.landmarks.length > 0) {
      const landmarks = results.landmarks[0];

      const gesture = classifyGesture(landmarks);

      // Center of the palm
      const handX = landmarks[9].x;

      onGestureUpdate({
        detected: true,
        gesture,
        handX
      });

    } else {
      onGestureUpdate({
        detected: false,
        gesture: 'NO HAND',
        handX: null
      });
    }
  }

  animationId = requestAnimationFrame(detectHands);
}

export function stopHandTracking() {
  if (animationId) {
    cancelAnimationFrame(animationId);
  }

  if (cameraStream) {
    cameraStream.getTracks().forEach(track => track.stop());
  }

  if (handLandmarker) {
    handLandmarker.close();
    handLandmarker = null;
  }

  onGestureUpdate({
    detected: false,
    gesture: 'NO HAND',
    handX: null
  });
}
