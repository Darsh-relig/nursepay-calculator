from flask import Flask, render_template, request, jsonify, send_from_directory, abort
import os
import importlib
from dotenv import load_dotenv
from datetime import datetime
import logging

# Load environment variables
load_dotenv()

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = Flask(__name__, 
            static_folder='../frontend/Recriuting_Dashboard',
            template_folder='../frontend/Recriuting_Dashboard')



# Security headers
@app.after_request
def add_security_headers(response):
    response.headers['X-Content-Type-Options'] = 'nosniff'
    response.headers['X-Frame-Options'] = 'DENY'
    response.headers['X-XSS-Protection'] = '1; mode=block'
    return response

# Import backend modules
try:
    from pages.Add_Candidate_Information import add_candidate_to_database, get_candidate_by_id, get_all_candidates, search_candidates_by_name
    from pages.Resume_Creator import create_resume_from_data, process_pdf_resume, create_customized_resume_from_existing
    from pages.AI import call_ai_tool
    from pages.Add_Screenshots import add_screenshot_to_database, get_screenshots_by_candidate, get_all_screenshots
    from pages.Auto_Apply_Mode_Email import send_auto_apply_email, get_email_logs, resend_failed_email
    logger.info("All backend modules imported successfully")
except ImportError as e:
    logger.error(f"Warning: Could not import some modules: {e}")

# Error handlers
@app.errorhandler(404)
def not_found(error):
    return render_template('404.html'), 404

@app.errorhandler(500)
def internal_error(error):
    return render_template('500.html'), 500

# Health check endpoint for Render
@app.route('/health')
def health_check():
    return jsonify({"status": "healthy", "timestamp": datetime.now().isoformat()})

# Frontend routes
@app.route('/')
def index():
    return render_template('index.html')

@app.route('/add-candidate')
def add_candidate():
    return render_template('add-candidate.html')

@app.route('/resume-creator')
def resume_creator():
    return render_template('resume-creator.html')

@app.route('/ai-companion')
def ai_companion():
    return render_template('Ai-companion.html')

@app.route('/add-screenshot')
def add_screenshot():
    return render_template('add-screenshot.html')

@app.route('/auto-mail')
def auto_mail():
    return render_template('auto-mail.html')

@app.route('/existing-candidate')
def existing_candidate():
    return render_template('existing-candidate.html')

@app.route('/custom-resume')
def custom_resume():
    return render_template('custom-resume.html')

@app.route('/generalized-resume')
def generalized_resume():
    return render_template('generalized-resume.html')

@app.route('/key-string-generator')
def key_string_generator():
    return render_template('key-string-generator.html')

@app.route('/nursing-calculator')
def nursing_calculator():
    return render_template('nursing-calculator.html')

@app.route('/resume-key-generator')
def resume_key_generator():
    return render_template('resume-key-generator.html')



@app.route('/api/test-env')
def test_env():
    """Test environment variables"""
    try:
        from pages.AI import get_api_key_for_user
        api_key = get_api_key_for_user('Scott Smith')
        return jsonify({
            "success": True,
            "api_key_exists": bool(api_key),
            "api_key_length": len(api_key) if api_key else 0,
            "env_vars": {
                "GROQ_API_KEY_SCOTT_SMITH": bool(os.getenv("GROQ_API_KEY_SCOTT_SMITH")),
                "GROQ_API_KEY_SCOTT_SMITH_VALUE": os.getenv("GROQ_API_KEY_SCOTT_SMITH")[:10] + "..." if os.getenv("GROQ_API_KEY_SCOTT_SMITH") else None,
                "DATABASE_URL": bool(os.getenv("DATABASE_URL"))
            }
        })
    except Exception as e:
        return jsonify({
            "success": False,
            "error": str(e)
        })

@app.route('/ask-ally')
def ask_ally():
    return render_template('ask-ally.html')

@app.route('/ask-ally-chat')
def ask_ally_chat():
    return render_template('ask-ally-chat.html')

