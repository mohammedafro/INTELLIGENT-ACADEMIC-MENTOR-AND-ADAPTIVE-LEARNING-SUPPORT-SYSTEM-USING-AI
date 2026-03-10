import joblib
import os
import sys
from pathlib import Path

# Add backend to path to allow unpickling if custom classes are used
sys.path.insert(0, str(Path('backend').resolve()))

MODEL_PATH = Path('backend/models/model.pkl')
VECT_PATH = Path('backend/models/vectorizer.joblib')
LABEL_PATH = Path('backend/models/label_encoder.joblib')

def inspect():
    print("--- Inspecting Models ---")
    try:
        model = joblib.load(MODEL_PATH)
        print(f"Model Type: {type(model)}")
        if hasattr(model, 'classes_'):
            print(f"Model Classes: {model.classes_}")
    except Exception as e:
        print(f"Error loading model: {e}")

    try:
        vectorizer = joblib.load(VECT_PATH)
        print(f"Vectorizer Type: {type(vectorizer)}")
    except Exception as e:
        print(f"Error loading vectorizer: {e}")
        
    try:
        le = joblib.load(LABEL_PATH)
        print(f"Label Encoder Type: {type(le)}")
        if hasattr(le, 'classes_'):
            print(f"Label Encoder Classes: {le.classes_}")
    except Exception as e:
        print(f"Error loading label encoder: {e}")

if __name__ == "__main__":
    inspect()
