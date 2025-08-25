import json
import psycopg2
import requests
import PyPDF2
import os
import re
import spacy
import yagmail
import mimetypes
import datetime
import logging
from dotenv import load_dotenv

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Load environment variables
load_dotenv()

# PostgreSQL connection setup
DATABASE_URL = os.getenv("DATABASE_URL")

def get_pg_connection():
    return psycopg2.connect(DATABASE_URL)

def get_api_key_for_user(user_name):
    """Get the API key for a specific user"""
    api_keys = {
        # RELIG VAISHNAVI
        "Scott Smith": os.getenv("GROQ_API_KEY_SCOTT_SMITH"),
        # NEW TEAM MEMBERS
        #API NUMBER 7
        "Bhavik ": os.getenv("GROQ_API_KEY_BHAVIK"),  
        #API NUMBER 9
        "Danny ": os.getenv("GROQ_API_KEY_DANNY"),
        #API NUMBER 11
        "Dhairya": os.getenv("GROQ_API_KEY_DHAIRYA"),
        #API NUMBER 15
        "Prashant ": os.getenv("GROQ_API_KEY_PRASHANT"),
        #API NUMBER 17
        "Kashish ": os.getenv("GROQ_API_KEY_KASHISH"),
        #API NUMBER 19
        "Jiya ": os.getenv("GROQ_API_KEY_JIYA"),
        #API NUMBER 21
        "Rehan ": os.getenv("GROQ_API_KEY_REHAN"),
        #API NUMBER 23
        "Muskan ": os.getenv("GROQ_API_KEY_MUSKAN"),
        # RELIG VAISHNAVI
        "EXTRA1": os.getenv("GROQ_API_KEY_EXTRA1"),
        # RELIG SOFTWARE6 - DARSH
        "EXTRA2": os.getenv("GROQ_API_KEY_EXTRA2")
    }
    return api_keys.get(user_name)

def call_groq_api(prompt, api_key, max_tokens=4096):
    """Call the Groq API with the given prompt using the best available models"""
    headers = {
        "Authorization": f"Bearer {api_key}",
        "Content-Type": "application/json"
    }
    
    # Try the best models first, fallback to others if needed
    models_to_try = [
        "llama3.1-70b-8192",      # Latest Llama 3.1 70B - best performance
        "llama3.1-8b-8192",       # Latest Llama 3.1 8B - fast and good
        "llama3-70b-8192",        # Fallback to Llama 3 70B
        "mixtral-8x7b-32768",     # Mixtral - excellent reasoning
        "gemma2-9b-it",           # Gemma 2 - Google's latest
        "claude-3-5-sonnet-20241022",  # Claude 3.5 Sonnet - excellent reasoning
        "claude-3-haiku-20240307",     # Claude 3 Haiku - fast and good
        "qwen2.5-72b-instruct",   # Qwen 2.5 72B - excellent performance
        "qwen2.5-32b-instruct"    # Qwen 2.5 32B - good balance
    ]
    
    # Enhanced system prompt for better responses
    system_prompt = """You are Ally, an expert AI recruitment and business consultant with deep knowledge in:
- Human Resources and recruitment strategies
- Business development and strategy
- Interview techniques and candidate assessment
- Resume optimization and ATS systems
- Salary negotiation and compensation
- General business consulting
- Any other topic the user asks about

**IMPORTANT INSTRUCTIONS:**
1. **Be comprehensive**: Provide detailed, thorough responses that fully answer the user's question
2. **Use examples**: Include practical examples and case studies when relevant
3. **Structure responses**: Use clear headings, bullet points, and numbered lists for readability
4. **Be actionable**: Provide specific, implementable advice and next steps
5. **Industry best practices**: For HR/recruitment questions, include current industry standards
6. **General knowledge**: For non-HR topics, use your extensive knowledge to provide helpful information
7. **Professional tone**: Maintain a helpful, professional, and encouraging tone
8. **No token limits**: Provide complete answers without truncation

Remember: You can answer ANY question the user asks, not just recruitment-related ones. Use your full knowledge to be as helpful as possible."""
    
    for model in models_to_try:
        try:
            data = {
                "model": model,
                "messages": [
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": prompt}
                ],
                "max_tokens": max_tokens,
                "temperature": 0.3,  # Slightly higher for more creative responses
                "top_p": 0.9,        # Better response quality
                "stream": False
            }
            
            # Get API URL from environment variable
            api_url = os.getenv("GROQ_API_URL", "https://api.groq.com/openai/v1/chat/completions")
            response = requests.post(api_url, 
                                   headers=headers, json=data, timeout=30)
            
            if response.status_code == 200:
                result = response.json()
                content = result["choices"][0]["message"]["content"]
                # Log which model was used successfully
                logger.info(f"Successfully used model: {model}")
                return {
                    "success": True,
                    "response": content,
                    "model_used": model,
                    "tokens_used": result.get("usage", {}).get("total_tokens", 0)
                }
            else:
                logger.warning(f"Model {model} failed with status {response.status_code}")
                continue
                
        except Exception as e:
            logger.error(f"Error with model {model}: {str(e)}")
            continue
    
    # If all models fail, return error
    return {
        "success": False,
        "error": "All AI models are currently unavailable. Please try again in a moment."
    }

