import streamlit as st
import subprocess
import time
import requests
import webbrowser
import os
import signal
import sys

def main():
    st.set_page_config(
        page_title="Nurse Pay Calculator",
        page_icon="💰",
        layout="wide"
    )
    
    st.title("💰 Nurse Pay Calculator")
    st.markdown("### Custom UI with Flask Backend")
    
    # Check if Flask app is running
    flask_running = False
    try:
        response = requests.get("http://localhost:5000/", timeout=2)
        flask_running = response.status_code == 200
    except:
        flask_running = False
    
    if not flask_running:
        st.info("🚀 Starting Flask backend...")
        
        # Start Flask app in background
        try:
            # Use subprocess to start Flask app
            flask_process = subprocess.Popen([
                sys.executable, "flask_app.py"
            ], cwd=os.getcwd())
            
            # Wait for Flask to start
            st.info("⏳ Waiting for Flask backend to start...")
            time.sleep(3)
            
            # Check if Flask is now running
            try:
                response = requests.get("http://localhost:5000/", timeout=5)
                if response.status_code == 200:
                    st.success("✅ Flask backend started successfully!")
                    flask_running = True
                else:
                    st.error("❌ Flask backend failed to start properly")
            except:
                st.error("❌ Flask backend failed to start")
                
        except Exception as e:
            st.error(f"❌ Error starting Flask backend: {str(e)}")
    
    if flask_running:
        st.success("🎉 Flask backend is running!")
        
        # Display the app in an iframe
        st.markdown("""
        ### Your Custom UI is Running Below
        The Flask backend is serving your custom HTML/CSS interface.
        """)
        
        # Create iframe to display Flask app
        st.components.v1.iframe(
            "http://localhost:5000/",
            height=800,
            scrolling=True
        )
        
        # Add a button to open in new tab
        if st.button("🌐 Open in New Tab"):
            webbrowser.open("http://localhost:5000/")
            
        st.markdown("---")
        st.markdown("""
        ### Development Notes:
        - **Flask Backend**: Running on http://localhost:5000
        - **Custom UI**: Modern HTML/CSS interface with responsive design
        - **API Endpoints**: 
          - `/api/fetch-rates` - Fetch GSA per diem rates
          - `/api/calculate` - Calculate nurse pay
        - **Features**: 
          - Real-time API calls to GSA
          - Dynamic month selection
          - Responsive grid layout
          - Modern gradient design
        """)
    
    else:
        st.error("""
        ### Flask Backend Not Running
        
        The custom UI requires the Flask backend to be running. 
        Please check the console for any error messages.
        
        **Troubleshooting:**
        1. Ensure all dependencies are installed
        2. Check if port 5000 is available
        3. Verify the Flask app file exists
        """)

if __name__ == "__main__":
    main()
