import os
from pathlib import Path
import json
import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.feature_extraction.text import CountVectorizer
from sklearn.preprocessing import LabelEncoder
from sklearn.metrics import classification_report, accuracy_score
from joblib import dump


ROOT = Path(__file__).resolve().parents[2]
DATA_PATH = ROOT / 'dataset' / 'data_set.csv'
OUT_DIR = Path(__file__).resolve().parents[1]
MODEL_OUT = OUT_DIR / 'model.pkl'
VECT_OUT = OUT_DIR / 'vectorizer.joblib'
LABEL_OUT = OUT_DIR / 'label_encoder.joblib'


def _safe_read_csv(path: Path) -> pd.DataFrame:
    return pd.read_csv(path, encoding='utf-8', low_memory=False)


def map_job_to_category(title: str) -> str:
    if not isinstance(title, str) or title.strip().upper() in ('NA', ''):
        return None
    t = title.lower()
    mapping = {
        'software': ['software', 'developer', 'engineer', 'programmer', 'full stack', 'backend', 'front end', 'front-end', 'front-end developer', 'devops', 'devops engineer', 'associate consultant', 'consultant'],
        'data_science': ['data', 'data scientist', 'data analyst', 'data science', 'machine learning', 'ml', 'data analyst', 'analyst'],
        'finance': ['finance', 'financial', 'account', 'bank', 'investment', 'analyst'],
        'teaching': ['teacher', 'lecturer', 'professor', 'teaching', 'assistant professor', 'tutor'],
        'design': ['designer', 'design', 'ux', 'ui', 'graphic'],
        'management': ['manager', 'managerial', 'product manager', 'project manager', 'pm'],
        'engineering': ['engineer', 'engineering', 'mechanical', 'civil', 'electrical', 'vlsi', 'embedded', 'instrumentation'],
        'research': ['research', 'researcher', 'research associate', 'scientist'],
        'hr': ['hr', 'human resource', 'recruiter'],
    }
    for cat, keys in mapping.items():
        for k in keys:
            if k in t:
                return cat
    return 'other'


def run():
    print(f"Loading data from {DATA_PATH}")
    df = _safe_read_csv(DATA_PATH)

    # Simplify column names
    df_columns = list(df.columns)
    # expected positions based on provided dataset
    # columns: name, gender, ug_course, ug_specialization, interests, skills, cgpa, certification, cert_title, working, job_title, masters_field
    col_map = {}
    if len(df_columns) >= 11:
        col_map = {
            df_columns[0]: 'name',
            df_columns[1]: 'gender',
            df_columns[2]: 'ug_course',
            df_columns[3]: 'ug_specialization',
            df_columns[4]: 'interests',
            df_columns[5]: 'skills',
            df_columns[6]: 'cgpa',
            df_columns[7]: 'certification',
            df_columns[8]: 'cert_title',
            df_columns[9]: 'working',
            df_columns[10]: 'job_title',
        }
        df = df.rename(columns=col_map)

    # keep relevant columns
    df = df[[c for c in ['skills', 'interests', 'cgpa', 'gender', 'job_title'] if c in df.columns]]

    # clean cgpa
    df['cgpa'] = pd.to_numeric(df['cgpa'], errors='coerce')
    df['cgpa'] = df['cgpa'].replace(0, np.nan)
    df['cgpa'] = df['cgpa'].fillna(df['cgpa'].median())

    # combine skills + interests into a text field for vectorization
    df['skills_text'] = (df.get('skills', '').fillna('') + ' ' + df.get('interests', '').fillna('')).astype(str)
    df['skills_text'] = df['skills_text'].str.replace(';', ' ').str.replace(',', ' ')

    # map job_title -> career category
    df['career'] = df['job_title'].apply(map_job_to_category) if 'job_title' in df.columns else None
    df = df[df['career'].notnull()]

    # vectorize skills_text
    vect = CountVectorizer(max_features=200, stop_words='english')
    X_text = vect.fit_transform(df['skills_text'].astype(str))

    # numeric features
    X_num = df[['cgpa']].to_numpy()

    # combine
    from scipy.sparse import hstack, csr_matrix

    X = hstack([X_text, X_num])
    X = csr_matrix(X)  # Convert to CSR format for efficient indexing

    # target
    le = LabelEncoder()
    y = le.fit_transform(df['career'])

    # Filter out classes with too few samples (handle imbalance)
    y_counts = pd.Series(y).value_counts()
    valid_classes = y_counts[y_counts >= 5].index.tolist()
    valid_indices = np.where(pd.Series(y).isin(valid_classes))[0]
    X = X[valid_indices]
    y = y[valid_indices]
    
    if len(np.unique(y)) < 2:
        print("ERROR: Not enough classes after filtering. Dataset may be too imbalanced.")
        return
    
    # Try stratified split, fallback to regular split if too imbalanced
    try:
        X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)
    except ValueError:
        print("WARNING: stratification not possible, using regular split")
        X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

    model = RandomForestClassifier(n_estimators=100, random_state=42, n_jobs=-1)
    print("Training model...")
    model.fit(X_train, y_train)

    y_pred = model.predict(X_test)
    print("Accuracy:", accuracy_score(y_test, y_pred))
    # Only report on the classes that made it through filtering
    valid_class_names = [le.classes_[c] for c in valid_classes]
    print(classification_report(y_test, y_pred, target_names=valid_class_names, labels=valid_classes))

    # ensure out dir exists
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    dump(model, MODEL_OUT)
    dump(vect, VECT_OUT)
    dump(le, LABEL_OUT)

    # save a small metadata file
    meta = {
        'model': str(MODEL_OUT),
        'vectorizer': str(VECT_OUT),
        'label_encoder': str(LABEL_OUT),
        'classes': le.classes_.tolist()
    }
    with open(OUT_DIR / 'model_meta.json', 'w', encoding='utf-8') as f:
        json.dump(meta, f, indent=2)

    print(f"Saved model to {MODEL_OUT}")
    print(f"Saved vectorizer to {VECT_OUT}")
    print(f"Saved label encoder to {LABEL_OUT}")


if __name__ == '__main__':
    run()
