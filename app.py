
from flask import Flask, render_template, request, jsonify
import mysql.connector

app = Flask(
    __name__,
    template_folder="frontend",
    static_folder="frontend",
    static_url_path=""
)


# DATABASE CONNECTION
def get_db_connection():
    return mysql.connector.connect(
        host="localhost",
        user="root",
        password="dhanyaachar3109@",
        database="smart_travel"
    )


# HOME PAGE
@app.route("/")
def home():
    return render_template("index.html")


# DATABASE TEST
@app.route("/db-test")
def db_test():
    try:
        connection = get_db_connection()
        connection.close()
        return "MySQL Database Connected Successfully!"
    except Exception as e:
        return f"Database connection failed: {e}"


# SAVE TRAVEL PLAN
@app.route("/save-plan", methods=["POST"])
def save_plan():
    connection = None
    cursor = None

    try:
        data = request.get_json()

        destination = data["destination"].strip()
        travel_date = data["travelDate"]
        travellers = int(data["travellers"])
        budget = float(data["budget"])

        if not destination or not travel_date or travellers < 1 or budget <= 0:
            return jsonify({"message": "Please enter valid details."}), 400

        connection = get_db_connection()
        cursor = connection.cursor()

        sql = """
        INSERT INTO travel_plans
        (destination, travel_date, travellers, budget)
        VALUES (%s, %s, %s, %s)
        """

        cursor.execute(
            sql,
            (destination, travel_date, travellers, budget)
        )

        connection.commit()

        return jsonify({
            "message": "Travel plan saved successfully!"
        })

    except Exception as e:
        return jsonify({"message": str(e)}), 500

    finally:
        if cursor:
            cursor.close()
        if connection and connection.is_connected():
            connection.close()


# VIEW SAVED TRAVEL PLANS
@app.route("/view-plans", methods=["GET"])
def view_plans():
    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        cursor.execute("""
            SELECT id, destination,
                   DATE_FORMAT(travel_date, '%Y-%m-%d') AS travel_date,
                   travellers, budget
            FROM travel_plans
            ORDER BY id DESC
        """)

        plans = cursor.fetchall()

        return jsonify(plans)

    except Exception as e:
        return jsonify({"message": str(e)}), 500

    finally:
        if cursor:
            cursor.close()
        if connection and connection.is_connected():
            connection.close()


# DELETE TRAVEL PLAN
@app.route("/delete-plan/<int:plan_id>", methods=["DELETE"])
def delete_plan(plan_id):
    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor()

        cursor.execute(
            "DELETE FROM travel_plans WHERE id = %s",
            (plan_id,)
        )

        connection.commit()

        if cursor.rowcount == 0:
            return jsonify({"message": "Travel plan not found."}), 404

        return jsonify({
            "message": "Travel plan deleted successfully!"
        })

    except Exception as e:
        return jsonify({"message": str(e)}), 500

    finally:
        if cursor:
            cursor.close()
        if connection and connection.is_connected():
            connection.close()


# START SERVER
if __name__ == "__main__":
    app.run(debug=True)
