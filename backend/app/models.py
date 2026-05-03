import sys
import os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from datetime import datetime
from app import db

class ServerNode(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    ip_address = db.Column(db.String(50), nullable=False)
    description = db.Column(db.Text, nullable=True)
    status = db.Column(db.String(20), default='inactive')
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    metrics = db.relationship('MetricData', backref='server_node', lazy=True, cascade='all, delete-orphan')
    settings = db.relationship('UserSettings', backref='server_node', uselist=False, lazy=True, cascade='all, delete-orphan')
    
    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'ip_address': self.ip_address,
            'description': self.description,
            'status': self.status,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None
        }

class UserSettings(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    node_id = db.Column(db.Integer, db.ForeignKey('server_node.id'), nullable=False)
    
    cpu_threshold = db.Column(db.Float, default=80.0)
    memory_threshold = db.Column(db.Float, default=80.0)
    disk_threshold = db.Column(db.Float, default=85.0)
    
    cpu_alert_enabled = db.Column(db.Boolean, default=True)
    memory_alert_enabled = db.Column(db.Boolean, default=True)
    disk_alert_enabled = db.Column(db.Boolean, default=True)
    
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'node_id': self.node_id,
            'cpu_threshold': self.cpu_threshold,
            'memory_threshold': self.memory_threshold,
            'disk_threshold': self.disk_threshold,
            'cpu_alert_enabled': self.cpu_alert_enabled,
            'memory_alert_enabled': self.memory_alert_enabled,
            'disk_alert_enabled': self.disk_alert_enabled,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None
        }

class MetricData(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    node_id = db.Column(db.Integer, db.ForeignKey('server_node.id'), nullable=False)
    
    timestamp = db.Column(db.DateTime, default=datetime.utcnow, index=True)
    cpu_usage = db.Column(db.Float, nullable=True)
    memory_usage = db.Column(db.Float, nullable=True)
    disk_usage = db.Column(db.Float, nullable=True)
    
    def to_dict(self):
        return {
            'id': self.id,
            'node_id': self.node_id,
            'timestamp': self.timestamp.isoformat() if self.timestamp else None,
            'cpu_usage': self.cpu_usage,
            'memory_usage': self.memory_usage,
            'disk_usage': self.disk_usage
        }

class Alert(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    node_id = db.Column(db.Integer, db.ForeignKey('server_node.id'), nullable=False)
    
    metric_type = db.Column(db.String(20), nullable=False)
    threshold_value = db.Column(db.Float, nullable=False)
    actual_value = db.Column(db.Float, nullable=False)
    message = db.Column(db.Text, nullable=False)
    
    status = db.Column(db.String(20), default='active')
    timestamp = db.Column(db.DateTime, default=datetime.utcnow, index=True)
    resolved_at = db.Column(db.DateTime, nullable=True)
    
    def to_dict(self):
        return {
            'id': self.id,
            'node_id': self.node_id,
            'metric_type': self.metric_type,
            'threshold_value': self.threshold_value,
            'actual_value': self.actual_value,
            'message': self.message,
            'status': self.status,
            'timestamp': self.timestamp.isoformat() if self.timestamp else None,
            'resolved_at': self.resolved_at.isoformat() if self.resolved_at else None
        }
