# 🤖 Relig Project - AI-Powered Recruitment Platform

A comprehensive Streamlit-based recruitment platform that leverages AI to streamline the hiring process, generate customized resumes, and manage candidate information.

## 🚀 Features

### **Core Functionalities**
- **Add Candidate Information**: Comprehensive candidate data entry with AI analysis
- **Resume Creator**: AI-powered resume generation and customization
- **Auto Apply Mode (Email)**: Automated job application emails
- **AI Recruiter Companion**: Multiple AI tools for recruitment assistance
- **Existing Candidate Management**: Customize and enhance existing candidate profiles

### **AI Recruiter Companion Tools**
1. **Interview Question Generator**: Generate role-specific interview questions
2. **Custom Query (Chat with AI)**: HR and recruitment assistance
3. **Long Application**: Job application Q&A assistance
4. **Generate Key Strings from Job Description**: Optimized candidate search terms
5. **Generate Key Strings from Resume**: Job search optimization

## 🛠️ Technology Stack

- **Frontend**: Streamlit
- **Backend**: Python
- **Database**: PostgreSQL (Supabase)
- **AI/ML**: Groq API (Llama 3.7B model)
- **PDF Processing**: PyPDF2, FPDF
- **Email**: yagmail (Gmail integration)

## 📋 Prerequisites

- Python 3.8+
- Streamlit
- PostgreSQL database access
- Groq API key
- Gmail App Password (for email functionality)

## 🚀 Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/Relig_Project.git
   cd Relig_Project
   ```

2. **Install dependencies**
   ```bash
   pip install -r requirements.txt
   ```

3. **Set up environment variables**
   - Create a `.env` file with your API keys and database credentials
   - Add your Gmail App Password to `gmail_app_passwords.txt`

4. **Run the application**
   ```bash
   streamlit run app.py
   ```

## 📁 Project Structure

```
Main/
├── app.py                          # Main Streamlit application
├── pages/                          # Application pages
│   ├── Add_Candidate_Information.py
│   ├── AI.py                       # AI Recruiter Companion
│   ├── Auto_Apply_Mode_Email.py
│   ├── Resume_Creator.py
│   ├── Add_Screenshots.py
│   └── sub_pages_1/
│       └── Existing_Candidate.py
├── customised reusme/              # Generated resumes
├── resumes/                        # Uploaded resumes
├── cover letter/                   # Generated cover letters
├── screenshot/                     # Application screenshots
├── database/                       # Database files
├── json_files/                     # JSON data files
└── .streamlit/                     # Streamlit configuration
```

## 🔧 Configuration

### **Database Setup**
- PostgreSQL database hosted on Supabase
- Connection string configured in individual modules

### **API Keys**
- **Groq API**: Multiple API keys for different teams/users
- **Gmail**: App Password required for email functionality

### **File Paths**
- Resume storage: `C:\Users\Admin\Downloads\Relig_Project\Main\resumes\`
- Custom resume output: `C:\Users\Admin\Downloads\Relig_Project\Main\customised reusme\`

## 🎯 Usage

### **For Recruiters**
1. **Add Candidate Information**: Enter comprehensive candidate details
2. **Generate Interview Questions**: Use AI to create role-specific questions
3. **Search for Candidates**: Use optimized search terms from job descriptions
4. **Email Management**: Send automated application emails

### **For Job Seekers**
1. **Resume Creation**: Generate AI-powered customized resumes
2. **Job Search Optimization**: Get optimized search terms from your resume
3. **Application Assistance**: Get help with job application questions

## 🔒 Security

- API keys are stored securely
- Database credentials are protected
- Gmail App Passwords are used for email authentication
- Sensitive files are excluded via `.gitignore`

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For support and questions:
- Create an issue on GitHub
- Contact the development team

## 🔄 Updates

- **Latest Update**: Fixed PDF generation issues and enhanced AI functionality
- **Version**: 1.0.0
- **Last Modified**: December 2024

---

**Note**: This is a production-ready recruitment platform with AI integration. Ensure all API keys and credentials are properly configured before deployment. 