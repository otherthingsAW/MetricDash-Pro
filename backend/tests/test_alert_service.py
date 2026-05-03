import pytest
from datetime import datetime
from backend.app.services.alert_service import should_trigger_alert, AlertService

class TestShouldTriggerAlert:
    
    def test_should_trigger_when_value_exceeds_threshold(self):
        assert should_trigger_alert(90.0, 80.0) == True
        assert should_trigger_alert(85.5, 80.0) == True
        assert should_trigger_alert(100.0, 80.0) == True
    
    def test_should_not_trigger_when_value_below_threshold(self):
        assert should_trigger_alert(70.0, 80.0) == False
        assert should_trigger_alert(0.0, 80.0) == False
        assert should_trigger_alert(79.9, 80.0) == False
    
    def test_should_not_trigger_when_value_equals_threshold(self):
        assert should_trigger_alert(80.0, 80.0) == False
    
    def test_should_not_trigger_when_disabled(self):
        assert should_trigger_alert(90.0, 80.0, enabled=False) == False
        assert should_trigger_alert(100.0, 50.0, enabled=False) == False
    
    def test_should_not_trigger_when_actual_value_is_none(self):
        assert should_trigger_alert(None, 80.0) == False
    
    def test_should_not_trigger_when_threshold_is_none(self):
        assert should_trigger_alert(90.0, None) == False
    
    def test_should_not_trigger_when_both_are_none(self):
        assert should_trigger_alert(None, None) == False
    
    def test_edge_cases(self):
        assert should_trigger_alert(0.0, 0.0) == False
        assert should_trigger_alert(0.1, 0.0) == True
        assert should_trigger_alert(100.0, 100.0) == False
        assert should_trigger_alert(100.0, 99.9) == True


class TestAlertService:
    
    def test_check_thresholds_cpu_exceeds(self):
        class MockMetricData:
            def __init__(self):
                self.cpu_usage = 90.0
                self.memory_usage = 70.0
                self.disk_usage = 75.0
                self.node_id = 1
        
        class MockSettings:
            def __init__(self):
                self.cpu_threshold = 80.0
                self.memory_threshold = 80.0
                self.disk_threshold = 85.0
                self.cpu_alert_enabled = True
                self.memory_alert_enabled = True
                self.disk_alert_enabled = True
        
        metric = MockMetricData()
        settings = MockSettings()
        
        alerts = AlertService.check_thresholds(metric, settings)
        
        assert len(alerts) == 1
        assert alerts[0]['metric_type'] == 'cpu'
        assert alerts[0]['threshold_value'] == 80.0
        assert alerts[0]['actual_value'] == 90.0
        assert 'CPU usage' in alerts[0]['message']
    
    def test_check_thresholds_memory_exceeds(self):
        class MockMetricData:
            def __init__(self):
                self.cpu_usage = 70.0
                self.memory_usage = 90.0
                self.disk_usage = 75.0
                self.node_id = 1
        
        class MockSettings:
            def __init__(self):
                self.cpu_threshold = 80.0
                self.memory_threshold = 80.0
                self.disk_threshold = 85.0
                self.cpu_alert_enabled = True
                self.memory_alert_enabled = True
                self.disk_alert_enabled = True
        
        metric = MockMetricData()
        settings = MockSettings()
        
        alerts = AlertService.check_thresholds(metric, settings)
        
        assert len(alerts) == 1
        assert alerts[0]['metric_type'] == 'memory'
        assert alerts[0]['actual_value'] == 90.0
    
    def test_check_thresholds_disk_exceeds(self):
        class MockMetricData:
            def __init__(self):
                self.cpu_usage = 70.0
                self.memory_usage = 70.0
                self.disk_usage = 90.0
                self.node_id = 1
        
        class MockSettings:
            def __init__(self):
                self.cpu_threshold = 80.0
                self.memory_threshold = 80.0
                self.disk_threshold = 85.0
                self.cpu_alert_enabled = True
                self.memory_alert_enabled = True
                self.disk_alert_enabled = True
        
        metric = MockMetricData()
        settings = MockSettings()
        
        alerts = AlertService.check_thresholds(metric, settings)
        
        assert len(alerts) == 1
        assert alerts[0]['metric_type'] == 'disk'
        assert alerts[0]['actual_value'] == 90.0
    
    def test_check_thresholds_multiple_exceeds(self):
        class MockMetricData:
            def __init__(self):
                self.cpu_usage = 90.0
                self.memory_usage = 85.0
                self.disk_usage = 90.0
                self.node_id = 1
        
        class MockSettings:
            def __init__(self):
                self.cpu_threshold = 80.0
                self.memory_threshold = 80.0
                self.disk_threshold = 85.0
                self.cpu_alert_enabled = True
                self.memory_alert_enabled = True
                self.disk_alert_enabled = True
        
        metric = MockMetricData()
        settings = MockSettings()
        
        alerts = AlertService.check_thresholds(metric, settings)
        
        assert len(alerts) == 3
        metric_types = [a['metric_type'] for a in alerts]
        assert 'cpu' in metric_types
        assert 'memory' in metric_types
        assert 'disk' in metric_types
    
    def test_check_thresholds_none_values(self):
        class MockMetricData:
            def __init__(self):
                self.cpu_usage = None
                self.memory_usage = None
                self.disk_usage = None
                self.node_id = 1
        
        class MockSettings:
            def __init__(self):
                self.cpu_threshold = 80.0
                self.memory_threshold = 80.0
                self.disk_threshold = 85.0
                self.cpu_alert_enabled = True
                self.memory_alert_enabled = True
                self.disk_alert_enabled = True
        
        metric = MockMetricData()
        settings = MockSettings()
        
        alerts = AlertService.check_thresholds(metric, settings)
        
        assert len(alerts) == 0
    
    def test_check_thresholds_disabled_alerts(self):
        class MockMetricData:
            def __init__(self):
                self.cpu_usage = 90.0
                self.memory_usage = 90.0
                self.disk_usage = 90.0
                self.node_id = 1
        
        class MockSettings:
            def __init__(self):
                self.cpu_threshold = 80.0
                self.memory_threshold = 80.0
                self.disk_threshold = 85.0
                self.cpu_alert_enabled = False
                self.memory_alert_enabled = False
                self.disk_alert_enabled = False
        
        metric = MockMetricData()
        settings = MockSettings()
        
        alerts = AlertService.check_thresholds(metric, settings)
        
        assert len(alerts) == 0
    
    def test_check_thresholds_mixed_enabled(self):
        class MockMetricData:
            def __init__(self):
                self.cpu_usage = 90.0
                self.memory_usage = 90.0
                self.disk_usage = 90.0
                self.node_id = 1
        
        class MockSettings:
            def __init__(self):
                self.cpu_threshold = 80.0
                self.memory_threshold = 80.0
                self.disk_threshold = 85.0
                self.cpu_alert_enabled = True
                self.memory_alert_enabled = False
                self.disk_alert_enabled = True
        
        metric = MockMetricData()
        settings = MockSettings()
        
        alerts = AlertService.check_thresholds(metric, settings)
        
        assert len(alerts) == 2
        metric_types = [a['metric_type'] for a in alerts]
        assert 'cpu' in metric_types
        assert 'disk' in metric_types
        assert 'memory' not in metric_types