@app.route('/ask-ally-interview')
def ask_ally_interview():
    return render_template('ask-ally-interview.html')

@app.route('/ask-ally-resume')
def ask_ally_resume():
    return render_template('ask-ally-resume.html')

@app.route('/ask-ally-salary')
def ask_ally_salary():
    return render_template('ask-ally-salary.html')

# Serve navbar and footer as static files
@app.route('/navbar.html')
def navbar():
    return send_from_directory('../frontend/Recriuting_Dashboard', 'navbar.html', mimetype='text/html')

@app.route('/footer.html')
def footer():
    return send_from_directory('../frontend/Recriuting_Dashboard', 'footer.html', mimetype='text/html')

# API endpoints for backend functionality
@app.route('/api/add-candidate', methods=['POST'])
def api_add_candidate():
    """Add a new candidate to the database with AI analysis"""
    try:
        data = request.get_json()
        if not data:
            return jsonify({"success": False, "error": "No data provided"}), 400
        
        # Validate required fields
        required_fields = ['name', 'email', 'phone']
        for field in required_fields:
            if not data.get(field):
                return jsonify({"success": False, "error": f"Missing required field: {field}"}), 400
        
        result = add_candidate_to_database(data)
        logger.info(f"Candidate added successfully: {data.get('name')}")
        return jsonify({"success": True, "message": "Candidate added successfully", "data": result})
    except Exception as e:
        logger.error(f"Error adding candidate: {str(e)}")
        return jsonify({"success": False, "error": str(e)}), 500

@app.route('/api/get-candidate/<int:candidate_id>', methods=['GET'])
def api_get_candidate(candidate_id):
    """Get candidate information by ID"""
    try:
        result = get_candidate_by_id(candidate_id)
        if result:
            return jsonify({"success": True, "data": result})
        else:
            return jsonify({"success": False, "error": "Candidate not found"}), 404
    except Exception as e:
        logger.error(f"Error getting candidate {candidate_id}: {str(e)}")
        return jsonify({"success": False, "error": str(e)}), 500

@app.route('/api/get-all-candidates', methods=['GET'])
def api_get_all_candidates():
    """Get all candidates from the database"""
    try:
        result = get_all_candidates()
        return jsonify({"success": True, "data": result})
    except Exception as e:
        logger.error(f"Error getting all candidates: {str(e)}")
        return jsonify({"success": False, "error": str(e)}), 500

@app.route('/api/create-resume', methods=['POST'])
def api_create_resume():
    """Create a resume from provided data"""
    try:
        data = request.get_json()
        if not data:
            return jsonify({"success": False, "error": "No data provided"}), 400
        
        result = create_resume_from_data(data)
        return jsonify(result)
    except Exception as e:
        logger.error(f"Error creating resume: {str(e)}")
        return jsonify({"success": False, "error": str(e)}), 500

@app.route('/api/process-pdf-resume', methods=['POST'])
def api_process_pdf_resume():
    """Process uploaded PDF resume and extract information"""
    try:
        # Handle file upload
        if 'pdf_file' not in request.files:
            return jsonify({"success": False, "error": "No PDF file provided"}), 400
        
        pdf_file = request.files['pdf_file']
        if pdf_file.filename == '':
            return jsonify({"success": False, "error": "No file selected"}), 400
        
        # Validate file type
        if not pdf_file.filename.lower().endswith('.pdf'):
            return jsonify({"success": False, "error": "File must be a PDF"}), 400
        
        result = process_pdf_resume(pdf_file)
        logger.info(f"PDF resume processed successfully: {pdf_file.filename}")
        return jsonify(result)
    except Exception as e:
        logger.error(f"Error processing PDF resume: {str(e)}")
        return jsonify({"success": False, "error": str(e)}), 500

