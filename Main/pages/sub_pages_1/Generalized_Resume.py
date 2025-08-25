import streamlit as st
import os
import pandas as pd
import json
from datetime import date
import requests 
import psycopg2
from dotenv import load_dotenv
from fpdf import FPDF

# Load environment variables
load_dotenv()

# RELIG-1 DARSH
GROQ_API_KEY = os.getenv("GROQ_API_KEY")
# Get API URL from environment variable
GROQ_API_URL = os.getenv("GROQ_API_URL", "https://api.groq.com/openai/v1/chat/completions")

# PostgreSQL connection setup
DATABASE_URL = os.getenv("DATABASE_URL")

def get_pg_connection():
    return psycopg2.connect(DATABASE_URL)

def fetch_candidates_from_database():
    """Fetch all candidates from the database"""
    try:
        conn = get_pg_connection()
        cur = conn.cursor()
        cur.execute("SELECT id, first_name, middle_name, last_name, email FROM candidates ORDER BY first_name, last_name")
        candidates = cur.fetchall()
        cur.close()
        conn.close()
        return candidates
    except Exception as e:
        st.error(f"Database connection error: {e}")
        return []

def fetch_candidate_data(candidate_id):
    """Fetch complete candidate data by ID"""
    try:
        conn = get_pg_connection()
        cur = conn.cursor()
        cur.execute("SELECT * FROM candidates WHERE id = %s", (candidate_id,))
        candidate = cur.fetchone()
        cur.close()
        conn.close()
        return candidate
    except Exception as e:
        st.error(f"Error fetching candidate data: {e}")
        return None

def get_latest_resume_trends(field):
    """Get latest resume trends for a specific field using Groq API"""
    prompt = f"""
    You are an expert resume writer and career consultant. Research and provide the latest resume trends and best practices for {field} professionals in 2024-2025.
    
    Please provide:
    1. Current industry-specific keywords and skills that are in high demand
    2. Modern resume formats and structures preferred in this field
    3. Key achievements and metrics that {field} professionals should highlight
    4. Technical skills and tools that are currently trending
    5. Soft skills that are valued in {field} roles
    6. Any industry-specific certifications or qualifications that are relevant
    
    Focus on practical, actionable advice that can be immediately applied to resume writing.
    """
    
    headers = {
        "Authorization": f"Bearer {GROQ_API_KEY}",
        "Content-Type": "application/json"
    }
    data = {
        "model": "meta-llama/llama-4-scout-17b-16e-instruct",
        "messages": [
            {"role": "system", "content": "You are a helpful assistant."},
            {"role": "user", "content": prompt}
        ],
        "max_tokens": 1024,
        "temperature": 0.3
    }
    
    try:
        response = requests.post(GROQ_API_URL, headers=headers, json=data)
        if response.status_code == 200:
            content = response.json()["choices"][0]["message"]["content"]
            return content.strip()
        else:
            return f"Error fetching trends: {response.text}"
    except Exception as e:
        return f"Error: {str(e)}"

def determine_candidate_field(education, companies, projects):
    """Determine the candidate's primary field based on their data"""
    field_keywords = {
        "IT/Software Development": ["computer science", "software", "programming", "developer", "engineer", "python", "java", "javascript", "web", "app", "system", "database", "cloud", "ai", "ml", "data"],
        "Data Science/Analytics": ["data science", "analytics", "statistics", "machine learning", "python", "r", "sql", "tableau", "power bi", "excel", "data analysis", "business intelligence"],
        "Business/Management": ["business", "management", "administration", "marketing", "finance", "sales", "strategy", "operations", "project management", "leadership"],
        "Healthcare": ["medical", "healthcare", "nursing", "pharmacy", "biology", "chemistry", "patient", "clinical", "health"],
        "Engineering": ["engineering", "mechanical", "electrical", "civil", "chemical", "industrial", "manufacturing", "design"],
        "Finance/Accounting": ["finance", "accounting", "banking", "investment", "audit", "tax", "financial", "budget", "forecasting"],
        "Marketing": ["marketing", "advertising", "brand", "digital marketing", "social media", "content", "seo", "campaign"],
        "Education": ["education", "teaching", "academic", "curriculum", "instruction", "learning", "student", "school"]
    }
    
    # Combine all text data
    all_text = ""
    if education:
        all_text += " ".join(str(v) for v in education.values() if v)
    if companies:
        all_text += " ".join(str(v) for v in companies if v)
    if projects:
        all_text += " ".join(str(v) for v in projects if v)
    
    all_text = all_text.lower()
    
    # Count matches for each field
    field_scores = {}
    for field, keywords in field_keywords.items():
        score = sum(1 for keyword in keywords if keyword in all_text)
        field_scores[field] = score
    
    # Return the field with highest score, default to IT if no clear match
    if max(field_scores.values()) == 0:
        return "IT/Software Development"
    return max(field_scores, key=field_scores.get)

