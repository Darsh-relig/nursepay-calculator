import os
import pandas as pd
import json
from datetime import date
import requests 
import psycopg2
from dotenv import load_dotenv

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

def generate_key_strings_and_booleans_groq(resume_text, candidate_data):
    prompt = f"""
    You are an expert HR AI. Given the following candidate details and resume text, generate:
    1. A list of alternative job titles (key strings) that this candidate could be suitable for (e.g., if the title is 'AI Engineer', also suggest 'Data Scientist', 'ML Engineer', etc.).
    2. A dictionary of boolean flags for common tech roles (e.g., 'is_data_scientist', 'is_software_engineer', etc.), set to true if the candidate fits that role.

    Candidate details: {candidate_data}
    Resume text: {resume_text}

    Respond in JSON with two keys: 'key_strings' (list of strings) and 'role_booleans' (dict of booleans).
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
        "max_tokens": 512,
        "temperature": 0.2
    }
    response = requests.post(GROQ_API_URL, headers=headers, json=data)
    if response.status_code == 200:
        try:
            content = response.json()["choices"][0]["message"]["content"]
            start = content.find('{')
            end = content.rfind('}') + 1
            json_str = content[start:end]
            return json.loads(json_str)
        except Exception as e:
            return {"key_strings": [], "role_booleans": {}, "error": str(e)}
    else:
        return {"key_strings": [], "role_booleans": {}, "error": response.text}

def add_candidate_to_database(candidate_data):
    """
    Add candidate information to the database
    This function replaces the Streamlit main() function
    """
    try:
        conn = get_pg_connection()
        cursor = conn.cursor()
        
        # Extract data from the candidate_data dictionary
        # This will need to be adapted based on the frontend form structure
        name = candidate_data.get('name', '')
        email = candidate_data.get('email', '')
        phone = candidate_data.get('phone', '')
        address = candidate_data.get('address', '')
        date_of_birth = candidate_data.get('date_of_birth', '')
        qualification = candidate_data.get('qualification', '')
        university = candidate_data.get('university', '')
        graduation_year = candidate_data.get('graduation_year', '')
        experience_years = candidate_data.get('experience_years', 0)
        current_company = candidate_data.get('current_company', '')
        current_role = candidate_data.get('current_role', '')
        skills = candidate_data.get('skills', [])
        resume_text = candidate_data.get('resume_text', '')
        
        # Generate key strings and role booleans using AI
        ai_analysis = generate_key_strings_and_booleans_groq(resume_text, candidate_data)
        key_strings = ai_analysis.get('key_strings', [])
        role_booleans = ai_analysis.get('role_booleans', {})
        
        # Insert into database
        insert_query = """
        INSERT INTO candidates (
            name, email, phone, address, date_of_birth, qualification, 
            university, graduation_year, experience_years, current_company, 
            current_role, skills, resume_text, key_strings, role_booleans, 
            created_at
        ) VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
        RETURNING id
        """
        
        cursor.execute(insert_query, (
            name, email, phone, address, date_of_birth, qualification,
            university, graduation_year, experience_years, current_company,
            current_role, json.dumps(skills), resume_text, 
            json.dumps(key_strings), json.dumps(role_booleans), date.today()
        ))
        
        candidate_id = cursor.fetchone()[0]
        conn.commit()
        
        return {
            "candidate_id": candidate_id,
            "name": name,
            "email": email,
            "key_strings": key_strings,
            "role_booleans": role_booleans
        }
        
    except Exception as e:
        if conn:
            conn.rollback()
        raise e
    finally:
        if cursor:
            cursor.close()
        if conn:
            conn.close()

def get_candidate_by_id(candidate_id):
    """Get candidate information by ID"""
    try:
        conn = get_pg_connection()
        cursor = conn.cursor()
        
        select_query = "SELECT * FROM candidates WHERE id = %s"
        cursor.execute(select_query, (candidate_id,))
        
        candidate = cursor.fetchone()
        if candidate:
            # Convert to dictionary with column names
            columns = [desc[0] for desc in cursor.description]
            candidate_dict = dict(zip(columns, candidate))
            
            # Create a compatible data structure for the resume creator
            # Build full name
            first_name = candidate_dict.get('first_name', '')
            middle_name = candidate_dict.get('middle_name', '')
            last_name = candidate_dict.get('last_name', '')
            name_parts = [first_name, middle_name, last_name]
            full_name = ' '.join([part for part in name_parts if part])
            
            # Parse JSON fields
            education = {}
            companies = []
            employment_info = {}
            ai_analysis = {}
            
            if candidate_dict.get('education'):
                try:
                    education = json.loads(candidate_dict['education'])
                except:
                    education = {}
            
            if candidate_dict.get('companies'):
                try:
                    companies = json.loads(candidate_dict['companies'])
                except:
                    companies = []
            
            if candidate_dict.get('employment_info'):
                try:
                    employment_info = json.loads(candidate_dict['employment_info'])
                except:
                    employment_info = {}
            
            if candidate_dict.get('ai_analysis'):
                try:
                    ai_analysis = json.loads(candidate_dict['ai_analysis'])
                except:
                    ai_analysis = {}
            
            # Create compatible structure
            compatible_candidate = {
                'id': candidate_dict.get('id'),
                'name': full_name,
                'email': candidate_dict.get('email', ''),
                'phone': candidate_dict.get('phone_number', ''),
                'address': candidate_dict.get('address', ''),
                'date_of_birth': candidate_dict.get('date_of_birth'),
                'qualification': education.get('Bachelors', {}).get('Degree', ''),
                'university': education.get('Bachelors', {}).get('University', ''),
                'graduation_year': None,  # Not available in current schema
                'experience_years': len(companies) if companies else 0,
                'current_company': companies[0].get('company_name', '') if companies else '',
                'current_role': companies[0].get('role', '') if companies else '',
                'skills': ai_analysis.get('key_strings', []),
                'resume_text': '',  # Will be extracted from uploaded PDF
                'key_strings': ai_analysis.get('key_strings', []),
                'role_booleans': ai_analysis.get('role_booleans', {}),
                'created_at': candidate_dict.get('created_at'),
                'updated_at': candidate_dict.get('updated_at')
            }
            
            return compatible_candidate
        return None
        
    except Exception as e:
        raise e
    finally:
        if cursor:
            cursor.close()
        if conn:
            conn.close()

def get_all_candidates():
    """Get all candidates from the database"""
    try:
        conn = get_pg_connection()
        cursor = conn.cursor()
        
        select_query = "SELECT * FROM candidates ORDER BY created_at DESC"
        cursor.execute(select_query)
        
        candidates = cursor.fetchall()
        columns = [desc[0] for desc in cursor.description]
        
        return [dict(zip(columns, candidate)) for candidate in candidates]
        
    except Exception as e:
        raise e
    finally:
        if cursor:
            cursor.close()
        if conn:
            conn.close()

def search_candidates_by_name(search_term):
    """Search candidates by name (partial match)"""
    try:
        conn = get_pg_connection()
        cursor = conn.cursor()
        
        # Search query with partial name matching using actual column names
        search_query = """
        SELECT id, first_name, middle_name, last_name, email, phone_number, 
               education, companies, employment_info, ai_analysis, created_at
        FROM candidates 
        WHERE LOWER(first_name) LIKE LOWER(%s) 
        OR LOWER(last_name) LIKE LOWER(%s)
        OR LOWER(email) LIKE LOWER(%s)
        ORDER BY first_name ASC, last_name ASC
        LIMIT 10
        """
        
        search_pattern = f"%{search_term}%"
        cursor.execute(search_query, (search_pattern, search_pattern, search_pattern))
        
        candidates = cursor.fetchall()
        columns = [desc[0] for desc in cursor.description]
        
        # Convert to list of dictionaries
        result = []
        for candidate in candidates:
            candidate_dict = dict(zip(columns, candidate))
            
            # Create a display name from first_name and last_name
            first_name = candidate_dict.get('first_name', '')
            middle_name = candidate_dict.get('middle_name', '')
            last_name = candidate_dict.get('last_name', '')
            
            # Build full name
            name_parts = [first_name, middle_name, last_name]
            full_name = ' '.join([part for part in name_parts if part])
            candidate_dict['name'] = full_name
            
            # Handle JSON fields
            if candidate_dict.get('education'):
                try:
                    candidate_dict['education'] = json.loads(candidate_dict['education'])
                except:
                    candidate_dict['education'] = {}
            
            if candidate_dict.get('companies'):
                try:
                    candidate_dict['companies'] = json.loads(candidate_dict['companies'])
                except:
                    candidate_dict['companies'] = []
            
            if candidate_dict.get('employment_info'):
                try:
                    candidate_dict['employment_info'] = json.loads(candidate_dict['employment_info'])
                except:
                    candidate_dict['employment_info'] = {}
            
            if candidate_dict.get('ai_analysis'):
                try:
                    candidate_dict['ai_analysis'] = json.loads(candidate_dict['ai_analysis'])
                except:
                    candidate_dict['ai_analysis'] = {}
            
            result.append(candidate_dict)
        
        cursor.close()
        conn.close()
        
        return {
            "success": True,
            "data": result,
            "count": len(result)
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
    The actual functionality is now in add_candidate_to_database()
    """
    pass 

        