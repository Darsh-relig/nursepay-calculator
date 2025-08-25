import os
import json
from datetime import date
import psycopg2
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# PostgreSQL connection setup
DATABASE_URL = os.getenv("DATABASE_URL")

def get_pg_connection():
    return psycopg2.connect(DATABASE_URL)

def add_screenshot_to_database(screenshot_data):
    """
    Add screenshot information to the database
    This function replaces the Streamlit main() function
    """
    try:
        conn = get_pg_connection()
        cursor = conn.cursor()
        
        # Extract data from the screenshot_data dictionary
        candidate_name = screenshot_data.get('candidate_name', '')
        company_name = screenshot_data.get('company_name', '')
        job_title = screenshot_data.get('job_title', '')
        application_date = screenshot_data.get('application_date', '')
        screenshot_path = screenshot_data.get('screenshot_path', '')
        notes = screenshot_data.get('notes', '')
        
        # Insert into database
        insert_query = """
        INSERT INTO screenshots (
            candidate_name, company_name, job_title, application_date, 
            screenshot_path, notes, created_at
        ) VALUES (%s, %s, %s, %s, %s, %s, %s)
        RETURNING id
        """
        
        cursor.execute(insert_query, (
            candidate_name, company_name, job_title, application_date,
            screenshot_path, notes, date.today()
        ))
        
        screenshot_id = cursor.fetchone()[0]
        conn.commit()
        
        return {
            "screenshot_id": screenshot_id,
            "candidate_name": candidate_name,
            "company_name": company_name,
            "job_title": job_title,
            "application_date": application_date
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

def get_screenshots_by_candidate(candidate_name):
    """Get all screenshots for a specific candidate"""
    try:
        conn = get_pg_connection()
        cursor = conn.cursor()
        
        select_query = "SELECT * FROM screenshots WHERE candidate_name = %s ORDER BY application_date DESC"
        cursor.execute(select_query, (candidate_name,))
        
        screenshots = cursor.fetchall()
        columns = [desc[0] for desc in cursor.description]
        
        return [dict(zip(columns, screenshot)) for screenshot in screenshots]
        
    except Exception as e:
        raise e
    finally:
        if cursor:
            cursor.close()
        if conn:
            conn.close()

def get_all_screenshots():
    """Get all screenshots from the database"""
    try:
        conn = get_pg_connection()
        cursor = conn.cursor()
        
        select_query = "SELECT * FROM screenshots ORDER BY created_at DESC"
        cursor.execute(select_query)
        
        screenshots = cursor.fetchall()
        columns = [desc[0] for desc in cursor.description]
        
        return [dict(zip(columns, screenshot)) for screenshot in screenshots]
        
    except Exception as e:
        raise e
    finally:
        if cursor:
            cursor.close()
        if conn:
            conn.close()

def update_screenshot(screenshot_id, update_data):
    """Update screenshot information"""
    try:
        conn = get_pg_connection()
        cursor = conn.cursor()
        
        # Build update query dynamically
        update_fields = []
        update_values = []
        
        for field, value in update_data.items():
            if field in ['candidate_name', 'company_name', 'job_title', 'application_date', 'notes']:
                update_fields.append(f"{field} = %s")
                update_values.append(value)
        
        if not update_fields:
            return {"success": False, "error": "No valid fields to update"}
        
        update_values.append(screenshot_id)
        update_query = f"UPDATE screenshots SET {', '.join(update_fields)} WHERE id = %s"
        
        cursor.execute(update_query, update_values)
        conn.commit()
        
        return {"success": True, "message": "Screenshot updated successfully"}
        
    except Exception as e:
        if conn:
            conn.rollback()
        raise e
    finally:
        if cursor:
            cursor.close()
        if conn:
            conn.close()

def delete_screenshot(screenshot_id):
    """Delete a screenshot from the database"""
    try:
        conn = get_pg_connection()
        cursor = conn.cursor()
        
        delete_query = "DELETE FROM screenshots WHERE id = %s"
        cursor.execute(delete_query, (screenshot_id,))
        
        if cursor.rowcount > 0:
            conn.commit()
            return {"success": True, "message": "Screenshot deleted successfully"}
        else:
            return {"success": False, "error": "Screenshot not found"}
        
    except Exception as e:
        if conn:
            conn.rollback()
        raise e
    finally:
        if cursor:
            cursor.close()
        if conn:
            conn.close()

# Keep the original main function for backward compatibility if needed
def main():
    """
    This function is kept for backward compatibility but is not used in Flask
    The actual functionality is now in add_screenshot_to_database()
    """
    pass 