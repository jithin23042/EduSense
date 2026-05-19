import pandas as pd
from sklearn.tree import DecisionTreeClassifier
import joblib

data = {
    "score": [95, 88, 92, 78, 65, 72, 55, 48, 35, 25],
    "classification": [
        "Excellent",
        "Excellent",
        "Excellent",
        "Average",
        "Average",
        "Average",
        "Average",
        "Weak",
        "Weak",
        "Weak"
    ]
}

df = pd.DataFrame(data)

X = df[["score"]]
y = df["classification"]

model = DecisionTreeClassifier()

model.fit(X, y)

joblib.dump(model, "student_classifier.pkl")

print("Model trained successfully")