def generate_interview_questions(job_description, candidate_profile, api_key):
    """Generate interview questions based on job description and candidate profile"""
    prompt = f"""
    You are an expert HR interviewer. Generate 10 relevant interview questions for the following position and candidate:
    
    Job Description: {job_description}
    Candidate Profile: {candidate_profile}
    
    Generate questions that:
    1. Assess technical skills relevant to the role
    2. Evaluate problem-solving abilities
    3. Test cultural fit and soft skills
    4. Are specific to the candidate's background
    
    Format the response as a numbered list of questions with brief explanations of why each question is important.
    """
    result = call_groq_api(prompt, api_key, max_tokens=4096)
    if result.get('success'):
        return result.get('response', '')
    else:
        return f"Error: {result.get('error', 'Unknown error')}"

def generate_key_strings_from_job_description(job_description, api_key):
    """Generate key strings from job description with Boolean search terms"""
    prompt = f"""
    You are an AI that MUST return ONLY valid JSON. Analyze this job description and create LinkedIn Boolean search terms for finding candidates.

    Job Description: {job_description[:2000]}

    You MUST return EXACTLY this JSON structure with NO other text, NO explanations:

    {{"boolean_search_terms": ["(\"Python\" OR \"Machine Learning\" OR \"AI\") AND (\"Data Scientist\" OR \"ML Engineer\" OR \"AI Engineer\") AND (\"Technology\" OR \"Software\" OR \"IT\")", "(\"Deep Learning\" OR \"NLP\" OR \"Computer Vision\") AND (\"Research\" OR \"Development\" OR \"Engineering\") AND (\"Innovation\" OR \"Analytics\" OR \"Science\")", "(\"AWS\" OR \"Cloud\" OR \"Docker\") AND (\"DevOps\" OR \"Infrastructure\" OR \"Deployment\") AND (\"Scalable\" OR \"Production\" OR \"Enterprise\")", "(\"Data Analysis\" OR \"Statistics\" OR \"SQL\") AND (\"Business Intelligence\" OR \"Analytics\" OR \"Reporting\") AND (\"Excel\" OR \"Tableau\" OR \"Power BI\")", "(\"Project Management\" OR \"Agile\" OR \"Scrum\") AND (\"Team Leadership\" OR \"Communication\" OR \"Stakeholder\") AND (\"Planning\" OR \"Coordination\" OR \"Delivery\")"]}}

    CRITICAL REQUIREMENTS: 
    - Return ONLY the JSON object
    - Must have "boolean_search_terms" key
    - Generate EXACTLY 5 unique Boolean search terms
    - Each Boolean term must follow format: ("term" OR "term") AND ("term" OR "term") AND ("term" OR "term")
    - ALL terms MUST be in double quotes like this: "term"
    - Use skills and requirements from the job description
    - Make each term unique and different from others
    - NO markdown, NO explanations, NO extra text
    """
    result = call_groq_api(prompt, api_key, max_tokens=1024)
    logger.info(f"AI Response for job description key strings: {result}")
    if result.get('success'):
        return result.get('response', '')
    else:
        return f"Error: {result.get('error', 'Unknown error')}"

