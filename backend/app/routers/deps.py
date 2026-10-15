from fastapi import Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from ..core.config import settings
from ..database import connection
from ..core.security import decode_token

bearer = HTTPBearer(auto_error=False)
def current_user(credentials: HTTPAuthorizationCredentials | None = Depends(bearer)) -> dict:
    if not credentials: raise HTTPException(401, 'Authentication required')
    token_str = credentials.credentials
    user_id = decode_token(token_str)
    with connection() as db:
        row = db.execute('SELECT id,name,email,created_at FROM users WHERE id=?',(user_id,)).fetchone()
        settings_row = db.execute('SELECT suspended FROM admin_user_settings WHERE user_id=?', (user_id,)).fetchone()
    if not row: raise HTTPException(401, 'Session user no longer exists')
    if settings_row and settings_row['suspended']:
        raise HTTPException(403, 'This account has been suspended. Contact support if you think this is a mistake.')
    data = dict(row)
    data['role'] = 'admin' if str(data.get('email', '')).lower() in settings.admin_emails else 'student'
    return data

get_current_user = current_user
