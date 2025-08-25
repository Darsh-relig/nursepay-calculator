import importlib
import PyPDF2
import io
from fpdf import FPDF
import re
import os

def extract_text_from_pdf(pdf_file):
    """Extract text from uploaded PDF file"""
    try:
        pdf_reader = PyPDF2.PdfReader(pdf_file)
        text = ""
        
        # Debug: Print number of pages
        print(f"PDF has {len(pdf_reader.pages)} pages")
        
        for i, page in enumerate(pdf_reader.pages):
            page_text = page.extract_text()
            print(f"Page {i+1} text length: {len(page_text)}")
            print(f"Page {i+1} preview: {page_text[:100]}...")
            text += page_text
        
        # Debug: Print total text length
        print(f"Total extracted text length: {len(text)}")
        print(f"Text preview: {text[:200]}...")
        
        # Check if text is empty or very short
        if not text or len(text.strip()) < 10:
            return {"error": f"Extracted text is too short or empty. Length: {len(text)}"}
        
        return text
    except Exception as e:
        print(f"Error in extract_text_from_pdf: {e}")
        return {"error": f"Error reading PDF: {e}"}

def analyze_resume_text(text):
    """Analyze resume text to extract key information"""
    # Extract email
    email_pattern = r'\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b'
    email = re.search(email_pattern, text)
    
    # Extract phone number
    phone_pattern = r'(\+\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}'
    phone = re.search(phone_pattern, text)
    
    # Extract name (simple approach - first line that's not empty)
    lines = [line.strip() for line in text.split('\n') if line.strip()]
    name = lines[0] if lines else "Unknown"
    
    # Extract skills (look for common skill keywords)
    skill_keywords = [
        'python', 'java', 'javascript', 'html', 'css', 'sql', 'react', 'angular', 'vue',
        'node.js', 'django', 'flask', 'aws', 'azure', 'docker', 'kubernetes', 'git',
        'machine learning', 'ai', 'data analysis', 'excel', 'powerbi', 'tableau',
        'project management', 'agile', 'scrum', 'leadership', 'communication'
    ]
    
    skills = []
    text_lower = text.lower()
    for skill in skill_keywords:
        if skill in text_lower:
            skills.append(skill.title())
    
    return {
        'name': name,
        'email': email.group() if email else "Not found",
        'phone': phone.group() if phone else "Not found",
        'skills': skills[:10],  # Top 10 skills
        'raw_text': text
    }

