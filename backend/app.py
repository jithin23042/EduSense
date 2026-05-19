import os
import uuid
import joblib
import pandas as pd
from datetime import datetime
from flask import Flask, request, jsonify
from flask_cors import CORS
from google.cloud import bigquery

os.environ["GOOGLE_APPLICATION_CREDENTIALS"] = "service-account.json"

app = Flask(__name__)
CORS(app)

# ── Load ML Model ───────────────────────────────────────────────
model = joblib.load("student_classifier.pkl")

PROJECT_ID = "edusense-1234567"
DATASET_ID = "edusense_db"

bq_client = bigquery.Client(project=PROJECT_ID)

# ── Register user ────────────────────────────────────────────────
@app.route("/api/register", methods=["POST"])
def register():

    data = request.get_json()

    student_id = str(uuid.uuid4())[:8]

    role = (
        "teacher"
        if data["email"].endswith("@teacher.edusense")
        else "student"
    )

    student_row = {
        "student_id": student_id,
        "name": data["name"],
        "email": data["email"],
        "class_id": data.get("class_id", "A"),
        "created_at": datetime.utcnow().isoformat(),
    }

    students_table = f"{PROJECT_ID}.{DATASET_ID}.students"

    student_errors = bq_client.insert_rows_json(
        students_table,
        [student_row]
    )

    if student_errors:
        return jsonify({"error": str(student_errors)}), 500

    user_row = {
        "student_id": student_id,
        "name": data["name"],
        "email": data["email"],
        "role": role,
        "class_id": data.get("class_id", "A"),
        "created_at": datetime.utcnow().isoformat(),
    }

    users_table = f"{PROJECT_ID}.{DATASET_ID}.users"

    user_errors = bq_client.insert_rows_json(
        users_table,
        [user_row]
    )

    if user_errors:
        return jsonify({"error": str(user_errors)}), 500

    return jsonify({
        "message": "Registered successfully",
        "student_id": student_id,
        "role": role
    }), 201


# ── Add question ────────────────────────────────────────────────
@app.route("/api/add-question", methods=["POST"])
def add_question():

    data = request.get_json()

    question_row = {
        "question_id": str(uuid.uuid4())[:8],
        "subject": data["subject"].lower(),
        "question": data["question"],
        "option1": data["option1"],
        "option2": data["option2"],
        "option3": data["option3"],
        "option4": data["option4"],
        "correct_answer": data["correct_answer"],
        "created_by": data.get("created_by", "teacher"),
        "created_at": datetime.utcnow().isoformat(),
    }

    table_ref = f"{PROJECT_ID}.{DATASET_ID}.questions"

    errors = bq_client.insert_rows_json(
        table_ref,
        [question_row]
    )

    if errors:
        return jsonify({"error": str(errors)}), 500

    return jsonify({
        "message": "Question added successfully"
    }), 201


# ── Get questions from BigQuery ─────────────────────────────────
@app.route("/api/questions", methods=["GET"])
def get_questions():

    subject = request.args.get("subject", "math").lower()

    query = f"""
        SELECT *
        FROM `{PROJECT_ID}.{DATASET_ID}.questions`
        WHERE LOWER(subject) = '{subject}'
    """

    query_rows = bq_client.query(query).result()

    questions = []

    for row in query_rows:

        questions.append({
            "question_id": row.question_id,
            "question": row.question,
            "options": [
                row.option1,
                row.option2,
                row.option3,
                row.option4
            ]
        })

    return jsonify({
        "subject": subject,
        "questions": questions
    })


# ── Submit quiz ─────────────────────────────────────────────────
@app.route("/api/submit", methods=["POST"])
def submit():

    data = request.get_json()

    student_id = data["student_id"]
    subject = data["subject"].lower()
    answers = data["answers"]

    query = f"""
        SELECT question_id, correct_answer
        FROM `{PROJECT_ID}.{DATASET_ID}.questions`
        WHERE LOWER(subject) = '{subject}'
    """

    query_rows = bq_client.query(query).result()

    correct_map = {}

    for row in query_rows:
        correct_map[row.question_id] = row.correct_answer

    rows = []

    correct_count = 0

    for question_id, selected_answer in answers.items():

        correct_answer = correct_map.get(question_id, "")

        is_correct = selected_answer == correct_answer

        if is_correct:
            correct_count += 1

        rows.append({
            "response_id": str(uuid.uuid4()),
            "student_id": student_id,
            "subject": subject,
            "question_id": question_id,
            "selected_answer": selected_answer,
            "correct_answer": correct_answer,
            "is_correct": is_correct,
            "score": 1.0 if is_correct else 0.0,
            "timestamp": datetime.utcnow().isoformat(),
        })

    table_ref = f"{PROJECT_ID}.{DATASET_ID}.quiz_responses"

    errors = bq_client.insert_rows_json(
        table_ref,
        rows
    )

    if errors:
        return jsonify({"error": str(errors)}), 500

    total = len(correct_map)

    percentage = (
        (correct_count / total) * 100
        if total > 0
        else 0
    )

    prediction_input = pd.DataFrame({
        "score": [percentage]
    })

    classification = model.predict(prediction_input)[0]

    return jsonify({
        "message": "Quiz submitted successfully",
        "score": correct_count,
        "total": total,
        "percentage": round(percentage, 2),
        "classification": classification
    })


# ── Get student results ─────────────────────────────────────────
@app.route("/api/results/<student_id>", methods=["GET"])
def get_results(student_id):

    query = f"""
        SELECT
            subject,
            COUNT(*) as total_questions,
            SUM(CASE WHEN is_correct THEN 1 ELSE 0 END)
                as correct_answers,
            ROUND(AVG(score) * 100, 2)
                as avg_score
        FROM `{PROJECT_ID}.{DATASET_ID}.quiz_responses`
        WHERE student_id = '{student_id}'
        GROUP BY subject
    """

    results = []

    for row in bq_client.query(query).result():

        results.append({
            "subject": row.subject,
            "total_questions": row.total_questions,
            "correct_answers": row.correct_answers,
            "avg_score": row.avg_score,
        })

    return jsonify({
        "student_id": student_id,
        "results": results
    })


# ── Predict student category using ML ───────────────────────────
@app.route("/api/predict/<student_id>", methods=["GET"])
def predict(student_id):

    query = f"""
        SELECT ROUND(AVG(score) * 100, 2)
            as avg_score
        FROM `{PROJECT_ID}.{DATASET_ID}.quiz_responses`
        WHERE student_id = '{student_id}'
    """

    rows = list(bq_client.query(query).result())

    if not rows or rows[0].avg_score is None:

        return jsonify({
            "error": "No data found for this student"
        }), 404

    avg_score = rows[0].avg_score

    prediction_input = pd.DataFrame({
        "score": [avg_score]
    })

    category = model.predict(prediction_input)[0]

    return jsonify({
        "student_id": student_id,
        "avg_score": avg_score,
        "category": category,
    })


# ── Health check ────────────────────────────────────────────────
@app.route("/api/health", methods=["GET"])
def health():

    return jsonify({
        "status": "EduSense API is running"
    })


# ── Run app ─────────────────────────────────────────────────────
if __name__ == "__main__":

    app.run(
        debug=False,
        host="0.0.0.0",
        port=8080
    )