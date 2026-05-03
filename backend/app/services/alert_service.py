import sys
import os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))

from datetime import datetime
from app import db
from app.models import Alert, UserSettings, MetricData

class AlertService:
    @staticmethod
    def check_thresholds(metric_data, settings):
        alerts = []
        
        if settings.cpu_alert_enabled and metric_data.cpu_usage is not None:
            if metric_data.cpu_usage > settings.cpu_threshold:
                alerts.append({
                    'metric_type': 'cpu',
                    'threshold_value': settings.cpu_threshold,
                    'actual_value': metric_data.cpu_usage,
                    'message': f'CPU usage {metric_data.cpu_usage}% exceeds threshold {settings.cpu_threshold}%'
                })
        
        if settings.memory_alert_enabled and metric_data.memory_usage is not None:
            if metric_data.memory_usage > settings.memory_threshold:
                alerts.append({
                    'metric_type': 'memory',
                    'threshold_value': settings.memory_threshold,
                    'actual_value': metric_data.memory_usage,
                    'message': f'Memory usage {metric_data.memory_usage}% exceeds threshold {settings.memory_threshold}%'
                })
        
        if settings.disk_alert_enabled and metric_data.disk_usage is not None:
            if metric_data.disk_usage > settings.disk_threshold:
                alerts.append({
                    'metric_type': 'disk',
                    'threshold_value': settings.disk_threshold,
                    'actual_value': metric_data.disk_usage,
                    'message': f'Disk usage {metric_data.disk_usage}% exceeds threshold {settings.disk_threshold}%'
                })
        
        return alerts
    
    @staticmethod
    def create_alert(node_id, alert_data):
        existing_active = Alert.query.filter_by(
            node_id=node_id,
            metric_type=alert_data['metric_type'],
            status='active'
        ).first()
        
        if existing_active:
            if existing_active.actual_value != alert_data['actual_value']:
                existing_active.actual_value = alert_data['actual_value']
                existing_active.message = alert_data['message']
                existing_active.timestamp = datetime.utcnow()
                db.session.commit()
            return existing_active
        
        alert = Alert(
            node_id=node_id,
            metric_type=alert_data['metric_type'],
            threshold_value=alert_data['threshold_value'],
            actual_value=alert_data['actual_value'],
            message=alert_data['message']
        )
        
        db.session.add(alert)
        db.session.commit()
        
        return alert
    
    @staticmethod
    def resolve_alert(alert_id):
        alert = Alert.query.get(alert_id)
        if alert:
            alert.status = 'resolved'
            alert.resolved_at = datetime.utcnow()
            db.session.commit()
        return alert
    
    @staticmethod
    def check_and_create_alerts(metric_data, settings):
        alerts_data = AlertService.check_thresholds(metric_data, settings)
        
        created_alerts = []
        for alert_data in alerts_data:
            alert = AlertService.create_alert(metric_data.node_id, alert_data)
            created_alerts.append(alert)
        
        return created_alerts
    
    @staticmethod
    def get_active_alerts(node_id=None):
        query = Alert.query.filter_by(status='active')
        if node_id:
            query = query.filter_by(node_id=node_id)
        return query.order_by(Alert.timestamp.desc()).all()
    
    @staticmethod
    def get_all_alerts(node_id=None, page=1, per_page=20):
        query = Alert.query
        if node_id:
            query = query.filter_by(node_id=node_id)
        return query.order_by(Alert.timestamp.desc()).paginate(page=page, per_page=per_page, error_out=False)

def should_trigger_alert(actual_value, threshold, enabled=True):
    if not enabled:
        return False
    if actual_value is None or threshold is None:
        return False
    return actual_value > threshold
