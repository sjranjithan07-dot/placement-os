"""Privacy-scoped OpenCV frame checks for an opt-in interview preview."""
from fastapi import APIRouter, Depends, File, HTTPException, UploadFile

from .deps import current_user

router = APIRouter(prefix='/api/vision', tags=['opt-in vision checks'])

MAX_FRAME_BYTES = 2 * 1024 * 1024


@router.post('/face-check')
async def face_check(frame: UploadFile = File(...), _: dict = Depends(current_user)):
    """Detect face presence in a single consented frame; frames are never stored."""
    if frame.content_type not in {'image/jpeg', 'image/png', 'image/webp'}:
        raise HTTPException(415, 'Upload a JPEG, PNG, or WebP camera frame.')
    content = await frame.read(MAX_FRAME_BYTES + 1)
    if len(content) > MAX_FRAME_BYTES:
        raise HTTPException(413, 'Camera frame is too large.')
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
    if len(faces) == 1:
        x, y, face_width, face_height = faces[0]
        center_x, center_y = x + face_width / 2, y + face_height / 2
        centered = abs(center_x - width / 2) < width * 0.25 and abs(center_y - height / 2) < height * 0.25
    return {'data': {'face_detected': bool(len(faces)), 'face_count': int(len(faces)), 'face_centered': centered, 'notice': 'A transient camera frame was checked for face presence only. It was not stored and is not an assessment of identity, attention, personality, or employability.'}, 'status': 200}
