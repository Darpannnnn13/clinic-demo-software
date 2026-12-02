from __future__ import annotations

from datetime import date
from pathlib import Path
from threading import Lock

from flask import Flask, jsonify, request, send_from_directory


BASE_DIR = Path(__file__).resolve().parent
app = Flask(__name__, static_folder="static")
data_lock = Lock()


def today_string() -> str:
    return date.today().isoformat()


def make_appointments() -> list[dict[str, object]]:
    today = today_string()
    patients = [
        ("Priya Mehta", "PM", "10:00 AM", "General consultation", "Checked in", "#e7f3ff", "#3476ba"),
        ("Rohan Verma", "RV", "10:30 AM", "Tooth pain", "Scheduled", "#fff0e8", "#c7774d"),
        ("Ananya Iyer", "AI", "11:00 AM", "Dental cleaning", "Scheduled", "#f0eafe", "#8664bd"),
        ("Kabir Khanna", "KK", "11:30 AM", "Root canal follow-up", "Checked in", "#e4f5ef", "#44967a"),
        ("Meera Kapoor", "MK", "12:00 PM", "General consultation", "Scheduled", "#fdeaf0", "#bf6680"),
        ("Arjun Nair", "AN", "02:00 PM", "Routine check-up", "Completed", "#e8eefb", "#627ab4"),
        ("Sara Fernandes", "SF", "02:30 PM", "Dental cleaning", "Completed", "#f9efe2", "#b5864d"),
        ("Dev Malhotra", "DM", "03:00 PM", "Tooth pain", "Scheduled", "#e8f4f4", "#438b8b"),
    ]
    return [
        {
            "id": index,
            "patient": name,
            "initials": initials,
            "phone": f"+91 98{index:02d} 45{index:02d} 67{index:02d}",
            "time": time,
            "doctor": "Dr. Aarav Sharma",
            "visit_type": visit_type,
            "status": status,
            "date": today,
            "avatar_bg": avatar_bg,
            "avatar_color": avatar_color,
        }
        for index, (name, initials, time, visit_type, status, avatar_bg, avatar_color) in enumerate(patients, start=1)
    ]


appointments = make_appointments()
next_id = len(appointments) + 1


@app.get("/")
def dashboard():
    return send_from_directory(BASE_DIR, "clinic-demo.html")


@app.get("/api/dashboard")
def dashboard_data():
    today = today_string()
    todays_appointments = [item for item in appointments if item["date"] == today]
    waiting = sum(item["status"] == "Scheduled" for item in todays_appointments)
    return jsonify(
        {
            "total_patients": 1284,
            "today_appointments": len(todays_appointments),
            "waiting_patients": waiting,
            "monthly_revenue": 248500,
            "appointments": sorted(todays_appointments, key=lambda item: item["time"]),
        }
    )


@app.get("/api/appointments")
def list_appointments():
    today = today_string()
    todays_appointments = [item for item in appointments if item["date"] == today]
    return jsonify(sorted(todays_appointments, key=lambda item: item["time"]))


@app.post("/api/appointments")
def create_appointment():
    global next_id

    payload = request.get_json(silent=True)
    if not isinstance(payload, dict):
        return jsonify({"error": "A valid appointment payload is required."}), 400

    patient = payload.get("patient")
    phone = payload.get("phone")
    appointment_date = payload.get("date")
    time = payload.get("time")
    visit_type = payload.get("visit_type", "General consultation")
    if not all(isinstance(value, str) and value.strip() for value in (patient, phone, appointment_date, time)):
        return jsonify({"error": "Patient, phone, date, and time are required."}), 400

    patient = patient.strip()
    phone = phone.strip()
    visit_type = visit_type.strip() if isinstance(visit_type, str) else ""
    if len(patient) > 70 or len(phone) > 16 or len(visit_type) > 60:
        return jsonify({"error": "One or more fields exceed the allowed length."}), 400
    if len(phone) < 7 or not any(character.isdigit() for character in phone):
        return jsonify({"error": "Enter a valid phone number."}), 400
    try:
        parsed_date = date.fromisoformat(appointment_date)
    except ValueError:
        return jsonify({"error": "Enter a valid appointment date."}), 400
    if parsed_date < date.today():
        return jsonify({"error": "Appointments cannot be booked in the past."}), 400

    allowed_times = {
        "10:00 AM", "10:30 AM", "11:00 AM", "11:30 AM", "12:00 PM", "12:30 PM",
        "02:00 PM", "02:30 PM", "03:00 PM", "03:30 PM", "04:00 PM", "04:30 PM",
        "05:00 PM", "05:30 PM",
    }
    if time not in allowed_times:
        return jsonify({"error": "Choose an available appointment time."}), 400

    initials = "".join(part[0] for part in patient.split()[:2]).upper()
    palette = [("#e7f3ff", "#3476ba"), ("#f0eafe", "#8664bd"), ("#e4f5ef", "#44967a"), ("#fdeaf0", "#bf6680")]
    avatar_bg, avatar_color = palette[next_id % len(palette)]
    with data_lock:
        appointment = {
            "id": next_id,
            "patient": patient,
            "initials": initials,
            "phone": phone,
            "time": time,
            "doctor": "Dr. Aarav Sharma",
            "visit_type": visit_type or "General consultation",
            "status": "Scheduled",
            "date": appointment_date,
            "avatar_bg": avatar_bg,
            "avatar_color": avatar_color,
        }
        appointments.append(appointment)
        next_id += 1
    return jsonify(appointment), 201


@app.patch("/api/appointments/<int:appointment_id>")
def update_appointment(appointment_id: int):
    payload = request.get_json(silent=True)
    status = payload.get("status") if isinstance(payload, dict) else None
    if status not in {"Scheduled", "Checked in", "Completed", "Cancelled"}:
        return jsonify({"error": "Choose a valid appointment status."}), 400

    with data_lock:
        appointment = next((item for item in appointments if item["id"] == appointment_id), None)
        if appointment is None:
            return jsonify({"error": "Appointment not found."}), 404
        appointment["status"] = status
    return jsonify(appointment)


if __name__ == "__main__":
    app.run(debug=True)
