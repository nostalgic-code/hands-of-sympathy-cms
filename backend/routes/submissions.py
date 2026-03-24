from flask import Blueprint, request, jsonify
from functools import wraps
import jwt
import os
import json
import datetime

submissions_bp = Blueprint('submissions', __name__)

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


@submissions_bp.route('', methods=['GET'])
@require_auth
def get_submissions():
    data = load_data()
    # Sort newest first
    subs = sorted(data['submissions'], key=lambda x: x['created_at'], reverse=True)
    return jsonify(subs)


@submissions_bp.route('', methods=['POST'])
def create_submission():
    """Public endpoint — called from the main website contact form."""
    body = request.get_json()
    if not body:
        return jsonify({'error': 'No data provided'}), 400

    required = ['firstName', 'email']
    for field in required:
        if not body.get(field):
            return jsonify({'error': f'Missing required field: {field}'}), 400

    data = load_data()
    new_id = max((s['id'] for s in data['submissions']), default=0) + 1
    submission = {
        'id':             new_id,
        'first_name':     body.get('firstName', ''),
        'last_name':      body.get('lastName', ''),
        'email':          body.get('email', ''),
        'phone':          body.get('phone', ''),
        'service':        body.get('service', ''),
        'preferred_time': body.get('preferredTime', ''),
        'message':        body.get('message', ''),
        'status':         'Pending',
        'created_at':     datetime.datetime.utcnow().isoformat() + 'Z',
    }
    data['submissions'].append(submission)
    save_data(data)
    return jsonify({'success': True, 'id': new_id}), 201


@submissions_bp.route('/<int:sub_id>/status', methods=['PATCH'])
@require_auth
def update_status(sub_id):
    data = load_data()
    body = request.get_json()
    new_status = body.get('status')
    if new_status not in ['Pending', 'Contacted', 'Closed']:
        return jsonify({'error': 'Invalid status'}), 400

    for i, s in enumerate(data['submissions']):
        if s['id'] == sub_id:
            data['submissions'][i]['status'] = new_status
            save_data(data)
            return jsonify(data['submissions'][i])

    return jsonify({'error': 'Submission not found'}), 404


@submissions_bp.route('/<int:sub_id>', methods=['DELETE'])
@require_auth
def delete_submission(sub_id):
    data = load_data()
    original_len = len(data['submissions'])
    data['submissions'] = [s for s in data['submissions'] if s['id'] != sub_id]
    if len(data['submissions']) == original_len:
        return jsonify({'error': 'Submission not found'}), 404
    save_data(data)
    return jsonify({'success': True})
