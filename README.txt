================================================================================
                    AI DATA & TEXT ANALYSIS TOOL
                         README & SETUP GUIDE
================================================================================

OVERVIEW
--------
This application provides two powerful AI-assisted tools:
1. Data Cleaning - Analyze and clean CSV files
2. Grammar & Tone Checker - Check text from PDF, DOCX, TXT files or direct input

Quality scores range from 85-99% based on content quality.


SYSTEM REQUIREMENTS
-------------------
- Python 3.8 or higher
- Node.js 14 or higher
- npm (comes with Node.js)
- Modern web browser (Chrome, Firefox, Edge, Safari)


INSTALLATION STEPS
------------------

STEP 1: Install Backend Dependencies
-------------------------------------
1. Open Command Prompt or Terminal
2. Navigate to the backend folder:
   cd C:\Users\prath\OneDrive\Desktop\Project2\backend

3. Install Python dependencies:
   pip install -r requirements.txt

   This will install:
   - fastapi
   - uvicorn
   - pandas
   - python-multipart
   - pypdf
   - python-docx
   - google-generativeai


STEP 2: Install Frontend Dependencies
--------------------------------------
1. Open a NEW Command Prompt or Terminal window
2. Navigate to the frontend folder:
   cd C:\Users\prath\OneDrive\Desktop\Project2\frontend

3. Install Node.js dependencies:
   npm install

   This will install React, Vite, Tailwind CSS, and other dependencies.


RUNNING THE APPLICATION
------------------------

STEP 1: Start the Backend Server
---------------------------------
1. In the backend folder, run:
   python main.py

2. You should see:
   "INFO:     Uvicorn running on http://0.0.0.0:8000"

3. Keep this terminal window open while using the app.


STEP 2: Start the Frontend Development Server
----------------------------------------------
1. In a NEW terminal window, navigate to the frontend folder
2. Run:
   npm run dev

3. You should see:
   "Local: http://localhost:5173/"

4. Keep this terminal window open while using the app.


STEP 3: Open the Application
-----------------------------
1. Open your web browser
2. Go to: http://localhost:5173
3. You should see the Welcome Screen with two options


USING THE APPLICATION
---------------------

OPTION 1: DATA CLEANING
------------------------
1. Click "Data Cleaning" on the Welcome Screen
2. Upload a CSV file
3. View the analysis results and quality score (85-99%)
4. Click on AI suggestions to apply fixes
5. Click "Export" to download the cleaned CSV file
6. Click the back arrow to return to Welcome Screen


OPTION 2: GRAMMAR & TONE CHECKER
---------------------------------
1. Click "Grammar & Tone Check" on the Welcome Screen
2. Either:
   - Upload a PDF, DOCX, or TXT file, OR
   - Type/paste text directly into the text area
3. Click "Check Text"
4. View results:
   - Quality Score (85-99%)
   - Analysis Statistics (percentage breakdown)
   - Corrected text
   - List of detected issues
5. Export options:
   - Share to WhatsApp
   - Copy to Clipboard
6. Click the back arrow to return to Welcome Screen


QUALITY SCORE GUIDE
-------------------
99%     = Perfect, no issues found
95-98%  = Excellent quality, very few issues
90-94%  = Good quality, some minor issues
85-89%  = Needs improvement, multiple issues


SUPPORTED FILE FORMATS
-----------------------
Data Cleaning:
- CSV files only

Grammar & Tone Checker:
- PDF files (.pdf)
- Word documents (.docx)
- Text files (.txt)
- Direct text input


TROUBLESHOOTING
---------------

Problem: Backend won't start
Solution: 
- Make sure Python is installed: python --version
- Install dependencies: pip install -r requirements.txt
- Check if port 8000 is already in use

Problem: Frontend won't start
Solution:
- Make sure Node.js is installed: node --version
- Install dependencies: npm install
- Delete node_modules folder and run npm install again

Problem: "Connection refused" or API errors
Solution:
- Make sure BOTH backend and frontend servers are running
- Backend should be on http://localhost:8000
- Frontend should be on http://localhost:5173

Problem: File upload fails
Solution:
- Check file format is supported
- Ensure file is not corrupted
- Try a smaller file first


STOPPING THE APPLICATION
-------------------------
1. Close the browser tab
2. In the backend terminal: Press Ctrl+C
3. In the frontend terminal: Press Ctrl+C


PROJECT STRUCTURE
-----------------
Project2/
├── backend/
│   ├── main.py                 # FastAPI server
│   ├── requirements.txt        # Python dependencies
│   └── services/
│       ├── ai_service.py       # Data cleaning logic
│       ├── text_analysis.py    # Grammar checking logic
│       ├── file_utils.py       # File extraction utilities
│       └── data_processing.py  # CSV processing
│
└── frontend/
    ├── src/
    │   ├── App.jsx             # Main application
    │   └── components/
    │       ├── WelcomeScreen.jsx
    │       ├── GrammarChecker.jsx
    │       └── Dashboard.jsx
    ├── package.json            # Node.js dependencies
    └── index.html


FEATURES
--------
✓ Welcome Screen with mode selection
✓ CSV data quality analysis (85-99% scores)
✓ AI-powered suggestions for data cleaning
✓ Export cleaned data as CSV
✓ Multi-format text extraction (PDF, DOCX, TXT)
✓ Grammar and tone checking
✓ Quality score with percentage breakdown
✓ WhatsApp sharing and clipboard copy
✓ Beautiful, responsive UI


TECHNICAL DETAILS
-----------------
Backend:  FastAPI + Python
Frontend: React + Vite + Tailwind CSS
API Port: 8000
Web Port: 5173


SUPPORT
-------
For issues or questions, check:
1. All dependencies are installed
2. Both servers are running
3. Browser console for error messages
4. Terminal windows for server errors


VERSION INFORMATION
-------------------
Application Version: 1.0
Last Updated: November 2025


================================================================================
                         END OF README
================================================================================
