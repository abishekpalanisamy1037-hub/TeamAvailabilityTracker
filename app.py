
from flask import Flask, render_template, request, jsonify
import sqlite3

app = Flask(__name__)

DATABASE = "database.db"


# Database connection
def get_db():
    conn = sqlite3.connect(DATABASE)
    conn.row_factory = sqlite3.Row
    return conn


# Create database and table
def init_db():
    conn = get_db()

    conn.execute("""
        CREATE TABLE IF NOT EXISTS team (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            role TEXT NOT NULL,
            available BOOLEAN DEFAULT 1
        )
    """)

    count = conn.execute("SELECT COUNT(*) FROM team").fetchone()[0]

    if count == 0:
        members = [
            ("Abishek", "Developer", 1),
            ("Harshad", "Designer", 0),
            ("Jayanth", "Backend Developer", 1),
            ("Arun", "Frontend Developer", 1),
            ("Karthik", "Tester", 0)
        ]

        conn.executemany(
            "INSERT INTO team (name, role, available) VALUES (?, ?, ?)",
            members
        )

    conn.commit()
    conn.close()


# Home page
@app.route("/")
def home():
    return render_template("index.html")


# Get all team members
@app.route("/api/team")
def get_team():
    conn = get_db()
    members = conn.execute("SELECT * FROM team").fetchall()
    conn.close()

    return jsonify([dict(member) for member in members])


# Update availability
@app.route("/api/team/<int:member_id>", methods=["POST"])
def update_availability(member_id):
    data = request.get_json()
    available = data.get("available")

    if type(available) is not bool:
        return jsonify({"error": "Invalid availability value"}), 400

    conn = get_db()

    cursor = conn.execute(
        "UPDATE team SET available = ? WHERE id = ?",
        (int(available), member_id)
    )

    conn.commit()
    conn.close()

    if cursor.rowcount == 0:
        return jsonify({"error": "Member not found"}), 404

    return jsonify({
        "success": True,
        "available": available
    })


# Add new team member
@app.route("/api/team", methods=["POST"])
def add_member():
    data = request.get_json()

    name = data.get("name", "").strip()
    role = data.get("role", "").strip()

    if not name or not role:
        return jsonify({"error": "Name and role are required"}), 400

    conn = get_db()

    cursor = conn.execute(
        "INSERT INTO team (name, role, available) VALUES (?, ?, ?)",
        (name, role, 1)
    )

    conn.commit()
    member_id = cursor.lastrowid
    conn.close()

    return jsonify({
        "success": True,
        "id": member_id,
        "name": name,
        "role": role,
        "available": True
    }), 201

# Delete team member
@app.route("/api/team/<int:member_id>", methods=["DELETE"])
def delete_member(member_id):
    conn = get_db()

    cursor = conn.execute(
        "DELETE FROM team WHERE id = ?",
        (member_id,)
    )

    conn.commit()
    conn.close()

    if cursor.rowcount == 0:
        return jsonify({"error": "Member not found"}), 404

    return jsonify({"success": True})

if __name__ == "__main__":
    init_db()
    app.run(debug=True, port=5003)