@app.route('/api/ai-companion', methods=['POST'])
def api_ai_companion():
    """Access AI companion tools for recruitment"""
    try:
        data = request.get_json()
        if not data:
            return jsonify({"success": False, "error": "No data provided"}), 400
        
        tool = data.get('tool')
        user_name = data.get('user_name', 'Scott Smith')  # Default user
        
        if not tool:
            return jsonify({"success": False, "error": "Tool name is required"}), 400
        
        # Handle general chat specifically
        if tool == 'general_chat':
            question = data.get('data', {}).get('question', '')
            if not question:
                return jsonify({"success": False, "error": "Question is required"}), 400
            
            # Get API key for user
            from pages.AI import get_api_key_for_user, call_groq_api
            api_key = get_api_key_for_user(user_name)
            if not api_key:
                return jsonify({"success": False, "error": "No API key available"}), 500
            
            # Call the AI API directly
            response = call_groq_api(question, api_key, max_tokens=4096)
            return jsonify({"success": True, "response": response})
        
        # Handle other tools
        result = call_ai_tool(tool, data, user_name)
        logger.info(f"AI tool {tool} used by {user_name}")
        return jsonify(result)
    except Exception as e:
        logger.error(f"Error using AI companion: {str(e)}")
        return jsonify({"success": False, "error": str(e)}), 500

@app.route('/api/add-screenshot', methods=['POST'])
def api_add_screenshot():
    """Add screenshot metadata to the database"""
    try:
        data = request.get_json()
        if not data:
            return jsonify({"success": False, "error": "No data provided"}), 400
        
        # Validate required fields
        required_fields = ['candidate_name', 'company_name']
        for field in required_fields:
            if not data.get(field):
                return jsonify({"success": False, "error": f"Missing required field: {field}"}), 400
        
        result = add_screenshot_to_database(data)
        logger.info(f"Screenshot added for candidate: {data.get('candidate_name')}")
        return jsonify({"success": True, "message": "Screenshot added successfully", "data": result})
    except Exception as e:
        logger.error(f"Error adding screenshot: {str(e)}")
        return jsonify({"success": False, "error": str(e)}), 500

@app.route('/api/get-screenshots/<candidate_name>', methods=['GET'])
def api_get_screenshots_by_candidate(candidate_name):
    """Get all screenshots for a specific candidate"""
    try:
        result = get_screenshots_by_candidate(candidate_name)
        return jsonify({"success": True, "data": result})
    except Exception as e:
        logger.error(f"Error getting screenshots for {candidate_name}: {str(e)}")
        return jsonify({"success": False, "error": str(e)}), 500

@app.route('/api/get-all-screenshots', methods=['GET'])
def api_get_all_screenshots():
    """Get all screenshots from the database"""
    try:
        result = get_all_screenshots()
        return jsonify({"success": True, "data": result})
    except Exception as e:
        logger.error(f"Error getting all screenshots: {str(e)}")
        return jsonify({"success": False, "error": str(e)}), 500

@app.route('/api/auto-apply', methods=['POST'])
def api_auto_apply():
    """Send auto-apply email with AI-generated content"""
    try:
        data = request.get_json()
        if not data:
            return jsonify({"success": False, "error": "No data provided"}), 400
        
        # Validate required fields
        required_fields = ['recipient_email', 'job_title', 'company_name', 'candidate_name']
        for field in required_fields:
            if not data.get(field):
                return jsonify({"success": False, "error": f"Missing required field: {field}"}), 400
        
        result = send_auto_apply_email(data)
        logger.info(f"Auto-apply email sent to {data.get('recipient_email')}")
        return jsonify(result)
    except Exception as e:
        logger.error(f"Error sending auto-apply email: {str(e)}")
        return jsonify({"success": False, "error": str(e)}), 500

@app.route('/api/get-email-logs', methods=['GET'])
def api_get_email_logs():
    """Get email logs for tracking"""
    try:
        result = get_email_logs()
        return jsonify({"success": True, "data": result})
    except Exception as e:
        logger.error(f"Error getting email logs: {str(e)}")
        return jsonify({"success": False, "error": str(e)}), 500

