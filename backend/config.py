import os

basedir = os.path.abspath(os.path.dirname(__file__))

class Config:
    SECRET_KEY = os.environ.get('SECRET_KEY') or 'metricdash-pro-secret-key'
    SQLALCHEMY_DATABASE_URI = os.environ.get('DATABASE_URL') or \
        'sqlite:///' + os.path.join(basedir, 'app.db')
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    
    DATA_COLLECTION_INTERVAL = 60
    
    DEFAULT_ALERT_THRESHOLDS = {
        'cpu': 80.0,
        'memory': 80.0,
        'disk': 85.0
    }
    
    DEFAULT_ALERT_ENABLED = {
        'cpu': True,
        'memory': True,
        'disk': True
    }

class DevelopmentConfig(Config):
    DEBUG = True

class ProductionConfig(Config):
    DEBUG = False

config = {
    'development': DevelopmentConfig,
    'production': ProductionConfig,
    'default': DevelopmentConfig
}
