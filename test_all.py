import os
import sys
from dotenv import load_dotenv
import google.generativeai as genai

env_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'backend', '.env')
load_dotenv(dotenv_path=env_path)
key = os.getenv("GEMINI_API_KEY")
genai.configure(api_key=key)

import time

working_models = []
for m in genai.list_models():
    if 'generateContent' in m.supported_generation_methods:
        model_name = m.name.replace('models/', '')
        print(f"Testing {model_name}...")
        try:
            model = genai.GenerativeModel(model_name)
            resp = model.generate_content("Hi")
            print(f"SUCCESS: {model_name}")
            working_models.append(model_name)
            break # Just need one working model
        except Exception as e:
            err = str(e)
            if "429" in err:
                print(f"FAIL {model_name}: 429 Quota Exceeded")
            elif "404" in err:
                print(f"FAIL {model_name}: 404 Not Found")
            else:
                print(f"FAIL {model_name}: {err[:50]}")
        time.sleep(1)

print("Working models found:", working_models)
