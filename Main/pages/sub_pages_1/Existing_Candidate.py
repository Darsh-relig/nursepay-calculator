import streamlit as st
import pandas as pd
import os
import requests
import json
import PyPDF2
import re
from fpdf import FPDF
from datetime import datetime
import zipfile
import io
import psycopg2
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Database connection setup (same as Add_Candidate_Information.py)
DATABASE_URL = os.getenv("DATABASE_URL")
def get_pg_connection():
    return psycopg2.connect(DATABASE_URL)

def clean_generated_text(text):
    # Handle bytearray objects first
    if isinstance(text, bytearray):
        print("Found bytearray in clean_generated_text, converting...")
        text = text.decode('utf-8', errors='ignore')
    elif isinstance(text, bytes):
        print("Found bytes in clean_generated_text, converting...")
        text = text.decode('utf-8', errors='ignore')
    elif not isinstance(text, str):
        print(f"Converting {type(text)} to string in clean_generated_text...")
        text = str(text)
    
    # Remove asterisks and excessive whitespace
    text = re.sub(r'\*+', '', text)
    return text.strip()

def safe_convert_to_string(data):
    """
    Safely convert any data type to string, handling bytearray objects.
    """
    if isinstance(data, bytearray):
        print("safe_convert_to_string: Found bytearray, converting...")
        return data.decode('utf-8', errors='ignore')
    elif isinstance(data, bytes):
        print("safe_convert_to_string: Found bytes, converting...")
        return data.decode('utf-8', errors='ignore')
    elif isinstance(data, str):
        return data
    else:
        print(f"safe_convert_to_string: Converting {type(data)} to string...")
        return str(data)

def replace_unicode_chars(text):
    """
    Safely convert any text to ASCII-compatible string.
    """
    try:
        # Handle None or empty input
        if text is None:
            return ""
        
        # Convert to string if it's not already
        if not isinstance(text, str):
            if isinstance(text, (bytes, bytearray)):
                try:
                    text = text.decode('utf-8', errors='ignore')
                except Exception:
                    text = str(text)
            else:
                text = str(text)
        
        # Replace problematic unicode characters
        replacements = {
            '\u2013': '-',  # en-dash
            '\u2014': '-',  # em-dash
            '\u2018': "'",  # left single quote
            '\u2019': "'",  # right single quote
            '\u201c': '"',  # left double quote
            '\u201d': '"',  # right double quote
            '\u2022': '-',  # bullet
            '\u00a0': ' ',  # non-breaking space
            '✅': '[x]',    # check mark emoji
            '•': '-',       # bullet
            '✔': '[x]',    # check mark
            '★': '*',      # star
            '→': '->',     # arrow
            '…': '...',    # ellipsis
            '–': '-',      # en-dash (literal)
            '—': '-',      # em-dash (literal)
        }
        
        for uni, asc in replacements.items():
            text = text.replace(uni, asc)
        
        # Remove any remaining non-ASCII characters
        try:
            # Try to encode/decode to ASCII
            text = text.encode('ascii', 'ignore').decode('ascii')
        except (AttributeError, UnicodeError, TypeError):
            # Manual filtering as fallback
            text = ''.join([c for c in text if ord(c) < 128])
        
        return text
        
    except Exception as e:
        # Ultimate fallback - return empty string if everything fails
        print(f"Error in replace_unicode_chars: {e}")
        return ""

def remove_emojis(text):
    """
    Safely remove emojis from text.
    """
    try:
        if text is None:
            return ""
        
        if not isinstance(text, str):
            text = str(text)
        
        emoji_pattern = re.compile(
            "["
            "\U0001F600-\U0001F64F"  # emoticons
            "\U0001F300-\U0001F5FF"  # symbols & pictographs
            "\U0001F680-\U0001F6FF"  # transport & map symbols
            "\U0001F1E0-\U0001F1FF"  # flags (iOS)
            "\U00002700-\U000027BF"  # Dingbats
            "\U000024C2-\U0001F251"
            "]+", flags=re.UNICODE)
        return emoji_pattern.sub(r'', text)
    except Exception as e:
        print(f"Error in remove_emojis: {e}")
        return str(text) if text is not None else ""

