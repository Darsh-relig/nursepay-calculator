#!/usr/bin/env python3
"""
Nurse Pay Calculator Startup Script
Choose how to run the application
"""

import sys
import os

def main():
    print("💰 Nurse Pay Calculator")
    print("=" * 40)
    print("Choose how to run the application:")
    print("1. Streamlit (Recommended - includes Flask backend)")
    print("2. Flask only (Direct backend)")
    print("3. Exit")
    
    while True:
        choice = input("\nEnter your choice (1-3): ").strip()
        
        if choice == "1":
            print("\n🚀 Starting with Streamlit...")
            os.chdir("my_streamlit_app")
            os.system(f"{sys.executable} -m streamlit run app.py")
            break
            
        elif choice == "2":
            print("\n🔥 Starting Flask backend directly...")
            os.chdir("my_streamlit_app")
            os.system(f"{sys.executable} flask_app.py")
            break
            
        elif choice == "3":
            print("\n👋 Goodbye!")
            sys.exit(0)
            
        else:
            print("❌ Invalid choice. Please enter 1, 2, or 3.")

if __name__ == "__main__":
    main()
