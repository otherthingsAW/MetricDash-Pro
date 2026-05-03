import sys
import os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))

from flask import Blueprint, request, jsonify
from app import db
from app.models import ServerNode, UserSettings

nodes_bp = Blueprint('nodes', __name__)

@nodes_bp.route('/', methods=['GET'])
def get_nodes():
    nodes = ServerNode.query.all()
    return jsonify([node.to_dict() for node in nodes])

@nodes_bp.route('/<int:node_id>', methods=['GET'])
def get_node(node_id):
    node = ServerNode.query.get_or_404(node_id)
    return jsonify(node.to_dict())

@nodes_bp.route('/', methods=['POST'])
def create_node():
    data = request.get_json()
    
    if not data or not data.get('name') or not data.get('ip_address'):
        return jsonify({'error': 'Name and IP address are required'}), 400
    
    node = ServerNode(
        name=data['name'],
        ip_address=data['ip_address'],
        description=data.get('description', '')
    )
    
    db.session.add(node)
    db.session.flush()
    
    settings = UserSettings(node_id=node.id)
    db.session.add(settings)
    
    db.session.commit()
    
    return jsonify(node.to_dict()), 201

@nodes_bp.route('/<int:node_id>', methods=['PUT'])
def update_node(node_id):
    node = ServerNode.query.get_or_404(node_id)
    data = request.get_json()
    
    if not data:
        return jsonify({'error': 'No data provided'}), 400
    
    if 'name' in data:
        node.name = data['name']
    if 'ip_address' in data:
        node.ip_address = data['ip_address']
    if 'description' in data:
        node.description = data['description']
    if 'status' in data:
        node.status = data['status']
    
    db.session.commit()
    return jsonify(node.to_dict())

@nodes_bp.route('/<int:node_id>', methods=['DELETE'])
def delete_node(node_id):
    node = ServerNode.query.get_or_404(node_id)
    
    db.session.delete(node)
    db.session.commit()
    
    return jsonify({'message': 'Node deleted successfully'}), 200
