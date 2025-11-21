from services.text_analysis import analyze_text
import json

def test_analysis():
    test_cases = [
        "hey i wanna go there.",
        "thx for the email.",
        "i gotta leave asap.",
        "This is a correct sentence."
    ]
    
    for text in test_cases:
        print(f"--- Testing: '{text}' ---")
        result = analyze_text(text)
        print(json.dumps(result, indent=2))
        print("\n")

if __name__ == "__main__":
    test_analysis()
