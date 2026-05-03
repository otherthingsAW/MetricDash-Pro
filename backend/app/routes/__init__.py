import sys
import os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))

from app.routes.nodes import nodes_bp
from app.routes.settings import settings_bp
from app.routes.metrics import metrics_bp

__all__ = ['nodes_bp', 'settings_bp', 'metrics_bp']