def generate_enhanced_resume(resume_data, job_description=None):
    """Generate an enhanced resume based on extracted data and optional job description"""
    try:
        pdf = FPDF()
        pdf.add_page()
        
        # Set margins and page width
        pdf.set_margins(20, 20, 20)
        page_width = pdf.w - 40  # Available width minus margins
        
        # Header
        pdf.set_font("Arial", "B", 16)
        pdf.cell(page_width, 10, resume_data['name'], ln=True, align='C')
        
        pdf.set_font("Arial", "", 12)
        pdf.cell(page_width, 8, resume_data['email'], ln=True, align='C')
        pdf.cell(page_width, 8, resume_data['phone'], ln=True, align='C')
        pdf.ln(10)
        
        # Summary
        pdf.set_font("Arial", "B", 14)
        pdf.cell(page_width, 10, "Professional Summary", ln=True)
        pdf.set_font("Arial", "", 12)
        
        summary = "Experienced professional with expertise in "
        if resume_data['skills']:
            summary += ", ".join(resume_data['skills'][:3])
        else:
            summary += "various technical and professional skills"
        summary += ". Demonstrated ability to deliver high-quality results and drive organizational success."
        
        # Split long text to fit page width
        pdf.multi_cell(page_width, 8, summary)
        pdf.ln(5)
        
        # Skills
        if resume_data['skills']:
            pdf.set_font("Arial", "B", 14)
            pdf.cell(page_width, 10, "Technical Skills", ln=True)
            pdf.set_font("Arial", "", 12)
            
            # Handle skills in smaller chunks to avoid overflow
            skills_text = ", ".join(resume_data['skills'])
            if len(skills_text) > 80:  # If skills text is too long
                skills_list = resume_data['skills']
                # Split into multiple lines
                for i in range(0, len(skills_list), 5):
                    chunk = skills_list[i:i+5]
                    pdf.multi_cell(page_width, 8, ", ".join(chunk))
            else:
                pdf.multi_cell(page_width, 8, skills_text)
            pdf.ln(5)
        
        # Experience section
        pdf.set_font("Arial", "B", 14)
        pdf.cell(page_width, 10, "Professional Experience", ln=True)
        pdf.set_font("Arial", "", 12)
        
        # Add experience details if available
        if 'experience' in resume_data and resume_data['experience']:
            for exp in resume_data['experience']:
                pdf.set_font("Arial", "B", 12)
                pdf.cell(page_width, 8, f"{exp.get('title', 'Position')} at {exp.get('company', 'Company')}", ln=True)
                pdf.set_font("Arial", "", 10)
                pdf.cell(page_width, 6, f"{exp.get('duration', 'Duration')}", ln=True)
                pdf.multi_cell(page_width, 6, exp.get('description', 'No description available'))
                pdf.ln(3)
        else:
            pdf.multi_cell(page_width, 8, "Professional experience details to be added.")
        
        # Education section
        pdf.set_font("Arial", "B", 14)
        pdf.cell(page_width, 10, "Education", ln=True)
        pdf.set_font("Arial", "", 12)
        
        if 'education' in resume_data and resume_data['education']:
            for edu in resume_data['education']:
                pdf.set_font("Arial", "B", 12)
                pdf.cell(page_width, 8, f"{edu.get('degree', 'Degree')} in {edu.get('field', 'Field')}", ln=True)
                pdf.set_font("Arial", "", 10)
                pdf.cell(page_width, 6, f"{edu.get('university', 'University')} - {edu.get('year', 'Year')}", ln=True)
                pdf.ln(3)
        else:
            pdf.multi_cell(page_width, 8, "Education details to be added.")
        
        # Save the PDF
        output_path = f"resumes/enhanced_resume_{resume_data['name'].replace(' ', '_')}.pdf"
        os.makedirs("resumes", exist_ok=True)
        pdf.output(output_path)
        
        return {
            "success": True,
            "file_path": output_path,
            "message": "Resume generated successfully"
        }
        
    except Exception as e:
        return {
            "success": False,
            "error": str(e)
        }

def create_resume_from_data(resume_data):
    """
    Create a resume from the provided data
    This function replaces the Streamlit main() function
    """
    try:
        # Validate required fields
        required_fields = ['name', 'email', 'phone']
        for field in required_fields:
            if not resume_data.get(field):
                return {
                    "success": False,
                    "error": f"Missing required field: {field}"
                }
        
        # Generate the resume
        result = generate_enhanced_resume(resume_data)
        return result
        
    except Exception as e:
        return {
            "success": False,
            "error": str(e)
        }

def process_pdf_resume(pdf_file):
    """
    Process a PDF resume file and extract information
    """
    try:
        # Extract text from PDF
        text = extract_text_from_pdf(pdf_file)
        if isinstance(text, dict) and 'error' in text:
            return text
        
        # Analyze the extracted text
        analysis = analyze_resume_text(text)
        
        return {
            "success": True,
            "extracted_text": text,  # Return the raw extracted text
            "data": analysis
        }
        
    except Exception as e:
        return {
            "success": False,
            "error": str(e)
        }