def generate_generalized_resume_groq(candidate_data, field_trends, field):
    """Generate a generalized resume using Groq API"""
    # Convert candidate_data to JSON string safely
    try:
        candidate_data_json = json.dumps(candidate_data, indent=2, default=str)
    except Exception as e:
        candidate_data_json = str(candidate_data)
    
    prompt = f"""
    You are a world-class resume writer specializing in {field}. Create a modern, ATS-optimized resume for this candidate based on their background and the latest industry trends.
    
    Latest {field} Trends and Best Practices:
    {field_trends}
    
    Candidate Information:
    {candidate_data_json}
    
    Requirements:
    1. Create a professional, modern resume optimized for {field} roles
    2. Use the latest industry keywords and trends from the provided research
    3. Structure: Summary, Skills, Experience, Education, Projects
    4. Use achievement-oriented language with quantifiable results
    5. Ensure ATS optimization (80+ score) with clear headings and bullet points
    6. Use professional formatting suitable for PDF conversion
    7. Make it 1-2 pages long
    8. Focus on the candidate's actual experience - do not fabricate anything
    9. Use a confident, professional tone
    10. Include relevant technical skills and tools for {field}
    
    Respond ONLY with the formatted resume text, no explanations.
    """
    
    headers = {
        "Authorization": f"Bearer {GROQ_API_KEY}",
        "Content-Type": "application/json"
    }
    data = {
        "model": "meta-llama/llama-4-scout-17b-16e-instruct",
        "messages": [
            {"role": "system", "content": "You are a helpful assistant."},
            {"role": "user", "content": prompt}
        ],
        "max_tokens": 2048,
        "temperature": 0.2
    }
    
    try:
        response = requests.post(GROQ_API_URL, headers=headers, json=data)
        if response.status_code == 200:
            content = response.json()["choices"][0]["message"]["content"]
            return content.strip()
        else:
            return f"Error generating resume: {response.text}"
    except Exception as e:
        return f"Error: {str(e)}"

def generate_pdf(text):
    """Generate PDF from text"""
    # Clean the text to remove problematic characters
    def clean_text(text):
        # Replace problematic characters with safe alternatives
        replacements = {
            '–': '-',  # en dash to hyphen
            '—': '-',  # em dash to hyphen
            '"': '"',  # smart quotes to regular quotes
            '"': '"',
            ''': "'",  # smart apostrophes to regular apostrophes
            ''': "'",
            '…': '...',  # ellipsis to three dots
            '•': '-',  # bullet points to hyphens
            '–': '-',  # another en dash variant
            '—': '-',  # another em dash variant
        }
        for old, new in replacements.items():
            text = text.replace(old, new)
        return text
    
    # Clean the text
    cleaned_text = clean_text(text)
    
    pdf = FPDF()
    pdf.add_page()
    pdf.set_auto_page_break(auto=True, margin=15)
    pdf.set_font("Arial", size=11)
    
    lines = cleaned_text.split('\n')
    for line in lines:
        if line.strip():
            # Handle different heading levels
            if line.strip().isupper() and len(line.strip()) < 50:
                pdf.set_font("Arial", 'B', 14)
                pdf.cell(0, 10, line.strip(), ln=True)
                pdf.set_font("Arial", size=11)
            elif line.strip().endswith(':') and len(line.strip()) < 30:
                pdf.set_font("Arial", 'B', 12)
                pdf.cell(0, 8, line.strip(), ln=True)
                pdf.set_font("Arial", size=11)
            else:
                pdf.cell(0, 6, line.strip(), ln=True)
        else:
            pdf.cell(0, 4, '', ln=True)
    
    return bytes(pdf.output(dest='S'))

