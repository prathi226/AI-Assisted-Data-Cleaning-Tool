import pandas as pd
import numpy as np
import re

def analyze_data(data: dict):
    """
    Analyze the data and return a list of suggestions and a quality score (85-99%).
    """
    df = pd.DataFrame(data)
    suggestions = []
    total_cells = df.size
    if total_cells == 0:
        return {"suggestions": [], "quality_score": 85}

    issue_severity = 0  # Track total severity of issues

    # 1. Check for missing values
    missing_counts = df.isnull().sum()
    total_missing = missing_counts.sum()
    if total_missing > 0:
        missing_ratio = total_missing / total_cells
        issue_severity += missing_ratio * 10  # Missing values are serious
        
        for col, count in missing_counts.items():
            if count > 0:
                suggestions.append({
                    "type": "Missing Values",
                    "column": col,
                    "count": int(count),
                    "description": f"Column '{col}' has {count} missing values ({round(count/len(df)*100, 1)}%).",
                    "suggested_action": "fill_mean" if pd.api.types.is_numeric_dtype(df[col]) else "fill_mode",
                    "action_label": "Fill with Mean" if pd.api.types.is_numeric_dtype(df[col]) else "Fill with Mode"
                })

    # 2. Check for duplicates
    duplicates = df.duplicated().sum()
    if duplicates > 0:
        duplicate_ratio = duplicates / len(df)
        issue_severity += duplicate_ratio * 5  # Duplicates are moderate
        suggestions.append({
            "type": "Duplicates",
            "count": int(duplicates),
            "description": f"Found {duplicates} duplicate rows.",
            "suggested_action": "remove_duplicates",
            "action_label": "Remove Duplicates"
        })

    # 3. Check for Outliers (Numeric only)
    numeric_cols = df.select_dtypes(include=[np.number]).columns
    for col in numeric_cols:
        # Simple Z-score method
        mean = df[col].mean()
        std = df[col].std()
        if std > 0:
            outliers = (np.abs((df[col] - mean) / std) > 3).sum()
            if outliers > 0:
                outlier_ratio = outliers / len(df)
                issue_severity += outlier_ratio * 3  # Outliers are minor
                suggestions.append({
                    "type": "Outliers",
                    "column": col,
                    "count": int(outliers),
                    "description": f"Column '{col}' has {outliers} potential outliers (values beyond 3 standard deviations).",
                    "suggested_action": "remove_outliers",
                    "action_label": "Remove Outliers"
                })

    # 4. Check for Whitespace Issues
    string_cols = df.select_dtypes(include=['object']).columns
    for col in string_cols:
        whitespace_issues = df[col].apply(lambda x: isinstance(x, str) and (x != x.strip())).sum()
        if whitespace_issues > 0:
            ws_ratio = whitespace_issues / len(df)
            issue_severity += ws_ratio * 2  # Whitespace is minor
            suggestions.append({
                "type": "Whitespace",
                "column": col,
                "count": int(whitespace_issues),
                "description": f"Column '{col}' has {whitespace_issues} entries with leading/trailing whitespace.",
                "suggested_action": "trim_whitespace",
                "action_label": "Trim Whitespace"
            })

    # 5. Email Validation
    for col in string_cols:
        if 'email' in col.lower():
            email_pattern = r'^[\w\.-]+@[\w\.-]+\.\w+$'
            invalid_emails = df[col].apply(lambda x: isinstance(x, str) and not re.match(email_pattern, x)).sum()
            if invalid_emails > 0:
                email_ratio = invalid_emails / len(df)
                issue_severity += email_ratio * 4  # Invalid emails are moderate
                suggestions.append({
                    "type": "Invalid Email",
                    "column": col,
                    "count": int(invalid_emails),
                    "description": f"Column '{col}' has {invalid_emails} invalid email addresses.",
                    "suggested_action": "remove_invalid_emails",
                    "action_label": "Remove Invalid Emails"
                })

    # 6. Basic Grammar Check
    for col in string_cols:
        # Skip email, url, id columns
        if any(x in col.lower() for x in ['email', 'url', 'id', 'code']):
            continue
            
        # Check if column contains sentence-like text (avg length > 15 chars)
        avg_len = df[col].astype(str).map(len).mean()
        if avg_len > 15:
            grammar_issues = df[col].apply(lambda x: isinstance(x, str) and len(x) > 0 and (not x[0].isupper() or x[-1] not in ['.', '!', '?'])).sum()
            if grammar_issues > 0:
                grammar_ratio = grammar_issues / len(df)
                issue_severity += grammar_ratio * 2  # Grammar is minor
                suggestions.append({
                    "type": "Grammar",
                    "column": col,
                    "count": int(grammar_issues),
                    "description": f"Column '{col}' has {grammar_issues} text entries with potential grammar issues (capitalization/punctuation).",
                    "suggested_action": "fix_grammar",
                    "action_label": "Fix Grammar"
                })

    # Calculate quality score (85-99%)
    # Map issue_severity to score range
    if issue_severity == 0:
        quality_score = 99
    elif issue_severity < 2:
        quality_score = 95 + (2 - issue_severity) * 2  # 95-99%
    elif issue_severity < 5:
        quality_score = 90 + (5 - issue_severity) * 1.67  # 90-95%
    else:
        quality_score = 85 + min(5, (10 - issue_severity) * 0.5)  # 85-90%

    return {
        "suggestions": suggestions, 
        "quality_score": max(85, min(99, round(quality_score)))
    }

def apply_corrections(data: dict, corrections: list):
    """
    Apply the selected corrections to the data.
    """
    df = pd.DataFrame(data)
    
    for correction in corrections:
        action = correction.get("suggested_action")
        col = correction.get("column")
        
        if action == "fill_mean" and col:
            if pd.api.types.is_numeric_dtype(df[col]):
                df[col] = df[col].fillna(df[col].mean())
        elif action == "fill_mode" and col:
            df[col] = df[col].fillna(df[col].mode()[0])
        elif action == "remove_duplicates":
            df = df.drop_duplicates()
        elif action == "remove_outliers" and col:
            if pd.api.types.is_numeric_dtype(df[col]):
                mean = df[col].mean()
                std = df[col].std()
                df = df[np.abs((df[col] - mean) / std) <= 3]
        elif action == "trim_whitespace" and col:
            df[col] = df[col].apply(lambda x: x.strip() if isinstance(x, str) else x)
        elif action == "remove_invalid_emails" and col:
             email_pattern = r'^[\w\.-]+@[\w\.-]+\.\w+$'
             df = df[df[col].apply(lambda x: not isinstance(x, str) or bool(re.match(email_pattern, x)))]
        elif action == "fix_grammar" and col:
            def fix_text(text):
                if not isinstance(text, str) or len(text) == 0:
                    return text
                # Capitalize first letter
                text = text[0].upper() + text[1:]
                # Add period if missing punctuation
                if text[-1] not in ['.', '!', '?']:
                    text += '.'
                return text
            df[col] = df[col].apply(fix_text)
            
    return df.to_dict(orient='records')
