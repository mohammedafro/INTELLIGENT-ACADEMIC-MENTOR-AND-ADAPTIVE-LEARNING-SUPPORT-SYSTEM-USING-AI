import numpy as np
from typing import List, Dict, Any, Optional

def predict_career_path(model, vectorizer, label_encoder, skills: str, interests: str, cgpa: float = 7.0) -> Optional[List[Dict[str, Any]]]:
    """
    Predict career path based on skills and interests using the loaded ML model.
    Expected features: 200 (text) + 1 (numeric: cgpa) = 201 features.
    """
    if not model or not vectorizer:
        return None
        
    try:
        from scipy.sparse import hstack, csr_matrix
        
        # Combine features similar to how the model was trained
        input_text = f"{skills} {interests}"
        
        # Vectorize (200 features)
        X_text = vectorizer.transform([input_text])
        
        # Add numeric feature (cgpa)
        X_num = np.array([[float(cgpa)]])
        
        # Combine into 201 features
        X = hstack([X_text, X_num])
        X = csr_matrix(X)
        
        # Predict Probabilities if supported, else predict
        if hasattr(model, "predict_proba"):
            probs = model.predict_proba(X)[0]
            top_Indices = np.argsort(probs)[::-1][:3] # Top 3
            
            predictions = []
            for idx in top_Indices:
                if label_encoder:
                    # Handle both integer and array input for inverse_transform
                    label = label_encoder.inverse_transform([idx])[0]
                else:
                    label = str(idx) # Fallback
                
                predictions.append({
                    'career': label,
                    'score': float(probs[idx])
                })
            return predictions
        else:
            # Simple predict
            pred_idx = model.predict(X)[0]
            if label_encoder:
                label = label_encoder.inverse_transform([pred_idx])[0]
            else:
                label = str(pred_idx)
                
            return [{
                'career': label,
                'score': 0.95 # Confidence placeholder
            }]
            
    except Exception as e:
        print(f"[ML Error] Prediction failed: {e}")
        return None

def get_career_resources(career_name: str) -> List[Dict[str, str]]:
    """
    Map career names to relevant resources.
    In a real app, this would query a resource database.
    """
    career_lower = career_name.lower()
    
    # Default common resources
    resources = [
        {'title': f'{career_name} Roadmap', 'link': 'https://roadmap.sh', 'type': 'guide'},
        {'title': 'Coursera Specializations', 'link': 'https://coursera.org', 'type': 'course'}
    ]
    
    if 'data' in career_lower or 'scientist' in career_lower:
        resources = [
            {'title': 'Data Science Handbook', 'link': 'https://jakevdp.github.io/PythonDataScienceHandbook/', 'type': 'book'},
            {'title': 'Kaggle Datasets', 'link': 'https://www.kaggle.com/datasets', 'type': 'repo'},
            {'title': 'Fast.ai', 'link': 'https://www.fast.ai/', 'type': 'course'}
        ]
    elif 'web' in career_lower or 'developer' in career_lower or 'software' in career_lower:
        resources = [
            {'title': 'MDN Web Docs', 'link': 'https://developer.mozilla.org', 'type': 'doc'},
            {'title': 'FreeCodeCamp', 'link': 'https://www.freecodecamp.org/', 'type': 'course'},
            {'title': 'Clean Code', 'link': 'https://www.amazon.com/Clean-Code-Handbook-Software-Craftsmanship/dp/0132350882', 'type': 'book'}
        ]
    elif 'teacher' in career_lower or 'teaching' in career_lower:
        resources = [
             {'title': 'Effective Teaching Strategies', 'link': 'https://www.coursera.org/learn/teach', 'type': 'course'},
             {'title': 'Khan Academy for Teachers', 'link': 'https://www.khanacademy.org/teachers', 'type': 'tool'}
        ]
        
    return resources
