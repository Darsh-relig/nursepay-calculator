# Nurse Pay Calculator

A modern, professional web application for calculating nurse pay rates using real-time per diem data from the GSA API. Built with Flask backend and a sleek, responsive HTML/CSS frontend.

## 🚀 Features

- **Real-time GSA API Integration**: Fetches current per diem rates for any ZIP code
- **Modern UI Design**: Clean, professional interface with responsive design
- **Comprehensive Pay Calculation**: Includes hourly rates, per diem, taxes, and take-home pay
- **Mobile Responsive**: Works seamlessly on all devices
- **Professional Aesthetics**: Modern card-based layout with smooth animations

## 🛠️ Tech Stack

- **Backend**: Flask (Python)
- **Frontend**: HTML5, CSS3, JavaScript (Vanilla)
- **Deployment**: Render (Cloud Platform)
- **API**: GSA Per Diem API
- **Server**: Gunicorn (WSGI)

## 📁 Project Structure

```
Nurse_Pay_Calculator/
├── my_streamlit_app/
│   ├── flask_app.py          # Main Flask application
│   └── templates/
│       └── index.html        # Main UI template
├── requirements.txt           # Python dependencies
├── render.yaml               # Render deployment configuration
├── Procfile                  # Alternative deployment configuration
├── start_app.py              # Local development helper
└── README.md                 # Project documentation
```

## 🚀 Quick Start

### Local Development

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd Nurse_Pay_Calculator
   ```

2. **Install dependencies**
   ```bash
   pip install -r requirements.txt
   ```

3. **Set up environment variables**
   ```bash
   # Create a .env file or set environment variables
   export GSA_API_KEY="your_gsa_api_key_here"
   ```

4. **Run the application**
   ```bash
   python start_app.py
   # Or directly: cd my_streamlit_app && python flask_app.py
   ```

5. **Open your browser**
   Navigate to `http://localhost:5000`

### Render Deployment

1. **Fork/Clone this repository** to your GitHub account
2. **Connect to Render**:
   - Go to [render.com](https://render.com)
   - Create a new Web Service
   - Connect your GitHub repository
   - Set the build command: `pip install -r requirements.txt`
   - Set the start command: `cd my_streamlit_app && gunicorn flask_app:app --bind 0.0.0.0:$PORT --workers 2 --timeout 120`

3. **Set Environment Variables**:
   - `GSA_API_KEY`: Your GSA API key
   - `PYTHON_VERSION`: 3.9.16 (or your preferred version)

4. **Deploy**: Click "Create Web Service" and wait for deployment

## 🔑 GSA API Key

To use this application, you'll need a GSA Per Diem API key:

1. Visit [GSA API Portal](https://api.gsa.gov/)
2. Sign up for an account
3. Request access to the Per Diem API
4. Add your API key to the environment variables

## 📱 Features

### Calculator Interface
- **ZIP Code Input**: Enter any US ZIP code for location-specific rates
- **Fiscal Year Selection**: Choose from available fiscal years
- **Hourly Rate**: Set your base hourly rate
- **Weekly Hours**: Specify your weekly work hours
- **Tax Percentage**: Adjust estimated tax deductions

### Results Display
- **Gross Weekly Pay**: Base pay before deductions
- **Per Diem Rate**: Weekly per diem allowance
- **Tax Deductions**: Estimated tax withholdings
- **Take-Home Pay**: Final weekly earnings
- **Effective Hourly Rate**: Actual hourly rate after per diem
- **Minimum Wage Comparison**: Weekly minimum wage reference

### Modern UI Elements
- **Responsive Design**: Works on all screen sizes
- **Smooth Animations**: Professional hover effects and transitions
- **Card-based Layout**: Clean, organized information display
- **Professional Typography**: Large, readable fonts with proper spacing

## 🎨 UI Design

The application features a modern, professional design inspired by financial analytics dashboards:

- **Color Scheme**: Purple accents (#8b5cf6) with clean whites and grays
- **Typography**: Large, readable fonts using Inter font family
- **Layout**: Card-based design with subtle shadows and rounded corners
- **Animations**: Smooth hover effects and transitions
- **Responsiveness**: Mobile-first design approach

## 🔧 Configuration

### Environment Variables
- `GSA_API_KEY`: Your GSA API key (required)
- `PORT`: Server port (Render sets this automatically)

### Flask Configuration
- Debug mode disabled for production
- Host binding to `0.0.0.0` for container deployment
- Port configuration from environment variables

## 📊 API Endpoints

- `GET /`: Main application interface
- `POST /api/fetch-rates`: Fetch per diem rates for ZIP code and fiscal year
- `POST /api/calculate`: Calculate pay based on input parameters

## 🚀 Performance Features

- **Gunicorn WSGI Server**: Production-grade Python server
- **Multiple Workers**: Configurable worker processes
- **Timeout Handling**: Proper request timeout management
- **Health Checks**: Built-in health monitoring for Render

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

## 🆘 Support

For issues or questions:
1. Check the [DEPLOYMENT.md](DEPLOYMENT.md) file for detailed deployment instructions
2. Review the Flask application logs in Render
3. Ensure your GSA API key is properly configured
4. Verify all environment variables are set correctly

## 🔄 Updates

The application automatically fetches the latest per diem rates from the GSA API, ensuring you always have current information for accurate calculations.
