# 🚀 Render Deployment Guide

This guide will walk you through deploying your Nurse Pay Calculator on Render.

## 📋 Prerequisites

1. **GitHub Repository**: Your code must be in a GitHub repository
2. **GSA API Key**: Get your API key from [GSA Per Diem API](https://www.gsa.gov/travel/plan-book/per-diem-rates/api)
3. **Render Account**: Sign up at [render.com](https://render.com)

## 🎯 Step-by-Step Deployment

### Step 1: Prepare Your Repository

Ensure your repository has these files:
```
Nurse_Pay_Calculator/
├── render.yaml              # Render configuration
├── requiremnts.txt          # Python dependencies
├── my_streamlit_app/
│   ├── flask_app.py         # Flask backend
│   └── templates/
│       └── index.html       # Custom UI
└── README.md
```

### Step 2: Connect to Render

1. **Go to Render Dashboard**: [dashboard.render.com](https://dashboard.render.com)
2. **Create New Service**: Click "New +" button
3. **Select Web Service**: Choose "Web Service" from the options

### Step 3: Connect GitHub Repository

1. **Connect Repository**: Click "Connect a repository"
2. **Select Repository**: Choose your `Nurse_Pay_Calculator` repository
3. **Authorize Render**: Grant Render access to your GitHub account

### Step 4: Configure Service

Fill in the configuration:

- **Name**: `nurse-pay-calculator` (or your preferred name)
- **Environment**: `Python 3`
- **Region**: Choose closest to your users
- **Branch**: `main` (or your default branch)
- **Build Command**: `pip install -r requiremnts.txt`
- **Start Command**: `cd my_streamlit_app && gunicorn flask_app:app --bind 0.0.0.0:$PORT`

### Step 5: Set Environment Variables

Click "Environment" tab and add:

| Key | Value | Description |
|-----|-------|-------------|
| `GSA_API_KEY` | `your_api_key_here` | Your GSA API key |
| `PYTHON_VERSION` | `3.9.16` | Python version (optional) |

### Step 6: Deploy

1. **Review Settings**: Double-check all configuration
2. **Create Service**: Click "Create Web Service"
3. **Wait for Build**: Render will automatically build and deploy your app
4. **Monitor Logs**: Watch the build logs for any errors

## 🔧 Configuration Details

### render.yaml
The `render.yaml` file automatically configures:
- Python 3.9.16 environment
- Gunicorn WSGI server
- Proper port binding
- Environment variable setup

### Automatic Deployments
- **Auto-deploy**: Enabled by default
- **Branch**: Deploys on every push to main branch
- **Manual Deploy**: Available in dashboard

## 🌐 Access Your App

After successful deployment:
- **URL**: `https://your-app-name.onrender.com`
- **Custom Domain**: Can be configured in settings
- **SSL**: Automatically provided by Render

## 📊 Monitoring & Maintenance

### View Logs
- **Build Logs**: See deployment process
- **Runtime Logs**: Monitor app performance
- **Error Logs**: Debug any issues

### Performance
- **Auto-scaling**: Handles traffic spikes
- **Uptime**: Monitor service availability
- **Metrics**: View response times and usage

## 🐛 Troubleshooting

### Build Failures
1. **Check Requirements**: Ensure `requiremnts.txt` is correct
2. **Python Version**: Verify Python 3.9+ compatibility
3. **Dependencies**: Check for missing packages

### Runtime Errors
1. **Environment Variables**: Verify `GSA_API_KEY` is set
2. **Port Binding**: Ensure app binds to `$PORT`
3. **API Calls**: Check GSA API key validity

### Common Issues
- **Import Errors**: Check file paths in `flask_app.py`
- **Template Errors**: Verify `templates/` directory structure
- **Static Files**: Ensure all assets are included

## 🔄 Updates & Maintenance

### Automatic Updates
- Push changes to GitHub
- Render automatically redeploys
- Zero downtime updates

### Manual Updates
- Use "Manual Deploy" in dashboard
- Rollback to previous versions
- A/B testing capabilities

## 💰 Cost & Limits

### Free Tier
- **Builds**: 500 minutes/month
- **Runtime**: 750 hours/month
- **Bandwidth**: 100 GB/month

### Paid Plans
- **Professional**: $7/month
- **Business**: $25/month
- **Enterprise**: Custom pricing

## 🎉 Success!

Your Nurse Pay Calculator is now live on Render with:
- ✅ Professional custom UI
- ✅ Flask backend API
- ✅ GSA integration
- ✅ Automatic deployments
- ✅ SSL security
- ✅ Global CDN

## 📞 Support

- **Render Docs**: [docs.render.com](https://docs.render.com)
- **Community**: [community.render.com](https://community.render.com)
- **GitHub Issues**: Open issues in your repository

---

**Happy Deploying! 🚀**