@app.route('/api/resend-email/<int:email_id>', methods=['POST'])
def api_resend_email(email_id):
    """Resend a failed email"""
    try:
        result = resend_failed_email(email_id)
        logger.info(f"Email {email_id} resent successfully")
        return jsonify(result)
    except Exception as e:
        logger.error(f"Error resending email {email_id}: {str(e)}")
        return jsonify({"success": False, "error": str(e)}), 500

@app.route('/api/generate-key-strings-job', methods=['POST'])
def api_generate_key_strings_job():
    """Generate key strings from job description"""
    try:
        logger.info("=== API CALL STARTED ===")
        data = request.get_json()
        logger.info(f"Received data: {data}")
        
        if not data:
            logger.error("No data provided")
            return jsonify({"success": False, "error": "No data provided"}), 400
        
        job_description = data.get('job_description', '')
        user_name = data.get('user_name', 'Scott Smith')
        
        logger.info(f"Job description length: {len(job_description)}")
        logger.info(f"User name: {user_name}")
        
        if not job_description:
            logger.error("Job description is required")
            return jsonify({"success": False, "error": "Job description is required"}), 400
        
        # Get API key for user
        logger.info("Importing AI modules...")
        from pages.AI import get_api_key_for_user, generate_key_strings_from_job_description
        logger.info("AI modules imported successfully")
        
        logger.info("Getting API key for user...")
        api_key = get_api_key_for_user(user_name)
        logger.info(f"API key retrieved: {'Yes' if api_key else 'No'}")
        
        if not api_key:
            logger.error(f"No API key available for user: {user_name}")
            return jsonify({"success": False, "error": "No API key available"}), 500
        
        # Generate key strings
        logger.info("Calling AI to generate key strings...")
        result = generate_key_strings_from_job_description(job_description, api_key)
        logger.info("AI call completed")
        
        # Debug logging and fix response if needed
        logger.info(f"Raw AI result for job description: {result}")
        logger.info(f"Result type: {type(result)}")
        
        # Check if result has the expected structure
        if isinstance(result, str):
            try:
                import json
                parsed = json.loads(result)
                if 'boolean_search_terms' not in parsed:
                    logger.error(f"AI response missing boolean_search_terms: {parsed}")
                    # Try to fix the response by adding the missing field
                    if 'skills' in parsed or 'alternative_titles' in parsed or 'key_phrases' in parsed:
                        # Convert old format to new format
                        skills = parsed.get('skills', [])
                        titles = parsed.get('alternative_titles', [])
                        phrases = parsed.get('key_phrases', [])
                        
                        # Generate Boolean search terms from the available data
                        boolean_terms = []
                        if skills and titles:
                            boolean_terms.append(f'("{skills[0]}" OR "{skills[1] if len(skills) > 1 else skills[0]}") AND ("{titles[0]}" OR "{titles[1] if len(titles) > 1 else titles[0]}") AND ("Technology" OR "Software" OR "IT")')
                        if skills and phrases:
                            boolean_terms.append(f'("{skills[0]}" OR "{skills[1] if len(skills) > 1 else skills[0]}") AND ("{phrases[0]}" OR "{phrases[1] if len(phrases) > 1 else phrases[0]}") AND ("Engineering" OR "Development" OR "Analysis")')
                        if titles and phrases:
                            boolean_terms.append(f'("{titles[0]}" OR "{titles[1] if len(titles) > 1 else titles[0]}") AND ("{phrases[0]}" OR "{phrases[1] if len(phrases) > 1 else phrases[0]}") AND ("Professional" OR "Expert" OR "Specialist")')
                        
                        if boolean_terms:
                            parsed['boolean_search_terms'] = boolean_terms
                            result = json.dumps(parsed)
                            logger.info(f"Fixed AI response by adding {len(boolean_terms)} Boolean terms")
                        else:
                            logger.error("Could not generate Boolean terms from available data")
                else:
                    logger.info(f"AI response has {len(parsed['boolean_search_terms'])} Boolean terms")
            except json.JSONDecodeError:
                logger.error(f"AI response is not valid JSON: {result[:200]}...")
                # Try to extract Boolean terms from raw text
                import re
                boolean_terms = re.findall(r'\([^)]+\)\s+AND\s+\([^)]+\)(?:\s+AND\s+\([^)]+\))?', result)
                if boolean_terms:
                    fixed_result = {"boolean_search_terms": boolean_terms}
                    result = json.dumps(fixed_result)
                    logger.info(f"Fixed AI response by adding {len(boolean_terms)} Boolean terms")
                else:
                    logger.error("No Boolean terms found in raw text")
        
        logger.info(f"Key strings generated from job description by {user_name}")
        return jsonify({"success": True, "response": result})
        
    except Exception as e:
        logger.error(f"Error generating key strings from job: {str(e)}")
        return jsonify({"success": False, "error": str(e)}), 500