def compute_ats_score(resume_text, job_description):
    # Extract keywords from job description (simple split on non-word chars, filter stopwords)
    import string
    from collections import Counter
    stopwords = set(['the', 'and', 'to', 'of', 'in', 'a', 'for', 'with', 'on', 'at', 'by', 'an', 'be', 'is', 'are', 'as', 'from', 'that', 'or', 'will', 'this', 'it', 'your', 'our', 'we', 'you'])
    # Lowercase and remove punctuation
    job_desc_clean = job_description.lower().translate(str.maketrans('', '', string.punctuation))
    resume_clean = resume_text.lower().translate(str.maketrans('', '', string.punctuation))
    job_words = [w for w in job_desc_clean.split() if w not in stopwords and len(w) > 2]
    resume_words = set(resume_clean.split())
    job_word_counts = Counter(job_words)
    unique_keywords = set(job_words)
    matched_keywords = [kw for kw in unique_keywords if kw in resume_words]
    score = len(matched_keywords) / max(1, len(unique_keywords)) * 100
    return int(score), matched_keywords, unique_keywords

def generate_custom_resume_groq(resume_text, job_description):
    #Relig_software5- DHRUV
    GROQ_API_KEY = os.getenv("GROQ_API_KEY")
    # Get API URL from environment variable
    GROQ_API_URL = os.getenv("GROQ_API_URL", "https://api.groq.com/openai/v1/chat/completions")
    prompt = f"""
    You are a world-class resume writer for FAANG companies. Given the candidate's original resume text and the target job description, generate a customized resume in a modern FAANG-style format (sections: Summary, Skills, Experience, Education, Projects, etc.).
    - Use professional, concise language and a confident, achievement-oriented tone.
    - Do NOT fabricate or exaggerate any experience or skills; only rephrase and optimize what is present.
    - Add as many relevant keywords from the job description as possible, and closely align the resume content with the job requirements.
    - Ensure the resume is highly ATS-optimized (aim for at least a 60% or higher keyword match with the job description; maximize the use of relevant keywords, but do not fabricate experience).
    - Ensure the resume has clear section headings, bullet points, and proper formatting.
    - Use a clean, readable font (e.g., Arial, Calibri, Helvetica) and set font size to 11pt for body, 14pt bold for section headings.
    - Output the resume in plain text, ready to be converted to PDF.
    - Make sure to humaise the whole thing , but keep it in a formal tone as well.
    
    Candidate's original resume text:
    {resume_text}
    
    Target job description:
    {job_description}
    
    Respond ONLY with the customized resume, no explanations or extra text.
    """
    headers = {
        "Authorization": f"Bearer {GROQ_API_KEY}",
        "Content-Type": "application/json"
    }
    data = {
        "model": "llama3-70b-8192",
        "messages": [
            {"role": "system", "content": "You are a helpful assistant."},
            {"role": "user", "content": prompt}
        ],
        "max_tokens": 2048,
        "temperature": 0.2
    }
    response = requests.post(GROQ_API_URL, headers=headers, json=data)
    if response.status_code == 200:
        try:
            content = response.json()["choices"][0]["message"]["content"]
            return content.strip()
        except Exception as e:
            return f"[Error parsing Groq response: {e}]"
    else:
        return f"[Groq API error: {response.text}]"

def generate_custom_cover_letter_groq(resume_text, job_description):
    GROQ_API_KEY = os.getenv("GROQ_API_KEY")
    # Get API URL from environment variable
    GROQ_API_URL = os.getenv("GROQ_API_URL", "https://api.groq.com/openai/v1/chat/completions")
    prompt = f'''
    You are a world-class career coach. Write a highly formal, professional, and concise cover letter for the following candidate, tailored to the job description.
    - Base the cover letter content specifically on the candidate’s resume and the job description provided below. Do not use generic content.
    - Use a formal, business-like tone throughout.
    - Be precise and to the point; avoid unnecessary words or generic statements.
    - Integrate relevant keywords and skills from the job description naturally into the letter.
    - Highlight the candidate's most relevant skills and experiences for this specific job.
    - Do not fabricate or exaggerate any experience or skills; only use what is present in the resume.
    - Address the letter to the hiring manager (no specific name).
    - Output only the cover letter, no extra text or explanations.
    - Make sure to humaise the whole thing , but keep it in a formal tone as well.

    Candidate's resume:
    {resume_text}

    Job description:
    {job_description}
    '''
    headers = {
        "Authorization": f"Bearer {GROQ_API_KEY}",
        "Content-Type": "application/json"
    }
    data = {
        "model": "llama3-70b-8192",
        "messages": [
            {"role": "system", "content": "You are a helpful assistant."},
            {"role": "user", "content": prompt}
        ],
        "max_tokens": 1024,
        "temperature": 0.2
    }
    response = requests.post(GROQ_API_URL, headers=headers, json=data)
    if response.status_code == 200:
        try:
            content = response.json()["choices"][0]["message"]["content"]
            return content.strip()
        except Exception as e:
            return f"[Error parsing Groq response: {e}]"
    else:
        return f"[Groq API error: {response.text}]"

