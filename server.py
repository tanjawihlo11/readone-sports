from flask import Flask, jsonify, request, send_from_directory, send_file
from flask_cors import CORS
import json, os, datetime, re

app = Flask(__name__, static_folder=".")
CORS(app)

CONTACTS_FILE = os.path.join(os.path.dirname(__file__), "api", "contacts.json")

def load_json(path, default=[]):
    if not os.path.exists(path): return default
    with open(path) as f: return json.load(f)

def save_json(path, data):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "w") as f: json.dump(data, f, indent=2)

@app.route("/")
def index():
    return send_file(os.path.join(os.path.dirname(__file__), "index.html"))

@app.route("/<path:path>")
def static_files(path):
    return send_from_directory(os.path.dirname(__file__), path)

@app.route("/api/contact", methods=["POST"])
def contact():
    data = request.get_json()
    if not data.get("name", "").strip():
        return jsonify({"success": False, "error": "Name is required"}), 400
    contacts = load_json(CONTACTS_FILE)
    contacts.append({
        "id": len(contacts) + 1,
        "name": data["name"].strip(),
        "info": data.get("email", ""),
        "message": data.get("message", ""),
        "timestamp": datetime.datetime.utcnow().isoformat()
    })
    save_json(CONTACTS_FILE, contacts)
    return jsonify({"success": True, "message": "Message received. Welcome to the family."})

if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5001))
    print("\n  READONE SPORTS — http://localhost:" + str(port) + "\n")
    app.run(debug=False, port=port, host="0.0.0.0")