@app.route('/api/generate-key-strings-resume', methods=['POST'])
def api_generate_key_strings_resume():
    """Generate key strings from resume text"""
    try:
        data = request.get_json()
        if not data:
            return jsonify({"success": False, "error": "No data provided"}), 400
        
        resume_text = data.get('resume_text', '')
        user_name = data.get('user_name', 'Scott Smith')
        
        if not resume_text:
            return jsonify({"success": False, "error": "Resume text is required"}), 400
        
        # Get API key for user
        from pages.AI import get_api_key_for_user, generate_key_strings_from_resume
        api_key = get_api_key_for_user(user_name)
        if not api_key:
            return jsonify({"success": False, "error": "No API key available"}), 500
        
        # Generate key strings
        result = generate_key_strings_from_resume(resume_text, api_key)
        
        # Debug logging
        logger.info(f"Raw AI result: {result}")
        logger.info(f"Result type: {type(result)}")
        
        # Check if result has the expected structure
        if isinstance(result, str):
            try:
                import json
                parsed = json.loads(result)
                if 'boolean_search_terms' not in parsed:
                    logger.error(f"AI response missing boolean_search_terms: {parsed}")
                    # Try to fix the response by adding the missing field
                    if 'skills' in parsed or 'alternative_titles' in parsed or 'key_phrases' in parsed:
                        # Convert old format to new format
                        skills = parsed.get('skills', [])
                        titles = parsed.get('alternative_titles', [])
                        phrases = parsed.get('key_phrases', [])
                        
                        # Generate Boolean search terms from the available data
                        boolean_terms = []
                        if skills and titles:
                            boolean_terms.append(f'("{skills[0]}" OR "{skills[1] if len(skills) > 1 else skills[0]}") AND ("{titles[0]}" OR "{titles[1] if len(titles) > 1 else titles[0]}") AND ("Technology" OR "Software" OR "IT")')
                        if skills and phrases:
                            boolean_terms.append(f'("{skills[0]}" OR "{skills[1] if len(skills) > 1 else skills[0]}") AND ("{phrases[0]}" OR "{phrases[1] if len(phrases) > 1 else phrases[0]}") AND ("Engineering" OR "Development" OR "Analysis")')
                        if titles and phrases:
                            boolean_terms.append(f'("{titles[0]}" OR "{titles[1] if len(titles) > 1 else titles[0]}") AND ("{phrases[0]}" OR "{phrases[1] if len(phrases) > 1 else phrases[0]}") AND ("Professional" OR "Expert" OR "Specialist")')
                        
                        if boolean_terms:
                            parsed['boolean_search_terms'] = boolean_terms
                            result = json.dumps(parsed)
                            logger.info(f"Fixed AI response by adding {len(boolean_terms)} Boolean terms")
                        else:
                            logger.error("Could not generate Boolean terms from available data")
                else:
                    logger.info(f"AI response has {len(parsed['boolean_search_terms'])} Boolean terms")
            except json.JSONDecodeError:
                logger.error(f"AI response is not valid JSON: {result[:200]}...")
                # Try to extract Boolean terms from raw text
                import re
                boolean_terms = re.findall(r'\([^)]+\)\s+AND\s+\([^)]+\)(?:\s+AND\s+\([^)]+\))?', result)
                if boolean_terms:
                    fixed_result = {"boolean_search_terms": boolean_terms}
                    result = json.dumps(fixed_result)
                    logger.info(f"Extracted {len(boolean_terms)} Boolean terms from raw text")
                else:
                    logger.error("No Boolean terms found in raw text")
        
        logger.info(f"Key strings generated from resume by {user_name}")
        return jsonify({"success": True, "response": result})
        
    except Exception as e:
        logger.error(f"Error generating key strings from resume: {str(e)}")
        return jsonify({"success": False, "error": str(e)}), 500