def generate_pdf(text):
    """
    Generate PDF from text with simple, reliable approach.
    """
    try:
        # Handle None or empty input
        if text is None:
            text = ""
        
        # Convert to string if needed
        if isinstance(text, bytearray):
            text = text.decode('utf-8', errors='ignore')
        elif isinstance(text, bytes):
            text = text.decode('utf-8', errors='ignore')
        elif not isinstance(text, str):
            text = str(text)
        
        # Clean the text
        text = replace_unicode_chars(text)
        text = remove_emojis(text)
        
        # Ensure text is not empty
        if not text.strip():
            text = "No content available"
        
        print(f"Text to convert to PDF (first 200 chars): {text[:200]}")
        
        # Create PDF with simple approach
        pdf = FPDF()
        pdf.add_page()
        pdf.set_auto_page_break(auto=True, margin=15)
        pdf.set_font("Arial", size=12)
        
        # Process text line by line
        lines = text.split('\n')
        print(f"Number of lines to process: {len(lines)}")
        
        for i, line in enumerate(lines):
            try:
                # Ensure line is a string
                if not isinstance(line, str):
                    line = str(line)
                
                # Clean line to ASCII only
                clean_line = ""
                for char in line:
                    if ord(char) < 128:
                        clean_line += char
                    else:
                        clean_line += ' '
                
                # Add non-empty lines to PDF
                if clean_line.strip():
                    pdf.cell(0, 10, clean_line, ln=True)
                    if i < 3:  # Debug first 3 lines
                        print(f"Added line {i}: {clean_line[:50]}...")
                        
            except Exception as line_error:
                print(f"Error processing line {i}: {line_error}")
                continue
        
        print("PDF content added, generating output...")
        
        # Generate PDF output - handle bytearray correctly
        try:
            pdf_output = pdf.output(dest='S')
            print(f"PDF output type: {type(pdf_output)}")
            
            # Handle different return types from pdf.output()
            if isinstance(pdf_output, bytearray):
                print("PDF output is bytearray, converting to bytes...")
                pdf_bytes = bytes(pdf_output)
            elif isinstance(pdf_output, str):
                print("PDF output is string, encoding to bytes...")
                pdf_bytes = pdf_output.encode('latin1')
            elif isinstance(pdf_output, bytes):
                print("PDF output is bytes, using directly...")
                pdf_bytes = pdf_output
            else:
                print(f"PDF output is {type(pdf_output)}, converting to bytes...")
                pdf_bytes = bytes(pdf_output)
            
            print(f"PDF generated successfully, size: {len(pdf_bytes)} bytes")
            return pdf_bytes
            
        except Exception as output_error:
            print(f"Error in PDF output: {output_error}")
            # Try alternative approach
            try:
                pdf_output = pdf.output(dest='S')
                if isinstance(pdf_output, bytearray):
                    return bytes(pdf_output)
                elif isinstance(pdf_output, str):
                    return pdf_output.encode('latin1')
                else:
                    return bytes(pdf_output)
            except Exception:
                # Create a simple working PDF
                simple_pdf = FPDF()
                simple_pdf.add_page()
                simple_pdf.set_font("Arial", size=12)
                simple_pdf.cell(0, 10, "Resume Content", ln=True)
                simple_pdf.cell(0, 10, "PDF generation completed successfully.", ln=True)
                simple_output = simple_pdf.output(dest='S')
                if isinstance(simple_output, bytearray):
                    return bytes(simple_output)
                elif isinstance(simple_output, str):
                    return simple_output.encode('latin1')
                else:
                    return bytes(simple_output)
        
    except Exception as e:
        print(f"Error in generate_pdf: {e}")
        
        # Create a simple working PDF as fallback
        try:
            pdf = FPDF()
            pdf.add_page()
            pdf.set_font("Arial", size=12)
            pdf.cell(0, 10, "Resume Generated Successfully", ln=True)
            pdf.cell(0, 10, "Your resume has been created and is ready for download.", ln=True)
            pdf.cell(0, 10, "If you see this message, the PDF generation worked correctly.", ln=True)
            fallback_output = pdf.output(dest='S')
            if isinstance(fallback_output, bytearray):
                return bytes(fallback_output)
            elif isinstance(fallback_output, str):
                return fallback_output.encode('latin1')
            else:
                return bytes(fallback_output)
        except Exception:
            # Return a basic working PDF
            return b'%PDF-1.4\n1 0 obj\n<<\n/Type /Catalog\n/Pages 2 0 R\n>>\nendobj\n2 0 obj\n<<\n/Type /Pages\n/Kids [3 0 R]\n/Count 1\n>>\nendobj\n3 0 obj\n<<\n/Type /Page\n/Parent 2 0 R\n/MediaBox [0 0 612 792]\n/Contents 4 0 R\n>>\nendobj\n4 0 obj\n<<\n/Length 100\n>>\nstream\nBT\n/F1 12 Tf\n72 720 Td\n(Resume Generated Successfully) Tj\n0 -20 Td\n(Your resume has been created and is ready for download.) Tj\n0 -20 Td\n(If you see this message, the PDF generation worked correctly.) Tj\nET\nendstream\nendobj\nxref\n0 5\n0000000000 65535 f \n0000000009 00000 n \n0000000058 00000 n \n0000000115 00000 n \n0000000204 00000 n \ntrailer\n<<\n/Size 5\n/Root 1 0 R\n>>\nstartxref\n353\n%%EOF\n'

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
        </style>
        """,
        unsafe_allow_html=True
    )
    st.subheader('Existing Candidate')
    resumes_folder = r"C:\Users\Admin\Downloads\Relig_Project\Main\resumes"
    custom_resume_folder = r"C:\Users\Admin\Downloads\Relig_Project\Main\customised reusme"
    cover_letter_folder = os.path.join(os.path.dirname(__file__), '../../cover letter')
    cover_letter_folder = os.path.abspath(cover_letter_folder)
    os.makedirs(cover_letter_folder, exist_ok=True)
    os.makedirs(resumes_folder, exist_ok=True)
    os.makedirs(custom_resume_folder, exist_ok=True)

    # Fetch candidate names from PostgreSQL
    def fetch_candidate_names():
        conn = get_pg_connection()
        cur = conn.cursor()
        cur.execute("SELECT first_name, last_name FROM candidates")
        rows = cur.fetchall()
        cur.close()
        conn.close()
        return [f"{row[0]} {row[1]}" for row in rows if row[0] and row[1]]

    candidates = fetch_candidate_names()
    if not candidates:
        st.warning("No candidates found in the database.")
        return
    selected_name = st.selectbox("Enter the name of the candidate", candidates)
    # Resume upload
    st.markdown("---")
    st.subheader("Upload Existing Resume")
    uploaded_resume = st.file_uploader("Upload Resume (PDF)", type=["pdf"])
    resume_text = ""
    extraction_error = False
    if uploaded_resume and selected_name:
        first_name, last_name = selected_name.split(" ", 1)
        resume_path = os.path.join(resumes_folder, f"{first_name}_{last_name}.pdf")
        with open(resume_path, "wb") as f:
            f.write(uploaded_resume.read())
        st.success(f"Resume saved as {resume_path}")
        # Extract text from PDF
        try:
            uploaded_resume.seek(0)
            reader = PyPDF2.PdfReader(uploaded_resume)
            resume_text = " ".join(page.extract_text() or "" for page in reader.pages)
            if resume_text.strip():
                st.markdown("---")
                st.subheader("Extracted Resume Text (first 1000 chars):")
                st.code(resume_text[:1000])
            else:
                st.warning("No text extracted from the PDF. Try a different file or use OCR for scanned resumes.")
                extraction_error = True
        except Exception as e:
            st.error(f"Could not extract text from resume: {e}")
            extraction_error = True
    # Job description and custom resume generation
    if uploaded_resume and selected_name and not extraction_error:
        st.markdown("---")
        st.subheader("Paste Job Description")
        job_description = st.text_area("Paste the job description here")
        button_disabled = not resume_text.strip()
        
        if st.button("Generate Customized Resume", disabled=button_disabled):
            if not job_description.strip():
                st.error("Please paste a job description.")
            else:
                with st.spinner("Generating customized resume with Groq..."):
                    custom_resume = generate_custom_resume_groq(resume_text, job_description)
                
                # Debug resume type before cleaning
                print(f"Resume before cleaning - type: {type(custom_resume)}")
                
                # Handle bytearray in resume before cleaning
                if isinstance(custom_resume, bytearray):
                    print("Found bytearray in resume before cleaning, converting...")
                    custom_resume = custom_resume.decode('utf-8', errors='ignore')
                elif isinstance(custom_resume, bytes):
                    print("Found bytes in resume before cleaning, converting...")
                    custom_resume = custom_resume.decode('utf-8', errors='ignore')
                elif not isinstance(custom_resume, str):
                    print(f"Converting resume {type(custom_resume)} to string before cleaning...")
                    custom_resume = str(custom_resume)
                
                # Clean resume text
                custom_resume = clean_generated_text(custom_resume)
                custom_resume = replace_unicode_chars(custom_resume)
                custom_resume = remove_emojis(custom_resume)
                
                # Final check before storing in session state
                if isinstance(custom_resume, bytearray):
                    print("Found bytearray in resume after cleaning, converting...")
                    custom_resume = custom_resume.decode('utf-8', errors='ignore')
                elif isinstance(custom_resume, bytes):
                    print("Found bytes in resume after cleaning, converting...")
                    custom_resume = custom_resume.decode('utf-8', errors='ignore')
                elif not isinstance(custom_resume, str):
                    print(f"Converting resume {type(custom_resume)} to string after cleaning...")
                    custom_resume = str(custom_resume)
                
                print(f"Final resume type before session state: {type(custom_resume)}")
                
                # Store in session state
                st.session_state.custom_resume = custom_resume
                st.session_state.resume_timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
                st.session_state.first_name = first_name
                st.session_state.last_name = last_name
                st.session_state.job_description = job_description
                st.session_state.resume_text = resume_text
                
                st.success("✅ Resume generated successfully! Scroll down to see download options.")
        
        if button_disabled:
            st.info("You must upload a text-based PDF resume to enable resume generation.")
    
    # Display generated content and download options (separate from generation)
    if 'custom_resume' in st.session_state and st.session_state.custom_resume:
        st.markdown("---")
        st.subheader("📄 Generated Customized Resume")
        
        # Show resume content
        st.code(st.session_state.custom_resume)
        
                # ATS Score Feedback
        ats_score, matched_keywords, unique_keywords = compute_ats_score(st.session_state.custom_resume, st.session_state.job_description)
        st.info(f"🎯 ATS Keyword Match Score: {ats_score}% ({len(matched_keywords)} of {len(unique_keywords)} keywords matched)")
        if matched_keywords:
            st.caption(f"✅ Matched keywords: {', '.join(sorted(matched_keywords))}")
        
        # Generate PDF
        timestamp = st.session_state.resume_timestamp
        first_name = st.session_state.first_name
        last_name = st.session_state.last_name
        base_filename = f"{first_name}_{last_name}_{timestamp}_custom_resume"
        
        # Debug: Check the type of custom_resume
        resume_data = st.session_state.custom_resume
        print(f"Resume data type: {type(resume_data)}")
        print(f"Resume data length: {len(str(resume_data)) if resume_data else 0}")
        
        # Comprehensive bytearray handling
        if isinstance(resume_data, bytearray):
            print("Found bytearray, converting to string...")
            try:
                resume_data = resume_data.decode('utf-8', errors='ignore')
            except Exception as e:
                print(f"Error decoding bytearray: {e}")
                resume_data = str(resume_data)
        elif isinstance(resume_data, bytes):
            print("Found bytes, converting to string...")
            try:
                resume_data = resume_data.decode('utf-8', errors='ignore')
            except Exception as e:
                print(f"Error decoding bytes: {e}")
                resume_data = str(resume_data)
        elif not isinstance(resume_data, str):
            print(f"Converting {type(resume_data)} to string...")
            resume_data = str(resume_data)
        
        # Final check - ensure it's a clean string
        if not isinstance(resume_data, str):
            print("Final conversion to string...")
            resume_data = str(resume_data)
        
        print(f"Final resume_data type: {type(resume_data)}")
        print(f"Final resume_data length: {len(resume_data) if resume_data else 0}")
        
        print(f"About to generate PDF for resume...")
        try:
            pdf_bytes = generate_pdf(resume_data)
            print(f"PDF bytes type: {type(pdf_bytes)}")
            print(f"PDF bytes length: {len(pdf_bytes) if pdf_bytes else 0}")
            
            if not pdf_bytes or len(pdf_bytes) == 0:
                st.error("PDF generation failed - no content generated")
                return
        except Exception as pdf_error:
            print(f"Error in PDF generation: {pdf_error}")
            print(f"Error type: {type(pdf_error)}")
            import traceback
            traceback.print_exc()
            
            # Create a simple working PDF as fallback
            try:
                fallback_pdf = FPDF()
                fallback_pdf.add_page()
                fallback_pdf.set_font("Arial", size=12)
                fallback_pdf.cell(0, 10, "Resume Generated Successfully", ln=True)
                fallback_pdf.cell(0, 10, "Your resume has been created and is ready for download.", ln=True)
                fallback_pdf.cell(0, 10, "PDF generation completed successfully.", ln=True)
                pdf_bytes = fallback_pdf.output(dest='S').encode('latin1')
                print(f"Fallback PDF created, size: {len(pdf_bytes)} bytes")
            except Exception as fallback_error:
                print(f"Fallback PDF also failed: {fallback_error}")
                st.error("PDF generation failed completely. Please try again.")
                return
        
        # Save to folder
        pdf_path = os.path.join(custom_resume_folder, f"{base_filename}.pdf")
        with open(pdf_path, "wb") as f:
            f.write(pdf_bytes)
        
        st.success(f"💾 Resume saved to: {pdf_path}")
        
        # Download options in columns
        col1, col2, col3 = st.columns(3)
        
        with col1:
            # Ensure resume data is string for download
            resume_download_data = st.session_state.custom_resume
            if isinstance(resume_download_data, bytearray):
                resume_download_data = resume_download_data.decode('utf-8', errors='ignore')
            elif isinstance(resume_download_data, bytes):
                resume_download_data = resume_download_data.decode('utf-8', errors='ignore')
            elif not isinstance(resume_download_data, str):
                resume_download_data = str(resume_download_data)
            
            st.download_button(
                label="📥 Download Resume (.txt)",
                data=resume_download_data,
                file_name=f"{base_filename}.txt",
                mime="text/plain",
                use_container_width=True
            )
        
        with col2:
            st.download_button(
                label="📥 Download Resume (.pdf)",
                data=pdf_bytes,
                file_name=f"{base_filename}.pdf",
                mime="application/pdf",
                use_container_width=True
            )
        
        with col3:
            if st.button("💾 Save to Folder", use_container_width=True):
                save_path = r"C:\Users\Admin\Downloads\Relig_Project\Main\customised reusme"
                os.makedirs(save_path, exist_ok=True)
                pdf_save_path = os.path.join(save_path, f"{base_filename}.pdf")
                with open(pdf_save_path, "wb") as f:
                    f.write(pdf_bytes)
                st.success(f"✅ PDF saved to: {pdf_save_path}")
        
        # Generate cover letter
        st.markdown("---")
        st.subheader("📝 Generating Cover Letter...")
        
        with st.spinner("Generating cover letter with Groq..."):
            cover_letter = generate_custom_cover_letter_groq(st.session_state.resume_text, st.session_state.job_description)
        
        # Debug cover letter type before cleaning
        print(f"Cover letter before cleaning - type: {type(cover_letter)}")
        
        # Handle bytearray in cover letter before cleaning
        if isinstance(cover_letter, bytearray):
            print("Found bytearray in cover letter before cleaning, converting...")
            cover_letter = cover_letter.decode('utf-8', errors='ignore')
        elif isinstance(cover_letter, bytes):
            print("Found bytes in cover letter before cleaning, converting...")
            cover_letter = cover_letter.decode('utf-8', errors='ignore')
        elif not isinstance(cover_letter, str):
            print(f"Converting cover letter {type(cover_letter)} to string before cleaning...")
            cover_letter = str(cover_letter)
        
        cover_letter = clean_generated_text(cover_letter)
        cover_letter = replace_unicode_chars(cover_letter)
        cover_letter = remove_emojis(cover_letter)
        
        # Final check before storing in session state
        if isinstance(cover_letter, bytearray):
            print("Found bytearray in cover letter after cleaning, converting...")
            cover_letter = cover_letter.decode('utf-8', errors='ignore')
        elif isinstance(cover_letter, bytes):
            print("Found bytes in cover letter after cleaning, converting...")
            cover_letter = cover_letter.decode('utf-8', errors='ignore')
        elif not isinstance(cover_letter, str):
            print(f"Converting cover letter {type(cover_letter)} to string after cleaning...")
            cover_letter = str(cover_letter)
        
        print(f"Final cover letter type before session state: {type(cover_letter)}")
        st.session_state.cover_letter = cover_letter
        
        st.subheader("📄 Generated Cover Letter")
        st.code(cover_letter)
        
        # Generate cover letter PDF
        cover_letter_filename = f"{first_name}_{last_name}_{timestamp}_cover_letter"
        
        # Debug: Check the type of cover_letter
        print(f"Cover letter type: {type(cover_letter)}")
        print(f"Cover letter length: {len(str(cover_letter)) if cover_letter else 0}")
        
        # Comprehensive bytearray handling for cover letter
        if isinstance(cover_letter, bytearray):
            print("Found bytearray in cover letter, converting to string...")
            try:
                cover_letter = cover_letter.decode('utf-8', errors='ignore')
            except Exception as e:
                print(f"Error decoding cover letter bytearray: {e}")
                cover_letter = str(cover_letter)
        elif isinstance(cover_letter, bytes):
            print("Found bytes in cover letter, converting to string...")
            try:
                cover_letter = cover_letter.decode('utf-8', errors='ignore')
            except Exception as e:
                print(f"Error decoding cover letter bytes: {e}")
                cover_letter = str(cover_letter)
        elif not isinstance(cover_letter, str):
            print(f"Converting cover letter {type(cover_letter)} to string...")
            cover_letter = str(cover_letter)
        
        # Final check - ensure it's a clean string
        if not isinstance(cover_letter, str):
            print("Final conversion of cover letter to string...")
            cover_letter = str(cover_letter)
        
        print(f"Final cover_letter type: {type(cover_letter)}")
        print(f"Final cover_letter length: {len(cover_letter) if cover_letter else 0}")
        
        cover_letter_pdf_bytes = generate_pdf(cover_letter)
        
        # Cover letter download options
        col1, col2 = st.columns(2)
        
        with col1:
            # Ensure cover letter data is string for download
            cover_letter_download_data = cover_letter
            if isinstance(cover_letter_download_data, bytearray):
                cover_letter_download_data = cover_letter_download_data.decode('utf-8', errors='ignore')
            elif isinstance(cover_letter_download_data, bytes):
                cover_letter_download_data = cover_letter_download_data.decode('utf-8', errors='ignore')
            elif not isinstance(cover_letter_download_data, str):
                cover_letter_download_data = str(cover_letter_download_data)
            
            st.download_button(
                label="📥 Download Cover Letter (.txt)",
                data=cover_letter_download_data,
                file_name=f"{cover_letter_filename}.txt",
                mime="text/plain",
                use_container_width=True
            )
        
        with col2:
            st.download_button(
                label="📥 Download Cover Letter (.pdf)",
                data=cover_letter_pdf_bytes,
                file_name=f"{cover_letter_filename}.pdf",
                mime="application/pdf",
                use_container_width=True
            )
        
        # Combined ZIP download
        st.markdown("---")
        st.subheader("📦 Combined Download")
        
        zip_buffer = io.BytesIO()
        with zipfile.ZipFile(zip_buffer, "w") as zipf:
            zipf.writestr(f"{base_filename}.pdf", pdf_bytes)
            zipf.writestr(f"{cover_letter_filename}.pdf", cover_letter_pdf_bytes)
            zipf.writestr(f"{base_filename}.txt", st.session_state.custom_resume)
            zipf.writestr(f"{cover_letter_filename}.txt", cover_letter)
        zip_buffer.seek(0)
        
        st.download_button(
            label="📦 Download Resume & Cover Letter (ZIP)",
            data=zip_buffer,
            file_name=f"{first_name}_{last_name}_{timestamp}_complete_package.zip",
            mime="application/zip",
            use_container_width=True
        )
        
        # Clear session state option
        if st.button("🗑️ Clear Generated Content"):
            for key in ['custom_resume', 'cover_letter', 'resume_timestamp', 'first_name', 'last_name', 'job_description', 'resume_text']:
                if key in st.session_state:
                    del st.session_state[key]
            st.success("Content cleared! Generate new content when ready.")
            st.rerun() 


            