def create_customized_resume_from_existing(candidate_id, resume_file, job_description):
    """
    Create a customized resume from existing candidate data, uploaded PDF, and job description
    """
    try:
        # Import the function we need
        from pages.Add_Candidate_Information import get_candidate_by_id
        
        print(f"Starting customized resume creation for candidate ID: {candidate_id}")
        
        # Get candidate data from database
        candidate_data = get_candidate_by_id(candidate_id)
        if not candidate_data:
            print(f"Candidate not found for ID: {candidate_id}")
            return {
                "success": False,
                "error": "Candidate not found"
            }
        
        print(f"Found candidate: {candidate_data.get('name', 'Unknown')}")
        
        # Extract text from uploaded PDF
        pdf_text = extract_pdf_text(resume_file)
        if not pdf_text:
            print("Failed to extract text from PDF")
            return {
                "success": False,
                "error": "Could not extract text from PDF"
            }
        
        print(f"Extracted {len(pdf_text)} characters from PDF")
        
        # Combine candidate data with PDF text
        combined_data = {
            "name": candidate_data.get('name', ''),
            "email": candidate_data.get('email', ''),
            "phone": candidate_data.get('phone', ''),
            "address": candidate_data.get('address', ''),
            "qualification": candidate_data.get('qualification', ''),
            "university": candidate_data.get('university', ''),
            "graduation_year": candidate_data.get('graduation_year', ''),
            "experience_years": candidate_data.get('experience_years', 0),
            "current_company": candidate_data.get('current_company', ''),
            "current_role": candidate_data.get('current_role', ''),
            "skills": candidate_data.get('skills', []),
            "resume_text": pdf_text,
            "job_description": job_description
        }
        
        print("Generating customized resume with Groq AI...")
        
        # Generate customized resume using Groq AI
        customized_resume = generate_faang_resume_with_groq(combined_data)
        
        if not customized_resume:
            print("Failed to generate customized resume with Groq")
            return {
                "success": False,
                "error": "Failed to generate customized resume"
            }
        
        print(f"Generated resume with {len(customized_resume)} characters")
        
        # Generate PDF
        print("Generating PDF...")
        pdf_data = generate_pdf(customized_resume)
        
        print("Customized resume created successfully!")
        
        return {
            "success": True,
            "message": "Customized resume created successfully",
            "resume_text": customized_resume,
            "pdf_data": pdf_data.hex(),  # Convert bytes to hex for JSON
            "candidate_name": candidate_data.get('name', ''),
            "job_description": job_description
        }
        
    except Exception as e:
        print(f"Error in create_customized_resume_from_existing: {str(e)}")
        return {
            "success": False,
            "error": str(e)
        }

def extract_pdf_text(pdf_file):
    """Extract text from uploaded PDF file"""
    try:
        import PyPDF2
        pdf_file.seek(0)  # Reset file pointer
        reader = PyPDF2.PdfReader(pdf_file)
        text = ""
        for page in reader.pages:
            page_text = page.extract_text()
            if page_text:
                text += page_text + "\n"
        return text.strip()
    except Exception as e:
        print(f"Error extracting PDF text: {e}")
        return ""

def generate_faang_resume_with_groq(data):
    """Generate FAANG-style resume using Groq API"""
    try:
        import os
        from pages.AI import call_groq_api
        
        prompt = f"""
        You are a world-class resume writer specializing in FAANG company applications. Create a professional, customized resume based on the following information:

        CANDIDATE INFORMATION:
        - Name: {data.get('name', 'N/A')}
        - Email: {data.get('email', 'N/A')}
        - Phone: {data.get('phone', 'N/A')}
        - Address: {data.get('address', 'N/A')}
        - Qualification: {data.get('qualification', 'N/A')}
        - University: {data.get('university', 'N/A')}
        - Graduation Year: {data.get('graduation_year', 'N/A')}
        - Experience Years: {data.get('experience_years', 'N/A')}
        - Current Company: {data.get('current_company', 'N/A')}
        - Current Role: {data.get('current_role', 'N/A')}
        - Skills: {', '.join(data.get('skills', []))}

        ORIGINAL RESUME TEXT:
        {data.get('resume_text', 'N/A')}

        TARGET JOB DESCRIPTION:
        {data.get('job_description', 'N/A')}

        REQUIREMENTS:
        1. Create a FAANG-style resume with clear sections: Summary, Skills, Experience, Education, Projects
        2. Use professional, achievement-oriented language
        3. Optimize for ATS (Applicant Tracking System) with relevant keywords from the job description
        4. Do NOT fabricate or exaggerate experience - only use what's provided
        5. Ensure the resume is clean, professional, and ready for PDF conversion
        6. Remove any placeholders, comments, or instructional text
        7. Do NOT include asterisks (*) or special symbols
        8. Make it human-like but maintain formal tone
        9. Focus on quantifiable achievements and relevant skills
        10. Ensure proper formatting with clear section headers

        Respond ONLY with the customized resume text, no explanations or extra content.
        """
        
        # Call Groq API
        result = call_groq_api(prompt)
        
        if isinstance(result, dict) and result.get('success'):
            return result.get('response', '')
        elif isinstance(result, str):
            return result
        else:
            return None
            
    except Exception as e:
        print(f"Error generating FAANG resume with Groq: {e}")
        return None

# Keep the original main function for backward compatibility if needed
def main():
    """
    This function is kept for backward compatibility but is not used in Flask
    The actual functionality is now in create_resume_from_data() and process_pdf_resume()
    """
    pass 