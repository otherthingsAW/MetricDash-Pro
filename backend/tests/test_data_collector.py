import pytest
from backend.app.services.data_collector import aggregate_metrics

class TestAggregateMetrics:
    
    def test_aggregate_avg_basic(self):
        metrics = [
            {'cpu_usage': 50.0, 'memory_usage': 60.0, 'disk_usage': 70.0},
            {'cpu_usage': 70.0, 'memory_usage': 80.0, 'disk_usage': 90.0},
            {'cpu_usage': 60.0, 'memory_usage': 70.0, 'disk_usage': 80.0},
        ]
        
        result = aggregate_metrics(metrics, 'avg')
        
        assert result is not None
        assert result['cpu'] == 60.0
        assert result['memory'] == 70.0
        assert result['disk'] == 80.0
        assert result['count'] == 3
    
    def test_aggregate_max(self):
        metrics = [
            {'cpu_usage': 50.0, 'memory_usage': 60.0, 'disk_usage': 70.0},
            {'cpu_usage': 70.0, 'memory_usage': 80.0, 'disk_usage': 90.0},
            {'cpu_usage': 60.0, 'memory_usage': 70.0, 'disk_usage': 80.0},
        ]
        
        result = aggregate_metrics(metrics, 'max')
        
        assert result['cpu'] == 70.0
        assert result['memory'] == 80.0
        assert result['disk'] == 90.0
    
    def test_aggregate_min(self):
        metrics = [
            {'cpu_usage': 50.0, 'memory_usage': 60.0, 'disk_usage': 70.0},
            {'cpu_usage': 70.0, 'memory_usage': 80.0, 'disk_usage': 90.0},
            {'cpu_usage': 60.0, 'memory_usage': 70.0, 'disk_usage': 80.0},
        ]
        
        result = aggregate_metrics(metrics, 'min')
        
        assert result['cpu'] == 50.0
        assert result['memory'] == 60.0
        assert result['disk'] == 70.0
    
    def test_aggregate_median_odd_count(self):
        metrics = [
            {'cpu_usage': 50.0},
            {'cpu_usage': 70.0},
            {'cpu_usage': 60.0},
            {'cpu_usage': 90.0},
            {'cpu_usage': 80.0},
        ]
        
        result = aggregate_metrics(metrics, 'median')
        
        assert result['cpu'] == 70.0
    
    def test_aggregate_median_even_count(self):
        metrics = [
            {'cpu_usage': 50.0},
            {'cpu_usage': 70.0},
            {'cpu_usage': 60.0},
            {'cpu_usage': 80.0},
        ]
        
        result = aggregate_metrics(metrics, 'median')
        
        assert result['cpu'] == 65.0
    
    def test_aggregate_with_none_values(self):
        metrics = [
            {'cpu_usage': 50.0, 'memory_usage': None, 'disk_usage': 70.0},
            {'cpu_usage': None, 'memory_usage': 80.0, 'disk_usage': 90.0},
            {'cpu_usage': 60.0, 'memory_usage': 70.0, 'disk_usage': None},
        ]
        
        result = aggregate_metrics(metrics, 'avg')
        
        assert result['cpu'] == 55.0
        assert result['memory'] == 75.0
        assert result['disk'] == 80.0
    
    def test_aggregate_empty_list(self):
        result = aggregate_metrics([], 'avg')
        
        assert result is None
    
    def test_aggregate_single_metric(self):
        metrics = [
            {'cpu_usage': 75.5, 'memory_usage': 80.0, 'disk_usage': 85.5},
        ]
        
        result_avg = aggregate_metrics(metrics, 'avg')
        result_max = aggregate_metrics(metrics, 'max')
        result_min = aggregate_metrics(metrics, 'min')
        result_median = aggregate_metrics(metrics, 'median')
        
        assert result_avg['cpu'] == 75.5
        assert result_max['cpu'] == 75.5
        assert result_min['cpu'] == 75.5
        assert result_median['cpu'] == 75.5
    
    def test_aggregate_invalid_type(self):
        metrics = [
            {'cpu_usage': 50.0},
            {'cpu_usage': 70.0},
        ]
        
        result = aggregate_metrics(metrics, 'invalid_type')
        
        assert result['cpu'] is None
        assert result['memory'] is None
        assert result['disk'] is None
    
    def test_aggregate_all_none_values(self):
        metrics = [
            {'cpu_usage': None, 'memory_usage': None, 'disk_usage': None},
            {'cpu_usage': None, 'memory_usage': None, 'disk_usage': None},
        ]
        
        result = aggregate_metrics(metrics, 'avg')
        
        assert result['cpu'] is None
        assert result['memory'] is None
        assert result['disk'] is None
        assert result['count'] == 2
    
    def test_aggregate_decimal_precision(self):
        metrics = [
            {'cpu_usage': 33.333},
            {'cpu_usage': 66.666},
        ]
        
        result = aggregate_metrics(metrics, 'avg')
        
        assert abs(result['cpu'] - 49.9995) < 0.0001
    
    def test_aggregate_different_types(self):
        metrics = [
            {'cpu_usage': 10.0, 'memory_usage': 20.0, 'disk_usage': 30.0},
            {'cpu_usage': 20.0, 'memory_usage': 40.0, 'disk_usage': 60.0},
            {'cpu_usage': 30.0, 'memory_usage': 60.0, 'disk_usage': 90.0},
        ]
        
        result_avg = aggregate_metrics(metrics, 'avg')
        result_max = aggregate_metrics(metrics, 'max')
        result_min = aggregate_metrics(metrics, 'min')
        
        assert result_avg['cpu'] == 20.0
        assert result_avg['memory'] == 40.0
        assert result_avg['disk'] == 60.0
        
        assert result_max['cpu'] == 30.0
        assert result_max['memory'] == 60.0
        assert result_max['disk'] == 90.0
        
        assert result_min['cpu'] == 10.0
        assert result_min['memory'] == 20.0
        assert result_min['disk'] == 30.0
