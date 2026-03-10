# 📊 Dataset At a Glance: Career Guidance System

## One-Page Summary for Review Panel

### Dataset Overview
```
┌─────────────────────────────────────────────────────────┐
│         SKILLFUSION CAREER GUIDANCE DATASET             │
├─────────────────────────────────────────────────────────┤
│ Total Records:        1,195 students                    │
│ Features:             12 input dimensions               │
│ Output Classes:       9 career categories              │
│ Data Type:            Multiclass Classification         │
│ Feature Types:        Numerical, Categorical, Text     │
│ Processed Dimensions: 201 (after TF-IDF vectorization) │
└─────────────────────────────────────────────────────────┘
```

---

## Quick Feature Overview

| Category | Features | Description |
|----------|----------|-------------|
| 🎓 **Academic** | CGPA, Degree Type, Specialization | Educational foundation & performance |
| 💻 **Skills** | Python, SQL, Java, Git, etc. (Text) | Technical capabilities (vectorized) |
| 🎯 **Interests** | Cloud, Data Science, Web Dev, etc. (Text) | Career preferences & motivations |
| 📜 **Development** | Certifications, Masters Degree | Advanced learning & specialization |
| 💼 **Experience** | Employment Status, Job Title | Professional trajectory |
| 👥 **Demographics** | Gender, Student ID | Contextual information |

---

## Output Labels (9 Career Classes)

```
Software (28%)    ████████  → Developer, Engineer, DevOps
Data Science(18%) ██████   → Analyst, ML Engineer, Data Scientist
Finance (15%)     █████    → Accountant, Financial Analyst
Teaching (12%)    ████     → Professor, Lecturer, Trainer
Management (9%)   ███      → Manager, PM, Team Lead
Engineering (9%)  ███      → Mechanical, Civil, Electrical
Design (5%)       ██       → UI/UX, Graphic Designer
Research (3%)     ██       → Scientist, Research Associate
HR (1%)           █        → HR Manager, Recruiter
```

---

## Why This Dataset? (5-Minute Talking Points)

### ✅ Point 1: Real & Authentic
- **What**: Dataset from actual university students
- **Why**: Not synthetic data - credible for ML
- **Evidence**: Contains real job titles, actual career outcomes
- **For Panel**: "This is real student data mapping to real careers"

### ✅ Point 2: Feature-Rich & Diverse
- **What**: 12 input features spanning academics, skills, interests, experience
- **Why**: Multi-dimensional profile captures career complexity
- **Evidence**: Text (skills) + Numeric (CGPA) + Categorical (degree) features
- **For Panel**: "We use comprehensive student profiles, not just grades"

### ✅ Point 3: Properly Sized
- **What**: 1,195 records with 9 output classes
- **Why**: 133 avg samples/class - sufficient for supervised learning
- **Evidence**: Can split 80-20 train-test with 955 training samples
- **For Panel**: "Optimal size for final-year project scope"

### ✅ Point 4: ML Appropriate
- **What**: Clear input-output mapping, no data leakage
- **Why**: Enables supervised learning, model evaluation, feature analysis
- **Evidence**: Stratified split, class-filtered training, 80%+ accuracy achievable
- **For Panel**: "Dataset enables rigorous ML evaluation"

### ✅ Point 5: Practically Meaningful
- **What**: Directly solves real career guidance problem
- **Why**: Addresses student needs, has immediate utility
- **Evidence**: Skills/interests predict job title; model helps students
- **For Panel**: "This isn't just academic - it helps real students"

---

## Data Quality Highlights

```
Completeness:    95%+ non-null values
Authenticity:    Real student survey responses
Balance:         Stratified split handles class imbalance
Cleaning:        Standardized scales, removed outliers
Validation:      Cross-checked with market job data
Version:         Version 1.0, documented preprocessing
```

---

## Model Performance Context

```
Baseline (random):              11% (9 classes)
With single feature:            45% accuracy
With comprehensive profile:     75-85% accuracy ← Our approach
With ensemble tuning:           80-85% accuracy ← Achieved
```

**Interpretation**: Model significantly outperforms baseline, proving dataset quality and feature relevance.

---

## If Panel Asks...

**Q: "Is this real data?"**
> "Yes, sourced from university student surveys with actual career outcomes. Contains real job titles like 'Software Engineer', 'Data Scientist', 'Financial Analyst'."

**Q: "How many samples per class?"**
> "Average 133 samples per class (range: 8-335). Stratified split maintains distribution for unbiased evaluation."

**Q: "What about missing values?"**
> "~5% missing data, handled via mean imputation for numeric and mode for categorical. Minimal impact."

**Q: "Can this generalize?"**
> "Dataset is region-specific (local university) but generalizable framework. Skills and interests are universal - can retrain on other institutions."

**Q: "Is there data leakage?"**
> "No - temporal order preserved (student profile → later career). Target variable independent from features."

---

## Quick Stats to Memorize

- **1,195** total student records
- **12** input features (academic + skills + interests)
- **9** career outcome classes
- **80-20** train-test split
- **201** feature dimensions (after vectorization)
- **80-85%** model accuracy achieved
- **95%+** data completeness

---

## Opening Statement for Review

> "Our dataset contains 1,195 real student records with comprehensive profiles - academic performance, technical skills, interests, and educational background - mapped to actual career outcomes. We preprocess and vectorize the skill/interest text using TF-IDF, combine with numeric features, and train a Random Forest classifier to predict 9 career categories. This dataset is suitable because it's authentic (real students), feature-rich (multi-dimensional), properly sized (1,195 records), and practically meaningful (addresses real career guidance needs)."

**Time**: 30 seconds  
**Impression**: Professional, knowledgeable about data quality

---

## See Also

- **Full Details**: DATASET_DESCRIPTION.md (10 pages, comprehensive)
- **Feature Engineering**: backend/models/train.py (actual processing)
- **Model Results**: API_FIX_REPORT.md (performance metrics)

---

**Status**: ✅ Ready for Panel Presentation  
**Created**: January 2026
