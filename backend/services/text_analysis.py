import re

def analyze_text(text: str):
    """
    Analyze text for grammar and professional tone issues.
    Returns a dictionary with issues, a corrected version, and a quality score.
    """
    if not text or len(text.strip()) == 0:
        return {
            "original_text": text,
            "corrected_text": text,
            "issues": [],
            "quality_score": 0
        }
    
    issues = []
    corrected_text = text
    issue_count = 0

    # 1. Tone Checks (Informal to Professional)
    tone_map = {
        r"\bgonna\b": "going to",
        r"\bwanna\b": "want to",
        r"\bgotta\b": "have to",
        r"\bcuz\b": "because",
        r"\bcos\b": "because",
        r"\bhey\b": "Hello",
        r"\bhi\b": "Hello",
        r"\bthx\b": "thanks",
        r"\bplz\b": "please",
        r"\bu\b": "you",
        r"\br\b": "are",
        r"\bur\b": "your",
        r"\bbtw\b": "by the way",
        r"\bfyi\b": "for your information",
        r"\basap\b": "as soon as possible",
        r"\bguys\b": "team",
        r"\bawesome\b": "excellent",
        r"\bcool\b": "great",
        r"\byeah\b": "yes",
        r"\bnope\b": "no",
        r"\byep\b": "yes",
        r"\bkinda\b": "kind of",
        r"\bsorta\b": "sort of",
    }

    for pattern, replacement in tone_map.items():
        matches = list(re.finditer(pattern, corrected_text, re.IGNORECASE))
        if matches:
            issue_count += len(matches)
            issues.append({
                "type": "Tone",
                "original": pattern.replace(r"\b", ""),
                "suggestion": replacement,
                "description": f"'{pattern.replace(r'\\b', '')}' is informal. Consider using '{replacement}'."
            })
            corrected_text = re.sub(pattern, replacement, corrected_text, flags=re.IGNORECASE)

    # 2. Grammar Checks (Capitalization & Punctuation)
    sentences = re.split(r'(?<=[.!?])\s+', corrected_text)
    new_sentences = []
    
    for sentence in sentences:
        if not sentence.strip():
            continue
            
        temp_sentence = sentence
        
        # Capitalization
        if len(temp_sentence) > 0 and not temp_sentence[0].isupper():
            issue_count += 1
            issues.append({
                "type": "Grammar",
                "original": temp_sentence[0],
                "suggestion": temp_sentence[0].upper(),
                "description": "Sentences should start with a capital letter."
            })
            temp_sentence = temp_sentence[0].upper() + temp_sentence[1:]
            
        # Punctuation
        if len(temp_sentence) > 0 and temp_sentence[-1] not in ['.', '!', '?']:
            issue_count += 1
            issues.append({
                "type": "Grammar",
                "original": "end of sentence",
                "suggestion": ".",
                "description": "Sentences should end with punctuation."
            })
            temp_sentence += "."
             
        new_sentences.append(temp_sentence)
        
    corrected_text = " ".join(new_sentences)
    
    # Calculate Quality Score (85-99%)
    # Score varies based on issue density
    word_count = len(text.split())
    if word_count == 0:
        quality_score = 85
    else:
        # Calculate issue density (issues per word)
        issue_density = issue_count / word_count
        
        # Map issue density to score range (85-99%)
        # 0 issues = 99%
        # Very few issues (< 5% density) = 95-99%
        # Moderate issues (5-15% density) = 90-95%
        # Many issues (> 15% density) = 85-90%
        
        if issue_count == 0:
            quality_score = 99
        elif issue_density < 0.05:  # Less than 5% of words have issues
            quality_score = 95 + (1 - issue_density / 0.05) * 4  # 95-99%
        elif issue_density < 0.15:  # 5-15% of words have issues
            quality_score = 90 + (1 - (issue_density - 0.05) / 0.10) * 5  # 90-95%
        else:  # More than 15% of words have issues
            quality_score = 85 + min(5, (1 - (issue_density - 0.15) / 0.20) * 5)  # 85-90%

    return {
        "original_text": text,
        "corrected_text": corrected_text,
        "issues": issues,
        "quality_score": round(quality_score)
    }
