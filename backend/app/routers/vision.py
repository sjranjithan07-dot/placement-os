"""
Privacy-scoped OpenCV frame checks for opt-in interview camera setup.

Architecture Note:
- Server-side: Uses OpenCV Haar Cascade ('haarcascade_frontalface_default.xml') for
  lightweight, fast face presence bounding-box detection (x, y, w, h) and frame luminance calculation.
- Client-side: Canvas renders a procedural facial landmark wireframe aligned to the
  detected coordinates for framing guidance.
- Frame Privacy: Consented frames are evaluated transiently in RAM and NEVER written to disk or database.
- Non-Judgmental: Used strictly for hardware/framing verification; never scores emotion or psychology.
"""
import asyncio
from fastapi import APIRouter, Depends, File, HTTPException, UploadFile

from .deps import current_user

router = APIRouter(prefix='/api/vision', tags=['opt-in vision checks'])

MAX_FRAME_BYTES = 2 * 1024 * 1024


def _analyze_frame_sync(content: bytes) -> dict:
    try:
        import cv2
        import numpy as np
    except ImportError as error:
        raise HTTPException(503, 'OpenCV vision checks are not installed on this server.') from error

    image = cv2.imdecode(np.frombuffer(content, dtype=np.uint8), cv2.IMREAD_GRAYSCALE)
    if image is None:
        raise HTTPException(422, 'The camera frame could not be read.')

    classifier = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_frontalface_default.xml')
    faces = classifier.detectMultiScale(image, scaleFactor=1.1, minNeighbors=5, minSize=(48, 48))
    height, width = image.shape[:2]
    centered = False
    box = None
    mean_brightness = float(np.mean(image))
    lighting_status = "Good" if 55.0 <= mean_brightness <= 215.0 else ("Dim / Low Light" if mean_brightness < 55.0 else "Overexposed")

    if len(faces) == 1:
        x, y, face_width, face_height = faces[0]
        center_x, center_y = x + face_width / 2, y + face_height / 2
        centered = abs(center_x - width / 2) < width * 0.22 and abs(center_y - height / 2) < height * 0.22
        box = {"x": int(x), "y": int(y), "w": int(face_width), "h": int(face_height)}

    # Green / Yellow / Red Status Model
    if len(faces) == 1 and centered and lighting_status == "Good":
        status_level = "GREEN"
        status_message = "Good Camera Setup — Face centered with balanced lighting"
        framing = "Well positioned"
        orientation = "Facing forward"
    elif len(faces) == 1:
        status_level = "YELLOW"
        status_message = "Adjustment Recommended — Face near edge or lighting needs adjustment"
        framing = "Near frame boundary" if not centered else "Adjust room lighting"
        orientation = "Slightly off-center"
    else:
        status_level = "RED"
        status_message = "Attention Required — No face detected in frame" if len(faces) == 0 else "Multiple faces detected"
        framing = "Outside visible frame"
        orientation = "Undetected"

    return {
        'status_level': status_level,
        'status_message': status_message,
        'face_detected': bool(len(faces) == 1),
        'face_count': int(len(faces)),
        'face_centered': centered,
        'framing': framing,
        'head_orientation': orientation,
        'lighting': lighting_status,
        'brightness_score': round(mean_brightness, 1),
        'box': box,
        'notice': 'Camera telemetry inspects camera positioning and lighting quality only. It is strictly transient, never stored, and not an assessment of personality, emotion, or employability.'
    }


@router.post('/face-check')
async def face_check(frame: UploadFile = File(...), _: dict = Depends(current_user)):
    """Detect face presence in a single consented frame; frames are never stored."""
    if frame.content_type not in {'image/jpeg', 'image/png', 'image/webp'}:
        raise HTTPException(415, 'Upload a JPEG, PNG, or WebP camera frame.')
    content = await frame.read(MAX_FRAME_BYTES + 1)
    if len(content) > MAX_FRAME_BYTES:
        raise HTTPException(413, 'Camera frame is too large.')

    analysis = await asyncio.to_thread(_analyze_frame_sync, content)

    return {
        'data': analysis,
        'status': 200
    }