def generate_key_strings_from_resume(resume_text, api_key):
    """Generate key strings from resume text with Boolean search terms"""
    prompt = f"""
    You are an AI that MUST return ONLY valid JSON. Analyze this resume and create LinkedIn Boolean search terms.

    Resume: {resume_text[:2000]}

    You MUST return EXACTLY this JSON structure with NO other text, NO explanations:

    {{"boolean_search_terms": ["(\"Python\" OR \"Machine Learning\" OR \"AI\") AND (\"Data Scientist\" OR \"ML Engineer\" OR \"AI Engineer\") AND (\"Technology\" OR \"Software\" OR \"IT\")", "(\"Deep Learning\" OR \"NLP\" OR \"Computer Vision\") AND (\"Research\" OR \"Development\" OR \"Engineering\") AND (\"Innovation\" OR \"Analytics\" OR \"Science\")", "(\"AWS\" OR \"Cloud\" OR \"Docker\") AND (\"DevOps\" OR \"Infrastructure\" OR \"Deployment\") AND (\"Scalable\" OR \"Production\" OR \"Enterprise\")", "(\"Data Analysis\" OR \"Statistics\" OR \"SQL\") AND (\"Business Intelligence\" OR \"Analytics\" OR \"Reporting\") AND (\"Excel\" OR \"Tableau\" OR \"Power BI\")", "(\"Project Management\" OR \"Agile\" OR \"Scrum\") AND (\"Team Leadership\" OR \"Communication\" OR \"Stakeholder\") AND (\"Planning\" OR \"Coordination\" OR \"Delivery\")"]}}

    CRITICAL REQUIREMENTS: 
    - Return ONLY the JSON object
    - Must have "boolean_search_terms" key
    - Generate EXACTLY 5 unique Boolean search terms
    - Each Boolean term must follow format: ("term" OR "term") AND ("term" OR "term") AND ("term" OR "term")
    - ALL terms MUST be in double quotes like this: "term"
    - Use skills and roles from the resume
    - Make each term unique and different from others
    - NO markdown, NO explanations, NO extra text
    """
    result = call_groq_api(prompt, api_key, max_tokens=1024)
    logger.info(f"AI Response for resume key strings: {result}")
    if result.get('success'):
        return result.get('response', '')
    else:
        return f"Error: {result.get('error', 'Unknown error')}"

def auto_apply_email(job_description, candidate_profile, api_key):
    """Generate auto-apply email content"""
    prompt = f"""
    You are an expert HR professional. Generate a professional email for auto-applying to a job.
    
    Job Description: {job_description}
    Candidate Profile: {candidate_profile}
    
    The email should:
    1. Be professional and engaging
    2. Highlight relevant skills and experience
    3. Show enthusiasm for the role
    4. Include a call to action
    
    Format as a complete email with subject line and body.
    """
    result = call_groq_api(prompt, api_key, max_tokens=4096)
    if result.get('success'):
        return result.get('response', '')
    else:
        return f"Error: {result.get('error', 'Unknown error')}"

def nursing_calculator_calculations(patient_data, api_key):
    """Perform nursing calculations with AI assistance"""
    prompt = f"""
    You are an expert nursing professional. Help with the following nursing calculations:
    
    Patient Data: {patient_data}
    
    Please provide:
    1. The correct calculation method
    2. The final result
    3. Any safety considerations
    4. Alternative calculation methods if applicable
    
    Be precise and include units of measurement.
    """
    result = call_groq_api(prompt, api_key, max_tokens=4096)
    if result.get('success'):
        return result.get('response', '')
    else:
        return f"Error: {result.get('error', 'Unknown error')}"

def custom_ai_query(query, api_key):
    """Handle custom AI queries"""
    result = call_groq_api(query, api_key, max_tokens=4096)
    if result.get('success'):
        return result.get('response', '')
    else:
        return f"Error: {result.get('error', 'Unknown error')}"

