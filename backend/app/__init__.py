import sys
import os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from flask import Flask
from flask_sqlalchemy import SQLAlchemy
from flask_cors import CORS
from config import config

db = SQLAlchemy()

def create_app(config_name='default'):
    app = Flask(__name__)
    app.config.from_object(config[config_name])
    
    CORS(app)
    db.init_app(app)
    
    from app.routes import nodes_bp, settings_bp, metrics_bp
    app.register_blueprint(nodes_bp, url_prefix='/api/nodes')
    app.register_blueprint(settings_bp, url_prefix='/api/settings')
    app.register_blueprint(metrics_bp, url_prefix='/api/metrics')
    
    @app.route('/api/health')
    def health_check():
        return {'status': 'ok', 'message': 'MetricDash-Pro API is running'}
    
    return app
