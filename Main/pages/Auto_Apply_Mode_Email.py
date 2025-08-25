import os
import json
import yagmail
import requests
from datetime import datetime
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Email configuration
EMAIL_USER = os.getenv("EMAIL_USER")
EMAIL_PASSWORD = os.getenv("EMAIL_PASSWORD")
GROQ_API_KEY = os.getenv("GROQ_API_KEY")

def send_auto_apply_email(email_data):
    """
    Send auto-apply email using the provided data
    This function replaces the Streamlit main() function
    """
    try:
        # Extract email data
        recipient_email = email_data.get('recipient_email', '')
        job_title = email_data.get('job_title', '')
        company_name = email_data.get('company_name', '')
        candidate_name = email_data.get('candidate_name', '')
        candidate_email = email_data.get('candidate_email', '')
        resume_path = email_data.get('resume_path', '')
        cover_letter_path = email_data.get('cover_letter_path', '')
        custom_message = email_data.get('custom_message', '')
        
        # Validate required fields
        if not all([recipient_email, job_title, company_name, candidate_name]):
            return {
                "success": False,
                "error": "Missing required fields: recipient_email, job_title, company_name, candidate_name"
            }
        
        # Generate email content using AI if custom message is not provided
        if not custom_message:
            custom_message = generate_ai_cover_letter(job_title, company_name, candidate_name)
        
        # Prepare email content
        subject = f"Application for {job_title} Position at {company_name}"
        
        body = f"""
        Dear Hiring Manager,
        
        {custom_message}
        
        I have attached my resume and cover letter for your review.
        
        Best regards,
        {candidate_name}
        {candidate_email}
        """
        
        # Send email
        yag = yagmail.SMTP(EMAIL_USER, EMAIL_PASSWORD)
        
        # Prepare attachments
        attachments = []
        if resume_path and os.path.exists(resume_path):
            attachments.append(resume_path)
        if cover_letter_path and os.path.exists(cover_letter_path):
            attachments.append(cover_letter_path)
        
        yag.send(
            to=recipient_email,
            subject=subject,
            contents=body,
            attachments=attachments
        )
        
        yag.close()
        
        # Log the email sent
        log_email_sent(email_data)
        
        return {
            "success": True,
            "message": "Auto-apply email sent successfully",
            "recipient": recipient_email,
            "subject": subject,
            "attachments_count": len(attachments)
        }
        
    except Exception as e:
        return {
            "success": False,
            "error": str(e)
        }

def generate_ai_cover_letter(job_title, company_name, candidate_name):
    """Generate AI-powered cover letter content"""
    try:
        prompt = f"""
        You are an expert HR professional. Generate a compelling cover letter for the following position:
        
        Job Title: {job_title}
        Company: {company_name}
        Candidate: {candidate_name}
        
        The cover letter should:
        1. Be professional and engaging
        2. Show enthusiasm for the role and company
        3. Highlight relevant skills and experience
        4. Include a strong call to action
        5. Be concise (2-3 paragraphs)
        
        Write in first person as if the candidate is writing it.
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
            "max_tokens": 500,
            "temperature": 0.7
        }
        
        # Get API URL from environment variable
        api_url = os.getenv("GROQ_API_URL", "https://api.groq.com/openai/v1/chat/completions")
        response = requests.post(
            api_url,
            headers=headers,
            json=data
        )
        
        if response.status_code == 200:
            return response.json()["choices"][0]["message"]["content"]
        else:
            return "I am excited to apply for this position and believe my skills and experience make me an excellent candidate."
            
    except Exception as e:
        return "I am excited to apply for this position and believe my skills and experience make me an excellent candidate."

def log_email_sent(email_data):
    """Log the email sent for tracking purposes"""
    try:
        log_entry = {
            "timestamp": datetime.now().isoformat(),
            "recipient_email": email_data.get('recipient_email', ''),
            "job_title": email_data.get('job_title', ''),
            "company_name": email_data.get('company_name', ''),
            "candidate_name": email_data.get('candidate_name', ''),
            "status": "sent"
        }
        
        # Save to a log file
        log_file = "email_logs.json"
        logs = []
        
        if os.path.exists(log_file):
            try:
                with open(log_file, 'r') as f:
                    logs = json.load(f)
            except:
                logs = []
        
        logs.append(log_entry)
        
        with open(log_file, 'w') as f:
            json.dump(logs, f, indent=2)
            
    except Exception as e:
        print(f"Error logging email: {e}")

def get_email_logs():
    """Get all email logs"""
    try:
        log_file = "email_logs.json"
        if os.path.exists(log_file):
            with open(log_file, 'r') as f:
                return json.load(f)
        return []
    except Exception as e:
        return []

def resend_failed_email(email_id):
    """Resend a failed email"""
    try:
        logs = get_email_logs()
        if email_id < len(logs):
            email_data = logs[email_id]
            # Remove timestamp and status for resending
            email_data.pop('timestamp', None)
            email_data.pop('status', None)
            
            result = send_auto_apply_email(email_data)
            return result
        else:
            return {"success": False, "error": "Email ID not found"}
    except Exception as e:
        return {"success": False, "error": str(e)}

def validate_email_data(email_data):
    """Validate email data before sending"""
    required_fields = ['recipient_email', 'job_title', 'company_name', 'candidate_name']
    missing_fields = [field for field in required_fields if not email_data.get(field)]
    
    if missing_fields:
        return {
            "valid": False,
            "missing_fields": missing_fields,
            "error": f"Missing required fields: {', '.join(missing_fields)}"
        }
    
    # Validate email format
    import re
    email_pattern = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
    if not re.match(email_pattern, email_data.get('recipient_email', '')):
        return {
            "valid": False,
            "error": "Invalid email format"
        }
    
    return {"valid": True}

# Keep the original main function for backward compatibility if needed
def main():
    """
    This function is kept for backward compatibility but is not used in Flask
    The actual functionality is now in send_auto_apply_email()
    """
    pass