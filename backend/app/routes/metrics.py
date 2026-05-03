import sys
import os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))

from flask import Blueprint, request, jsonify
from datetime import datetime, timedelta
from app import db
from app.models import MetricData, ServerNode

metrics_bp = Blueprint('metrics', __name__)

@metrics_bp.route('/<int:node_id>', methods=['GET'])
def get_node_metrics(node_id):
    node = ServerNode.query.get_or_404(node_id)
    
    page = request.args.get('page', 1, type=int)
    per_page = request.args.get('per_page', 20, type=int)
    cursor = request.args.get('cursor', None)
    
    start_time = request.args.get('start_time', None)
    end_time = request.args.get('end_time', None)
    
    query = MetricData.query.filter_by(node_id=node_id)
    
    if start_time:
        try:
            start_dt = datetime.fromisoformat(start_time)
            query = query.filter(MetricData.timestamp >= start_dt)
        except ValueError:
            return jsonify({'error': 'Invalid start_time format'}), 400
    
    if end_time:
        try:
            end_dt = datetime.fromisoformat(end_time)
            query = query.filter(MetricData.timestamp <= end_dt)
        except ValueError:
            return jsonify({'error': 'Invalid end_time format'}), 400
    
    if cursor:
        try:
            cursor_id = int(cursor)
            query = query.filter(MetricData.id < cursor_id)
        except ValueError:
            return jsonify({'error': 'Invalid cursor format'}), 400
    
    query = query.order_by(MetricData.timestamp.desc(), MetricData.id.desc())
    
    if cursor:
        metrics = query.limit(per_page + 1).all()
        has_more = len(metrics) > per_page
        metrics = metrics[:per_page]
        
        next_cursor = None
        if has_more and metrics:
            next_cursor = metrics[-1].id
        
        return jsonify({
            'metrics': [m.to_dict() for m in metrics],
            'has_more': has_more,
            'next_cursor': next_cursor
        })
    else:
        pagination = query.paginate(page=page, per_page=per_page, error_out=False)
        
        return jsonify({
            'metrics': [m.to_dict() for m in pagination.items],
            'total': pagination.total,
            'pages': pagination.pages,
            'current_page': pagination.page,
            'per_page': pagination.per_page,
            'has_next': pagination.has_next,
            'has_prev': pagination.has_prev
        })

@metrics_bp.route('/<int:node_id>/latest', methods=['GET'])
def get_latest_metric(node_id):
    node = ServerNode.query.get_or_404(node_id)
    
    latest = MetricData.query.filter_by(node_id=node_id).order_by(
        MetricData.timestamp.desc()
    ).first()
    
    if not latest:
        return jsonify({'error': 'No metrics found for this node'}), 404
    
    return jsonify(latest.to_dict())

@metrics_bp.route('/<int:node_id>/aggregate', methods=['GET'])
def get_aggregated_metrics(node_id):
    node = ServerNode.query.get_or_404(node_id)
    
    period = request.args.get('period', '1h')
    aggregate_type = request.args.get('type', 'avg')
    
    end_time = datetime.utcnow()
    start_time = end_time
    
    if period == '1h':
        start_time = end_time - timedelta(hours=1)
    elif period == '6h':
        start_time = end_time - timedelta(hours=6)
    elif period == '12h':
        start_time = end_time - timedelta(hours=12)
    elif period == '24h':
        start_time = end_time - timedelta(hours=24)
    elif period == '7d':
        start_time = end_time - timedelta(days=7)
    else:
        return jsonify({'error': 'Invalid period. Use: 1h, 6h, 12h, 24h, 7d'}), 400
    
    metrics = MetricData.query.filter(
        MetricData.node_id == node_id,
        MetricData.timestamp >= start_time,
        MetricData.timestamp <= end_time
    ).all()
    
    if not metrics:
        return jsonify({'error': 'No metrics found for this period'}), 404
    
    cpu_values = [m.cpu_usage for m in metrics if m.cpu_usage is not None]
    memory_values = [m.memory_usage for m in metrics if m.memory_usage is not None]
    disk_values = [m.disk_usage for m in metrics if m.disk_usage is not None]
    
    result = {
        'period': period,
        'start_time': start_time.isoformat(),
        'end_time': end_time.isoformat(),
        'metrics_count': len(metrics),
        'cpu': None,
        'memory': None,
        'disk': None
    }
    
    if cpu_values:
        if aggregate_type == 'avg':
            result['cpu'] = sum(cpu_values) / len(cpu_values)
        elif aggregate_type == 'max':
            result['cpu'] = max(cpu_values)
        elif aggregate_type == 'min':
            result['cpu'] = min(cpu_values)
        elif aggregate_type == 'median':
            sorted_vals = sorted(cpu_values)
            n = len(sorted_vals)
            result['cpu'] = sorted_vals[n//2] if n % 2 else (sorted_vals[n//2-1] + sorted_vals[n//2]) / 2
    
    if memory_values:
        if aggregate_type == 'avg':
            result['memory'] = sum(memory_values) / len(memory_values)
        elif aggregate_type == 'max':
            result['memory'] = max(memory_values)
        elif aggregate_type == 'min':
            result['memory'] = min(memory_values)
        elif aggregate_type == 'median':
            sorted_vals = sorted(memory_values)
            n = len(sorted_vals)
            result['memory'] = sorted_vals[n//2] if n % 2 else (sorted_vals[n//2-1] + sorted_vals[n//2]) / 2
    
    if disk_values:
        if aggregate_type == 'avg':
            result['disk'] = sum(disk_values) / len(disk_values)
        elif aggregate_type == 'max':
            result['disk'] = max(disk_values)
        elif aggregate_type == 'min':
            result['disk'] = min(disk_values)
        elif aggregate_type == 'median':
            sorted_vals = sorted(disk_values)
            n = len(sorted_vals)
            result['disk'] = sorted_vals[n//2] if n % 2 else (sorted_vals[n//2-1] + sorted_vals[n//2]) / 2
    
    return jsonify(result)
