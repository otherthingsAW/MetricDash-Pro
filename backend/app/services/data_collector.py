import sys
import os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))

import psutil
from datetime import datetime
from app import db
from app.models import MetricData, ServerNode

class DataCollector:
    @staticmethod
    def collect_local_metrics():
        cpu_usage = psutil.cpu_percent(interval=1)
        memory = psutil.virtual_memory()
        memory_usage = memory.percent
        disk = psutil.disk_usage('/')
        disk_usage = disk.percent
        
        return {
            'cpu_usage': cpu_usage,
            'memory_usage': memory_usage,
            'disk_usage': disk_usage,
            'timestamp': datetime.utcnow()
        }
    
    @staticmethod
    def store_metrics(node_id, metrics_data):
        metric = MetricData(
            node_id=node_id,
            timestamp=metrics_data.get('timestamp', datetime.utcnow()),
            cpu_usage=metrics_data.get('cpu_usage'),
            memory_usage=metrics_data.get('memory_usage'),
            disk_usage=metrics_data.get('disk_usage')
        )
        
        db.session.add(metric)
        db.session.commit()
        
        return metric
    
    @staticmethod
    def collect_and_store_for_node(node_id):
        node = ServerNode.query.get(node_id)
        if not node:
            raise ValueError(f"Node with id {node_id} not found")
        
        metrics = DataCollector.collect_local_metrics()
        return DataCollector.store_metrics(node_id, metrics)

def aggregate_metrics(metrics_list, aggregate_type='avg'):
    if not metrics_list:
        return None
    
    cpu_values = [m.get('cpu_usage') for m in metrics_list if m.get('cpu_usage') is not None]
    memory_values = [m.get('memory_usage') for m in metrics_list if m.get('memory_usage') is not None]
    disk_values = [m.get('disk_usage') for m in metrics_list if m.get('disk_usage') is not None]
    
    def calculate(values, agg_type):
        if not values:
            return None
        if agg_type == 'avg':
            return sum(values) / len(values)
        elif agg_type == 'max':
            return max(values)
        elif agg_type == 'min':
            return min(values)
        elif agg_type == 'median':
            sorted_vals = sorted(values)
            n = len(sorted_vals)
            return sorted_vals[n//2] if n % 2 else (sorted_vals[n//2-1] + sorted_vals[n//2]) / 2
        return None
    
    return {
        'cpu': calculate(cpu_values, aggregate_type),
        'memory': calculate(memory_values, aggregate_type),
        'disk': calculate(disk_values, aggregate_type),
        'count': len(metrics_list)
    }
