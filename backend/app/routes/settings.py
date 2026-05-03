import sys
import os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))

from flask import Blueprint, request, jsonify
from app import db
from app.models import UserSettings, ServerNode

settings_bp = Blueprint('settings', __name__)

@settings_bp.route('/<int:node_id>', methods=['GET'])
def get_settings(node_id):
    node = ServerNode.query.get_or_404(node_id)
    
    if not node.settings:
        settings = UserSettings(node_id=node_id)
        db.session.add(settings)
        db.session.commit()
    
    return jsonify(node.settings.to_dict())

@settings_bp.route('/<int:node_id>', methods=['PUT'])
def update_settings(node_id):
    node = ServerNode.query.get_or_404(node_id)
    data = request.get_json()
    
    if not data:
        return jsonify({'error': 'No data provided'}), 400
    
    if not node.settings:
        settings = UserSettings(node_id=node_id)
        db.session.add(settings)
    else:
        settings = node.settings
    
    if 'cpu_threshold' in data:
        settings.cpu_threshold = data['cpu_threshold']
    if 'memory_threshold' in data:
        settings.memory_threshold = data['memory_threshold']
    if 'disk_threshold' in data:
        settings.disk_threshold = data['disk_threshold']
    
    if 'cpu_alert_enabled' in data:
        settings.cpu_alert_enabled = data['cpu_alert_enabled']
    if 'memory_alert_enabled' in data:
        settings.memory_alert_enabled = data['memory_alert_enabled']
    if 'disk_alert_enabled' in data:
        settings.disk_alert_enabled = data['disk_alert_enabled']
    
    db.session.commit()
    return jsonify(settings.to_dict())

@settings_bp.route('/', methods=['GET'])
def get_all_settings():
    settings = UserSettings.query.all()
    return jsonify([s.to_dict() for s in settings])
