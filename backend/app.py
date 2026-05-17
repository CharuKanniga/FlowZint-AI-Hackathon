import os
from flask import Flask, request, jsonify
from flask_cors import CORS
from flask_sqlalchemy import SQLAlchemy
from dotenv import load_dotenv
from routes.chat import chat_bp
from routes.upload import upload_bp
from routes.graph import graph_bp

load_dotenv()

app = Flask(__name__)
CORS(app)

# Configure PostgreSQL Database
# If no DATABASE_URL is provided, fallback to a local SQLite for immediate dev/testing
app.config['SQLALCHEMY_DATABASE_URI'] = os.getenv('DATABASE_URL', 'sqlite:///local_dev.db')
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
db = SQLAlchemy(app)


# --- Database Models ---
class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    email = db.Column(db.String(120), unique=True, nullable=False)
    # Add other fields as needed

class Task(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(255), nullable=False)
    status = db.Column(db.String(50), default='pending')

# --- Routes ---
@app.route('/health', methods=['GET'])
def health_check():
    return jsonify({"status": "healthy", "message": "SecondBrain AI Backend is running."})

# Register Blueprints
app.register_blueprint(chat_bp)
app.register_blueprint(upload_bp)
app.register_blueprint(graph_bp)



if __name__ == '__main__':
    with app.app_context():
        db.create_all()
    app.run(debug=True, port=5000)
