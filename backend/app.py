from flask import Flask
from flask_cors import CORS
from routes.auth import auth_bp
from routes.content import content_bp
from routes.submissions import submissions_bp
from routes.upload import upload_bp

app = Flask(__name__)

CORS(app, resources={
    r"/api/*":    {"origins": ["http://localhost:3001", "http://localhost:3000"]},
    r"/public/*": {"origins": ["http://localhost:3001", "http://localhost:3000"]},
})

app.register_blueprint(auth_bp,         url_prefix='/api/auth')
app.register_blueprint(content_bp,      url_prefix='/api/content')
app.register_blueprint(submissions_bp,  url_prefix='/api/submissions')
app.register_blueprint(upload_bp)       # no prefix — handles /api/upload and /public/<file>


@app.route('/api/health')
def health():
    return {'status': 'ok', 'service': 'Hands of Sympathy CMS API'}


if __name__ == '__main__':
    app.run(debug=True, port=5001)
