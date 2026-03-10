import sys
from pathlib import Path

# Add backend directory to path so we can import app
backend_dir = Path(__file__).parent / 'backend'
sys.path.insert(0, str(backend_dir))

from app import app

if __name__ == '__main__':
    print("Starting SkillFusion Core Backend...")
    from app import app
    print("Serving from: ", backend_dir)
    app.run(port=5000, debug=True)
