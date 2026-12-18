

from flask import Blueprint, request, jsonify

employee_bp = Blueprint("employees", __name__)

# Temporary employee database
employees = {}


# GET - Display all employees
@employee_bp.route("/", methods=["GET"])
def get_employees():
    return jsonify(employees), 200


# POST - Add employee
@employee_bp.route("/add", methods=["POST"])
def add_employee():
    data = request.get_json(silent=True)

    if not data:
        return jsonify({"message": "Invalid employee data"}), 400

    required_fields = [
        "employee_id", "name", "designation",
        "department", "phone", "joining_date",
        "salary", "status"
    ]

    for field in required_fields:
        if not data.get(field):
            return jsonify({
                "message": f"{field} is required"
            }), 400

    employee_id = str(data["employee_id"]).strip()

    if employee_id in employees:
        return jsonify({
            "message": "Employee ID already exists"
        }), 409

    employees[employee_id] = {
        "name": str(data["name"]).strip(),
        "designation": str(data["designation"]).strip(),
        "department": data["department"],
        "phone": data["phone"],
        "email": data.get("email", ""),
        "joining_date": data["joining_date"],
        "salary": data["salary"],
        "status": data["status"],
        "address": data.get("address", "")
    }

    return jsonify({
        "message": "Employee added successfully",
        "employee": employees[employee_id]
    }), 201


# PATCH - Update employee status
@employee_bp.route("/update/<employee_id>", methods=["PATCH"])
def update_employee(employee_id):
    if employee_id not in employees:
        return jsonify({"message": "Employee not found"}), 404

    data = request.get_json(silent=True) or {}
    status = data.get("status")

    if status not in ["Active", "Inactive"]:
        return jsonify({"message": "Invalid employee status"}), 400

    employees[employee_id]["status"] = status

    return jsonify({
        "message": "Employee status updated successfully"
    }), 200


# DELETE - Delete employee
@employee_bp.route("/delete/<employee_id>", methods=["DELETE"])
def delete_employee(employee_id):
    if employee_id not in employees:
        return jsonify({"message": "Employee not found"}), 404

    del employees[employee_id]

    return jsonify({
        "message": "Employee deleted successfully"
    }), 200