@app.route('/api/extract-pdf-text', methods=['POST'])
def api_extract_pdf_text():
    """Extract text from uploaded PDF file"""
    try:
        # Check if file is present
        if 'pdf_file' not in request.files:
            return jsonify({"success": False, "error": "No PDF file provided"}), 400
        
        pdf_file = request.files['pdf_file']
        if pdf_file.filename == '':
            return jsonify({"success": False, "error": "No file selected"}), 400
        
        # Validate file type
        if not pdf_file.filename.lower().endswith('.pdf'):
            return jsonify({"success": False, "error": "File must be a PDF"}), 400
        
        # Debug: Log file information
        logger.info(f"Processing PDF file: {pdf_file.filename}")
        logger.info(f"File content type: {pdf_file.content_type}")
        logger.info(f"File size: {pdf_file.content_length if hasattr(pdf_file, 'content_length') else 'Unknown'}")
        
        # Import the PDF processing function
        from pages.Resume_Creator import process_pdf_resume
        
        # Process the PDF and extract text
        result = process_pdf_resume(pdf_file)
        
        # Debug logging
        logger.info(f"PDF processing result: {result}")
        
        if result.get('success'):
            extracted_text = result.get('extracted_text', '')
            logger.info(f"PDF text extracted successfully: {pdf_file.filename}, Text length: {len(extracted_text)}")
            
            # Check if text is actually extracted
            if not extracted_text or len(extracted_text.strip()) < 10:
                logger.error(f"Extracted text is too short: {len(extracted_text)} characters")
                return jsonify({"success": False, "error": "Text extraction failed - extracted text is too short"}), 500
            
            return jsonify({
                "success": True, 
                "extracted_text": extracted_text,
                "filename": pdf_file.filename,
                "text_length": len(extracted_text)
            })
        else:
            error_msg = result.get('error', 'Failed to extract text')
            logger.error(f"PDF processing failed: {error_msg}")
            return jsonify({"success": False, "error": error_msg}), 500
        
    except Exception as e:
        logger.error(f"Error extracting PDF text: {str(e)}")
        return jsonify({"success": False, "error": str(e)}), 500