def main():
    st.markdown(
        """
        <style>
        [data-testid="stFileUploaderDropzone"] {
            background-color: #fff !important;
            color: #111 !important;
            border: 1px solid #ccc !important;
        }
        [data-testid="stFileUploaderDropzone"] * {
            color: #111 !important;
        }
        [data-testid="stFileUploaderDropzone"] button {
            background: #fff !important;
            color: #111 !important;
            border: 1px solid #ccc !important;
        }
        .stSelectbox div[data-baseweb="select"] > div {
            background: #fff !important;
            color: #111 !important;
        }
        .stSelectbox div[data-baseweb="select"] input {
            background: #fff !important;
            color: #111 !important;
        }
        .stButton > button {
            color: #111 !important;
            background: #fff !important;
            border: 1px solid #222 !important;
        }
        </style>
        """,
        unsafe_allow_html=True
    )
    
    st.subheader('Generalized Resume Generator')
    st.markdown("---")
    
    # Fetch candidates from database
    candidates = fetch_candidates_from_database()
    
    if not candidates:
        st.error("No candidates found in the database. Please add candidates first.")
        return
    
    # Create dropdown for candidate selection
    candidate_options = [f"{c[1]} {c[2] if c[2] else ''} {c[3]} - {c[4]}" for c in candidates]
    candidate_ids = [c[0] for c in candidates]
    
    selected_candidate = st.selectbox(
        "Select a candidate from the database:",
        options=candidate_options,
        key="candidate_selection"
    )
    
    if selected_candidate:
        # Get the selected candidate's ID
        selected_index = candidate_options.index(selected_candidate)
        candidate_id = candidate_ids[selected_index]
        
        # Fetch complete candidate data
        candidate_data = fetch_candidate_data(candidate_id)
        
        if candidate_data:
            # Display candidate info
            st.markdown("---")
            st.subheader("Selected Candidate Information")
            
            # Parse the candidate data (assuming it's in the same format as the database)
            col1, col2 = st.columns(2)
            with col1:
                st.write(f"**Name:** {candidate_data[1]} {candidate_data[2] if candidate_data[2] else ''} {candidate_data[3]}")
                st.write(f"**Email:** {candidate_data[4]}")
                st.write(f"**Phone:** {candidate_data[5]}")
            
            with col2:
                st.write(f"**Gender:** {candidate_data[7]}")
                st.write(f"**Address:** {candidate_data[8]}")
            
            # Parse JSON fields
            try:
                # Add debugging to see what we're working with
                st.write(f"Debug - candidate_data[9] type: {type(candidate_data[9])}")
                st.write(f"Debug - candidate_data[9] value: {candidate_data[9]}")
                st.write(f"Debug - candidate_data[10] type: {type(candidate_data[10])}")
                st.write(f"Debug - candidate_data[10] value: {candidate_data[10]}")
                st.write(f"Debug - candidate_data[12] type: {type(candidate_data[12])}")
                st.write(f"Debug - candidate_data[12] value: {candidate_data[12]}")
                st.write(f"Debug - candidate_data[13] type: {type(candidate_data[13])}")
                st.write(f"Debug - candidate_data[13] value: {candidate_data[13]}")
                
                # Safe JSON parsing with better error handling
                def safe_parse_json(data, default_value):
                    if data is None:
                        return default_value
                    elif isinstance(data, (dict, list)):
                        return data  # Already parsed
                    elif isinstance(data, str):
                        try:
                            return json.loads(data)
                        except (json.JSONDecodeError, TypeError):
                            st.warning(f"Could not parse JSON string: {data[:100]}...")
                            return default_value
                    else:
                        st.warning(f"Unexpected data type: {type(data)}")
                        return default_value
                
                education = safe_parse_json(candidate_data[9], {})
                projects = safe_parse_json(candidate_data[10], [])
                companies = safe_parse_json(candidate_data[12], [])
                employment_info = safe_parse_json(candidate_data[13], {})
                
                # Determine candidate's field
                field = determine_candidate_field(education, companies, projects)
                st.write(f"**Detected Field:** {field}")
                
                # Button to generate resume
                if st.button("Generate Generalized Resume", key="generate_resume_btn"):
                    with st.spinner("Researching latest industry trends..."):
                        field_trends = get_latest_resume_trends(field)
                    
                    with st.spinner("Generating personalized resume..."):
                        # Prepare candidate data for resume generation
                        resume_candidate_data = {
                            "personal_info": {
                                "name": f"{candidate_data[1]} {candidate_data[2] if candidate_data[2] else ''} {candidate_data[3]}",
                                "email": candidate_data[4],
                                "phone": candidate_data[5],
                                "address": candidate_data[8]
                            },
                            "education": education,
                            "projects": projects,
                            "companies": companies,
                            "employment_info": employment_info
                        }
                        
                        generalized_resume = generate_generalized_resume_groq(resume_candidate_data, field_trends, field)
                    
                    # Display the generated resume
                    st.markdown("---")
                    st.subheader(f"Generated {field} Resume")
                    
                    # Show field trends used
                    with st.expander("Latest Industry Trends Used"):
                        st.write(field_trends)
                    
                    # Display resume
                    st.code(generalized_resume)
                    
                    # Download options
                    col1, col2 = st.columns(2)
                    with col1:
                        st.download_button(
                            label="Download as .txt",
                            data=generalized_resume,
                            file_name=f"{candidate_data[1]}_{candidate_data[3]}_generalized_resume.txt",
                            mime="text/plain"
                        )
                    
                    with col2:
                        try:
                            pdf_data = generate_pdf(generalized_resume)
                            st.download_button(
                                label="Download as .pdf",
                                data=pdf_data,
                                file_name=f"{candidate_data[1]}_{candidate_data[3]}_generalized_resume.pdf",
                                mime="application/pdf"
                            )
                        except Exception as e:
                            st.error(f"PDF generation failed: {e}")
                
            except json.JSONDecodeError as e:
                st.error(f"Error parsing candidate data: {e}")
        else:
            st.error("Failed to fetch candidate data from database.") 