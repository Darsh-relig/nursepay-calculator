# NursePay Calculator - AI-Powered Recruitment Dashboard

A comprehensive recruitment management system with AI-powered features for candidate management, resume creation, and automated email campaigns.

## 🚀 Features

### **AI Companion**
- Generate LinkedIn boolean search strings from job descriptions
- AI-powered candidate matching and analysis

### **Ask Ally - Personal AI Assistant**
- General question answering using Groq API
- Multiple AI models (Llama 3.1, Mixtral, Gemma 2, Claude 3.5, Qwen 2.5)
- Automatic model selection for optimal responses

### **Resume Creator**
- **New Candidate**: Create resumes from scratch with AI assistance
- **Existing Candidate**: Upload existing resumes and customize them using AI
- **Generalized Resume**: Generate template-based resumes
- FAANG format resume generation with Groq API

### **Candidate Management**
- Add and manage candidate information
- Store candidate data in PostgreSQL database
- Search and retrieve candidate details

### **Auto Apply Mode**
- Automated email campaigns
- Template-based email generation
- Email logging and tracking

### **Screenshot Management**
- Upload and manage candidate screenshots
- AI-powered screenshot analysis

## 🛠️ Technology Stack

- **Backend**: Python Flask
- **Frontend**: HTML, CSS (Tailwind), JavaScript
- **Database**: PostgreSQL
- **AI Services**: Groq API
- **Deployment**: Render
- **PDF Processing**: PyPDF2, FPDF

## 📋 Prerequisites

- Python 3.8+
- PostgreSQL database
- Groq API key

## 🔧 Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/Darsh-relig/nursepay-calculator.git
   cd nursepay-calculator
   ```

2. **Install dependencies**
   ```bash
   cd Main
   pip install -r requirements.txt
   ```

3. **Environment Setup**
   - Copy `env_template.txt` to `.env`
   - Add your database URL and API keys:
     ```
     DATABASE_URL=your_postgresql_connection_string
     GROQ_API_KEY_SCOTT_SMITH=your_groq_api_key
     GROQ_API_URL=https://api.groq.com/openai/v1/chat/completions
     ```

4. **Database Setup**
   ```bash
   python setup_database.py
   ```

5. **Run the application**
   ```bash
   python app.py
   ```

## 🌐 Usage

- **Frontend**: Open `frontend/Recriuting_Dashboard/index.html` in your browser
- **Backend**: Flask app runs on `http://localhost:5000`

## 📁 Project Structure

```
├── Main/                          # Backend Flask application
│   ├── app.py                    # Main Flask app
│   ├── pages/                    # Backend modules
│   ├── database/                 # Database files
│   ├── requirements.txt          # Python dependencies
│   └── render.yaml              # Render deployment config
├── frontend/                     # Frontend application
│   └── Recriuting_Dashboard/    # Main dashboard
│       ├── index.html           # Dashboard homepage
│       ├── Script/              # JavaScript files
│       └── Style/               # CSS files
└── README.md                     # This file
```

## 🚀 Deployment

### **Render Deployment**
- Set Root Directory to `Main`
- Build Command: `pip install -r requirements.txt`
- Start Command: `gunicorn app:app`

## 🔑 API Endpoints

- `POST /api/generate-key-strings-job` - Generate LinkedIn boolean strings
- `POST /api/general-chat` - AI chat endpoint
- `POST /api/create-customized-resume` - Create customized resume
- `GET /api/search-candidates` - Search candidates by name
- `POST /api/add-candidate` - Add new candidate
- `POST /api/upload-screenshot` - Upload candidate screenshot

## 📝 License

This project is proprietary software.

## 👥 Contributors

- Darsh Relig

## 📞 Support

For support and questions, please contact the development team.
