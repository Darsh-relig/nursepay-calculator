#!/usr/bin/env python3
"""
Database setup script for the Recruiting Dashboard
Run this script to create the necessary database tables
"""

import os
import psycopg2
from dotenv import load_dotenv
import logging

# Load environment variables
load_dotenv()

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

def create_database_tables():
    """Create all necessary database tables"""
    
    # Get database connection
    database_url = os.getenv('DATABASE_URL')
    if not database_url:
        logger.error("DATABASE_URL not found in environment variables")
        return False
    
    try:
        conn = psycopg2.connect(database_url)
        cursor = conn.cursor()
        
        logger.info("Connected to database successfully")
        
        # Create candidates table
        candidates_table = """
        CREATE TABLE IF NOT EXISTS candidates (
            id SERIAL PRIMARY KEY,
            name VARCHAR(255) NOT NULL,
            email VARCHAR(255) UNIQUE NOT NULL,
            phone VARCHAR(50),
            address TEXT,
            date_of_birth DATE,
            qualification VARCHAR(255),
            university VARCHAR(255),
            graduation_year INTEGER,
            experience_years INTEGER DEFAULT 0,
            current_company VARCHAR(255),
            current_role VARCHAR(255),
            skills JSONB DEFAULT '[]',
            resume_text TEXT,
            key_strings JSONB DEFAULT '[]',
            role_booleans JSONB DEFAULT '{}',
            created_at DATE DEFAULT CURRENT_DATE,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
        """
        
        # Create screenshots table
        screenshots_table = """
        CREATE TABLE IF NOT EXISTS screenshots (
            id SERIAL PRIMARY KEY,
            candidate_name VARCHAR(255) NOT NULL,
            company_name VARCHAR(255) NOT NULL,
            job_title VARCHAR(255),
            application_date DATE DEFAULT CURRENT_DATE,
            screenshot_path TEXT,
            notes TEXT,
            created_at DATE DEFAULT CURRENT_DATE,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
        """
        
        # Create email_logs table
        email_logs_table = """
        CREATE TABLE IF NOT EXISTS email_logs (
            id SERIAL PRIMARY KEY,
            recipient_email VARCHAR(255) NOT NULL,
            job_title VARCHAR(255),
            company_name VARCHAR(255),
            candidate_name VARCHAR(255),
            status VARCHAR(50) DEFAULT 'sent',
            sent_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            error_message TEXT
        );
        """
        
        # Create indexes for better performance
        indexes = [
            "CREATE INDEX IF NOT EXISTS idx_candidates_email ON candidates(email);",
            "CREATE INDEX IF NOT EXISTS idx_candidates_name ON candidates(name);",
            "CREATE INDEX IF NOT EXISTS idx_screenshots_candidate ON screenshots(candidate_name);",
            "CREATE INDEX IF NOT EXISTS idx_screenshots_company ON screenshots(company_name);",
            "CREATE INDEX IF NOT EXISTS idx_email_logs_recipient ON email_logs(recipient_email);",
            "CREATE INDEX IF NOT EXISTS idx_email_logs_status ON email_logs(status);"
        ]
        
        # Execute table creation
        logger.info("Creating candidates table...")
        cursor.execute(candidates_table)
        
        logger.info("Creating screenshots table...")
        cursor.execute(screenshots_table)
        
        logger.info("Creating email_logs table...")
        cursor.execute(email_logs_table)
        
        # Execute index creation
        logger.info("Creating database indexes...")
        for index in indexes:
            cursor.execute(index)
        
        # Commit changes
        conn.commit()
        logger.info("Database tables created successfully!")
        
        # Verify tables exist
        cursor.execute("""
            SELECT table_name 
            FROM information_schema.tables 
            WHERE table_schema = 'public' 
            AND table_name IN ('candidates', 'screenshots', 'email_logs')
            ORDER BY table_name;
        """)
        
        tables = cursor.fetchall()
        logger.info(f"Tables found: {[table[0] for table in tables]}")
        
        return True
        
    except Exception as e:
        logger.error(f"Error creating database tables: {e}")
        if conn:
            conn.rollback()
        return False
        
    finally:
        if cursor:
            cursor.close()
        if conn:
            conn.close()

def test_database_connection():
    """Test database connection and basic operations"""
    
    database_url = os.getenv('DATABASE_URL')
    if not database_url:
        logger.error("DATABASE_URL not found in environment variables")
        return False
    
    try:
        conn = psycopg2.connect(database_url)
        cursor = conn.cursor()
        
        # Test basic query
        cursor.execute("SELECT version();")
        version = cursor.fetchone()
        logger.info(f"Database version: {version[0]}")
        
        # Test table access
        cursor.execute("SELECT COUNT(*) FROM candidates;")
        candidate_count = cursor.fetchone()
        logger.info(f"Current candidates in database: {candidate_count[0]}")
        
        cursor.execute("SELECT COUNT(*) FROM screenshots;")
        screenshot_count = cursor.fetchone()
        logger.info(f"Current screenshots in database: {screenshot_count[0]}")
        
        cursor.execute("SELECT COUNT(*) FROM email_logs;")
        email_count = cursor.fetchone()
        logger.info(f"Current email logs in database: {email_count[0]}")
        
        return True
        
    except Exception as e:
        logger.error(f"Error testing database connection: {e}")
        return False
        
    finally:
        if cursor:
            cursor.close()
        if conn:
            conn.close()

def main():
    """Main function to set up database"""
    
    logger.info("Starting database setup...")
    
    # Check if DATABASE_URL is set
    if not os.getenv('DATABASE_URL'):
        logger.error("Please set DATABASE_URL in your .env file")
        logger.info("Example: DATABASE_URL=postgresql://username:password@localhost:5432/database_name")
        return
    
    # Create tables
    if create_database_tables():
        logger.info("Database setup completed successfully!")
        
        # Test connection
        logger.info("Testing database connection...")
        if test_database_connection():
            logger.info("Database is ready to use!")
        else:
            logger.error("Database connection test failed!")
    else:
        logger.error("Database setup failed!")

if __name__ == "__main__":
    main()