@app.route('/api/general-chat', methods=['POST'])
def api_general_chat():
    """General chat endpoint for asking anything"""
    try:
        logger.info("=== GENERAL CHAT API CALL STARTED ===")
        data = request.get_json()
        logger.info(f"Received data: {data}")
        
        if not data:
            logger.error("No data provided")
            return jsonify({"success": False, "error": "No data provided"}), 400
        
        question = data.get('question', '')
        user_name = data.get('user_name', 'Scott Smith')
        
        logger.info(f"Question: {question[:100]}...")
        logger.info(f"User name: {user_name}")
        
        if not question:
            logger.error("Question is required")
            return jsonify({"success": False, "error": "Question is required"}), 400
        
        # Get API key for user
        logger.info("Importing AI modules...")
        from pages.AI import get_api_key_for_user, enhanced_general_chat
        logger.info("AI modules imported successfully")
        
        logger.info("Getting API key for user...")
        api_key = get_api_key_for_user(user_name)
        logger.info(f"API key retrieved: {'Yes' if api_key else 'No'}")
        
        if not api_key:
            logger.error(f"No API key available for user: {user_name}")
            return jsonify({"success": False, "error": "No API key available"}), 500
        
        # Call the enhanced general chat function
        logger.info("Calling enhanced_general_chat function...")
        result = enhanced_general_chat(question, user_name)
        logger.info("AI response received successfully")
        
        if result and result.get('success'):
            return jsonify({
                "success": True,
                "response": result.get('response', ''),
                "model_used": result.get('model_used', 'Unknown'),
                "tokens_used": result.get('tokens_used', 0)
            })
        else:
            error_msg = result.get('error', 'Unknown error') if result else 'No response from AI service'
            logger.error(f"AI service error: {error_msg}")
            return jsonify({"success": False, "error": error_msg}), 500
        
    except Exception as e:
        logger.error(f"Error in general chat: {str(e)}")
        logger.error(f"Error type: {type(e)}")
        logger.error(f"Error traceback: {e.__traceback__}")
        return jsonify({"success": False, "error": str(e)}), 500

@app.route('/api/create-customized-resume', methods=['POST'])
def api_create_customized_resume():
    """Create a customized resume from existing candidate data, uploaded PDF, and job description"""
    try:
        # Check if file is uploaded
        if 'resume_file' not in request.files:
            return jsonify({"success": False, "error": "No resume file uploaded"}), 400
        
        resume_file = request.files['resume_file']
        if resume_file.filename == '':
            return jsonify({"success": False, "error": "No resume file selected"}), 400
        
        # Get form data
        candidate_id = request.form.get('candidate_id')
        job_description = request.form.get('job_description')
        
        if not candidate_id or not job_description:
            return jsonify({"success": False, "error": "Missing candidate ID or job description"}), 400
        
        # Process the request
        result = create_customized_resume_from_existing(candidate_id, resume_file, job_description)
        
        if result.get("success"):
            logger.info(f"Customized resume created successfully for candidate {candidate_id}")
            return jsonify(result)
        else:
            logger.error(f"Error creating customized resume: {result.get('error')}")
            return jsonify(result), 500
            
    except Exception as e:
        logger.error(f"Error in create-customized-resume: {str(e)}")
        return jsonify({"success": False, "error": str(e)}), 500

@app.route('/api/search-candidates', methods=['GET'])
def api_search_candidates():
    """Search candidates by name"""
    try:
        search_term = request.args.get('name', '').strip()
        if not search_term:
            return jsonify({"success": False, "error": "Search term is required"}), 400
        
        # Search candidates by name
        result = search_candidates_by_name(search_term)
        
        if result.get("success"):
            logger.info(f"Candidate search successful for term: {search_term}")
            return jsonify(result)
        else:
            logger.error(f"Error searching candidates: {result.get('error')}")
            return jsonify(result), 500
            
    except Exception as e:
        logger.error(f"Error in search-candidates: {str(e)}")
        return jsonify({"success": False, "error": str(e)}), 500

# Catch-all route to serve static files from the frontend directory (GET requests only)
@app.route('/<path:filename>', methods=['GET'])
def serve_static(filename):
    """Serve static files from the frontend directory"""
    # Don't serve API routes as static files
    if filename.startswith('api/'):
        abort(404)
    
    try:
        return send_from_directory('../frontend/Recriuting_Dashboard', filename)
    except FileNotFoundError:
        abort(404)

if __name__ == '__main__':
    # Production configuration
    port = int(os.environ.get('PORT', 5000))
    debug = os.environ.get('FLASK_DEBUG', 'False').lower() == 'true'
    
    app.run(debug=debug, host='0.0.0.0', port=port)
