from flask import Blueprint, request, jsonify, send_from_directory
from werkzeug.utils import secure_filename
from functools import wraps
import jwt
import os

upload_bp = Blueprint('upload', __name__)

SECRET_KEY = os.environ.get('SECRET_KEY', 'hos-cms-demo-secret-2026')

# The main website's public folder — images are served from here
PUBLIC_DIR = os.path.abspath(
    os.path.join(os.path.dirname(__file__), '..', '..', '..', 'handsofsympathyv1.1-master', 'public')
)

ALLOWED_EXTENSIONS = {'jpg', 'jpeg', 'png', 'gif', 'webp', 'mp4', 'mov', 'webm', 'ogg'}


def allowed_file(filename: str) -> bool:
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS


def require_auth(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        token = request.headers.get('Authorization', '').replace('Bearer ', '')
        if not token:
            return jsonify({'error': 'No token provided'}), 401
        try:
            jwt.decode(token, SECRET_KEY, algorithms=['HS256'])
        except jwt.InvalidTokenError:
            return jsonify({'error': 'Invalid or expired token'}), 401
        return f(*args, **kwargs)
    return decorated


# ── Serve main-site public assets so CMS can preview them ──────────────────

@upload_bp.route('/public/<path:filename>')
def serve_public(filename):
    return send_from_directory(PUBLIC_DIR, filename)


# ── Upload a file into the main website public folder ──────────────────────

@upload_bp.route('/api/upload', methods=['POST'])
@require_auth
def upload_file():
    if 'file' not in request.files:
        return jsonify({'error': 'No file part in request'}), 400

    f = request.files['file']
    if not f or f.filename == '':
        return jsonify({'error': 'No file selected'}), 400

    if not allowed_file(f.filename):
        return jsonify({'error': f'File type not allowed. Allowed: {", ".join(ALLOWED_EXTENSIONS)}'}), 400

    filename = secure_filename(f.filename)
    dest = os.path.join(PUBLIC_DIR, filename)
    f.save(dest)

    return jsonify({
        'path':     f'/{filename}',   # path as used in the website (e.g. /FAIR1.jpg)
        'filename': filename,
        'preview':  f'/public/{filename}',  # relative URL for Flask to serve preview
    }), 201