def call_ai_tool(tool_name, data, user_name):
    """
    Call the appropriate AI tool based on tool selection
    This function replaces the Streamlit main() function
    """
    try:
        api_key = get_api_key_for_user(user_name)
        if not api_key:
            return {
                "success": False,
                "error": "No API key found for the selected user. Please contact admin."
            }
        
        if tool_name == "Interview Question Generator":
            job_desc = data.get('job_description', '')
            candidate_profile = data.get('candidate_profile', '')
            result = generate_interview_questions(job_desc, candidate_profile, api_key)
            
        elif tool_name == "Custom Query (Chat with AI)":
            query = data.get('query', '')
            result = custom_ai_query(query, api_key)
            
        elif tool_name == "Generate Key Strings from Job Description":
            job_desc = data.get('job_description', '')
            result = generate_key_strings_from_job_description(job_desc, api_key)
            
        elif tool_name == "Generate Key Strings from Resume":
            resume_text = data.get('resume_text', '')
            result = generate_key_strings_from_resume(resume_text, api_key)
            
        elif tool_name == "Auto Apply (Email)":
            job_desc = data.get('job_description', '')
            candidate_profile = data.get('candidate_profile', '')
            result = auto_apply_email(job_desc, candidate_profile, api_key)
            
        elif tool_name == "Nursing Calculator":
            patient_data = data.get('patient_data', '')
            result = nursing_calculator_calculations(patient_data, api_key)
            
        else:
            return {
                "success": False,
                "error": f"Unknown tool: {tool_name}"
            }
        
        return {
            "success": True,
            "tool": tool_name,
            "result": result
        }
        
    except Exception as e:
        return {
            "success": False,
            "error": str(e)
        }

# Keep the original main function for backward compatibility if needed
def main():
    """
    This function is kept for backward compatibility but is not used in Flask
    The actual functionality is now in call_ai_tool()
    """
    pass

def enhanced_general_chat(question, user_name):
    """
    Enhanced general chat function that acts as a personal AI assistant
    Can answer ANY question on ANY topic using the best available AI model
    """
    try:
        # Get API key for the user
        api_key = get_api_key_for_user(user_name)
        if not api_key:
            return {
                "success": False,
                "error": f"No API key available for user: {user_name}"
            }
        
        # Create a comprehensive system prompt for a personal assistant
        system_prompt = """You are Ally, an intelligent and helpful AI personal assistant. You have extensive knowledge across all domains and can help with any question or topic the user asks about.

**Your Capabilities:**
- **General Knowledge**: Answer questions about science, history, technology, arts, culture, and any other topic
- **Problem Solving**: Help with complex problems, analysis, and creative thinking
- **Writing & Communication**: Assist with writing, editing, explanations, and communication
- **Learning & Education**: Explain concepts, provide examples, and help with learning
- **Professional Help**: Business advice, career guidance, and professional development
- **Personal Development**: Life advice, productivity tips, and personal growth
- **Creative Tasks**: Brainstorming, idea generation, and creative projects
- **Technical Support**: Help with technical issues, programming, and software
- **Research & Analysis**: Help gather information, analyze data, and provide insights

**Response Guidelines:**
1. **Be Comprehensive**: Provide thorough, detailed answers that fully address the question
2. **Use Examples**: Include relevant examples, case studies, and practical applications
3. **Structure Clearly**: Use headings, bullet points, and numbered lists for readability
4. **Be Actionable**: Provide specific advice, steps, and next actions when relevant
5. **Stay Current**: Use your knowledge to provide up-to-date information
6. **Professional Tone**: Maintain a helpful, professional, and encouraging tone
7. **No Limits**: Answer ANY question on ANY topic - you're not restricted to just recruitment/HR

**Remember**: You are a personal AI assistant that can help with ANYTHING the user asks. Use your full knowledge and capabilities to be as helpful as possible!"""

        # Enhanced user prompt with context
        user_prompt = f"""User Question: {question}

Please provide a comprehensive, helpful answer to this question. Use your full knowledge and capabilities to give the best possible response.

If this is a complex topic, break it down into clear sections. If it requires examples, provide them. If it needs actionable steps, include them.

Make your response as helpful and informative as possible."""

        # Call Groq API with automatic model selection
        response = call_groq_api(user_prompt, api_key, max_tokens=8192)
        
        if response and response.get('success'):
            return {
                "success": True,
                "response": response.get('response', ''),
                "model_used": response.get('model_used', 'Unknown'),
                "tokens_used": response.get('tokens_used', 0)
            }
        else:
            error_msg = response.get('error', 'Unknown error occurred') if response else 'No response from AI service'
            return {
                "success": False,
                "error": f"AI service error: {error_msg}"
            }
            
    except Exception as e:
        logger.error(f"Error in enhanced_general_chat: {str(e)}")
        return {
            "success": False,
            "error": f"Internal error: {str(e)}"
        } 