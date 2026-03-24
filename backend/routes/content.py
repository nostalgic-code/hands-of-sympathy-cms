from flask import Blueprint, request, jsonify
from functools import wraps
import jwt
import os
import json

content_bp = Blueprint('content', __name__)

SECRET_KEY = os.environ.get('SECRET_KEY', 'hos-cms-demo-secret-2026')
DATA_FILE = os.path.join(os.path.dirname(__file__), '..', 'data', 'mock_data.json')


def load_data():
    with open(DATA_FILE, 'r') as f:
        return json.load(f)


def save_data(data):
    with open(DATA_FILE, 'w') as f:
        json.dump(data, f, indent=2)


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


# ── SERVICES ──────────────────────────────────────────────────

@content_bp.route('/services', methods=['GET'])
def get_services():
    return jsonify(load_data()['services'])


@content_bp.route('/services/<int:service_id>', methods=['PUT'])
@require_auth
def update_service(service_id):
    data = load_data()
    body = request.get_json()
    for i, s in enumerate(data['services']):
        if s['id'] == service_id:
            data['services'][i].update({
                'tag':   body.get('tag',   s['tag']),
                'title': body.get('title', s['title']),
                'desc':  body.get('desc',  s['desc']),
            })
            save_data(data)
            return jsonify(data['services'][i])
    return jsonify({'error': 'Service not found'}), 404


# ── STATS ─────────────────────────────────────────────────────

@content_bp.route('/stats', methods=['GET'])
def get_stats():
    return jsonify(load_data()['stats'])


@content_bp.route('/stats/<int:stat_id>', methods=['PUT'])
@require_auth
def update_stat(stat_id):
    data = load_data()
    body = request.get_json()
    for i, s in enumerate(data['stats']):
        if s['id'] == stat_id:
            data['stats'][i].update({
                'label':  body.get('label',  s['label']),
                'value':  body.get('value',  s['value']),
                'suffix': body.get('suffix', s.get('suffix', '')),
            })
            save_data(data)
            return jsonify(data['stats'][i])
    return jsonify({'error': 'Stat not found'}), 404


# ── ABOUT ─────────────────────────────────────────────────────

@content_bp.route('/about', methods=['GET'])
def get_about():
    return jsonify(load_data()['about'])


@content_bp.route('/about', methods=['PUT'])
@require_auth
def update_about():
    data = load_data()
    body = request.get_json()
    about = data['about']
    about.update({
        'name':        body.get('name',        about['name']),
        'title':       body.get('title',       about['title']),
        'location':    body.get('location',    about['location']),
        'bio':         body.get('bio',         about['bio']),
        'credentials': body.get('credentials', about['credentials']),
        'values':      body.get('values',      about['values']),
    })
    save_data(data)
    return jsonify(data['about'])


# ── MODALITIES ────────────────────────────────────────────────

@content_bp.route('/modalities', methods=['GET'])
def get_modalities():
    return jsonify(load_data()['modalities'])


@content_bp.route('/modalities/<int:mod_id>', methods=['PUT'])
@require_auth
def update_modality(mod_id):
    data = load_data()
    body = request.get_json()
    for i, m in enumerate(data['modalities']):
        if m['id'] == mod_id:
            data['modalities'][i].update({
                'abbr': body.get('abbr', m['abbr']),
                'full': body.get('full', m['full']),
                'tag':  body.get('tag',  m['tag']),
                'body': body.get('body', m['body']),
            })
            save_data(data)
            return jsonify(data['modalities'][i])
    return jsonify({'error': 'Modality not found'}), 404


# ── WORKSHOP PAGE CONTENT ─────────────────────────────────────

@content_bp.route('/workshop-page', methods=['GET'])
def get_workshop_page():
    return jsonify(load_data()['workshop_page'])


@content_bp.route('/workshop-page', methods=['PUT'])
@require_auth
def update_workshop_page():
    data = load_data()
    body = request.get_json()
    wp = data['workshop_page']
    # Update any top-level field that was sent
    for key in [
        'hero_tag', 'hero_heading_1', 'hero_heading_2', 'hero_subtitle', 'hero_image',
        'topics_heading_1', 'topics_heading_2', 'topics_subtitle', 'topics',
        'video_heading_1', 'video_heading_2', 'video_path', 'video_caption',
        'venues_heading_1', 'venues_heading_2', 'venues_subtitle',
        'cta_quote', 'cta_body',
    ]:
        if key in body:
            wp[key] = body[key]
    save_data(data)
    return jsonify(data['workshop_page'])


# ── WORKSHOPS (venues) ────────────────────────────────────────

@content_bp.route('/workshops', methods=['GET'])
def get_workshops():
    return jsonify(load_data()['workshops'])


@content_bp.route('/workshops', methods=['POST'])
@require_auth
def create_workshop():
    data = load_data()
    body = request.get_json()
    new_id = max((w['id'] for w in data['workshops']), default=0) + 1
    new_ws = {
        'id':          new_id,
        'name':        body.get('name', 'New Workshop'),
        'location':    body.get('location', ''),
        'description': body.get('description', ''),
        'images':      body.get('images', []),
        'videos':      body.get('videos', []),
        'status':      body.get('status', 'draft'),
    }
    data['workshops'].append(new_ws)
    save_data(data)
    return jsonify(new_ws), 201


@content_bp.route('/workshops/<int:ws_id>', methods=['PUT'])
@require_auth
def update_workshop(ws_id):
    data = load_data()
    body = request.get_json()
    for i, w in enumerate(data['workshops']):
        if w['id'] == ws_id:
            data['workshops'][i].update({
                'name':        body.get('name',        w['name']),
                'location':    body.get('location',    w['location']),
                'description': body.get('description', w['description']),
                'images':      body.get('images',      w.get('images', [])),
                'videos':      body.get('videos',      w.get('videos', [])),
                'status':      body.get('status',      w['status']),
            })
            save_data(data)
            return jsonify(data['workshops'][i])
    return jsonify({'error': 'Workshop not found'}), 404


@content_bp.route('/workshops/<int:ws_id>', methods=['DELETE'])
@require_auth
def delete_workshop(ws_id):
    data = load_data()
    before = len(data['workshops'])
    data['workshops'] = [w for w in data['workshops'] if w['id'] != ws_id]
    if len(data['workshops']) == before:
        return jsonify({'error': 'Workshop not found'}), 404
    save_data(data)
    return jsonify({'ok': True})
