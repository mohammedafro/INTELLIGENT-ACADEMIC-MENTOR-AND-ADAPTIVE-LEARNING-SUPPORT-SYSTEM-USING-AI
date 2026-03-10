# 🎯 AI-Enhanced Intelligent Career Guidance System - Frontend Guide

## Frontend Setup & Installation

### Prerequisites
- Node.js (v14 or higher)
- npm (v6 or higher)
- React Router DOM installed

### Installation Steps

1. **Navigate to the frontend directory:**
```powershell
cd frontend
```

2. **Install dependencies (if not already done):**
```powershell
npm install
```

This will install:
- React 18.2.0
- React DOM 18.2.0
- React Router DOM 6.20.0
- React Scripts 5.0.1

### Running the Frontend Development Server

1. **Start the frontend development server:**
```powershell
npm start
```

2. **The application will open automatically at:**
```
http://localhost:3000
```

3. **Demo Credentials:**
   - Email: `demo@example.com`
   - Password: `demo123`

### Key Frontend Features

#### 🔐 Authentication & Navigation
- **Login Page**: Modern, responsive login/signup interface with form validation
- **Navigation Bar**: Sticky navbar with user profile dropdown, responsive hamburger menu on mobile
- **Protected Routes**: Dashboard and Assessment pages require authentication

#### 🎓 Career Advisor
- Input your skills, interests, and CGPA
- Get AI-powered career recommendations with match scores
- View learning resources for each recommended career path
- Real-time predictions from backend ML model

#### 📊 Career Pathways
- Browse multiple career paths with key skills required
- Access curated learning resources and external links
- Explore various career options aligned with your profile

#### 🧪 Skill Assessment
- 5-question technical skill assessment quiz
- Real-time scoring and skill level determination
- Get classified as: Novice, Beginner, Intermediate, Advanced, or Expert
- Personalized career guidance based on assessment results

### Project Structure

```
frontend/
├── public/
│   └── index.html           # Enhanced HTML with meta tags & styling
├── src/
│   ├── components/
│   │   ├── App.jsx          # Main app with routing
│   │   ├── Navbar.jsx       # Navigation bar with user profile
│   │   ├── Login.jsx        # Login/Sign-up page
│   │   ├── Dashboard.jsx    # Main dashboard
│   │   ├── CareerAdvisor.jsx # Career prediction form
│   │   ├── CareerPathwayCard.jsx # Career pathway cards
│   │   └── SkillAssessment.jsx  # Skill assessment quiz
│   ├── styles/
│   │   ├── App.css          # Global styles & utilities
│   │   ├── Navbar.css       # Navigation styles
│   │   ├── Login.css        # Login page styles
│   │   ├── Dashboard.css    # Dashboard styles
│   │   ├── CareerAdvisor.css # Advisor form styles
│   │   ├── CareerPathwayCard.css # Card styles
│   │   └── SkillAssessment.css # Assessment styles
│   ├── index.jsx            # React entry point
│   └── App.jsx              # Main App component
├── package.json             # Dependencies and scripts
└── README.md               # This file
```

### Styling & Design

#### Color Scheme
- **Primary Gradient**: `#667eea` to `#764ba2` (Purple/Blue)
- **Background**: Linear gradient backgrounds throughout
- **Accents**: White, with subtle shadows and borders

#### Key Design Features
- **Responsive Design**: Mobile-first approach with breakpoints at 768px and 480px
- **Smooth Animations**: Fade-in, slide-in, and scale animations for smooth UX
- **Modern UI**: Glass-morphism effects, rounded corners, shadow depths
- **Interactive Elements**: Hover effects, transitions, and visual feedback
- **Typography**: Poppins font family for modern, clean look

### API Integration

The frontend connects to the backend Flask server at `http://localhost:5000`

#### Available Endpoints:
- **POST /api/predict_profile**: Get career predictions
  ```json
  {
    "profile": {
      "skills": "Python, JavaScript",
      "interests": "Web Development",
      "cgpa": 3.5
    }
  }
  ```

- **POST /api/recommendations**: Get learning resources
  ```json
  {
    "career": "software_engineering"
  }
  ```

### Building for Production

1. **Create an optimized production build:**
```powershell
npm run build
```

2. **The build folder will contain:**
   - Optimized JavaScript bundles
   - Minified CSS
   - Static assets
   - Source maps for debugging

3. **Deploy the build folder to your hosting service:**
   - Vercel
   - Netlify
   - AWS S3 + CloudFront
   - Any static file hosting

### Troubleshooting

#### Port Already in Use
If port 3000 is already in use, you can specify a different port:
```powershell
$env:PORT=3001; npm start
```

#### Dependencies Not Installing
```powershell
rm node_modules -r
rm package-lock.json
npm install
```

#### Build Fails
Clear cache and rebuild:
```powershell
npm cache clean --force
npm install
npm run build
```

#### Frontend Can't Connect to Backend
1. Ensure Flask backend is running on `http://localhost:5000`
2. Check the proxy setting in `package.json`
3. Verify CORS is enabled in Flask backend

### Performance Optimization

The frontend includes:
- Code splitting with React Router
- Lazy loading of components
- CSS minification and optimization
- Image optimization
- Bundle size monitoring with source maps

### Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)
- Mobile browsers (iOS Safari, Chrome Mobile)

### Environment Variables (if needed)

Create a `.env` file in the frontend directory:
```
REACT_APP_API_URL=http://localhost:5000
REACT_APP_ENV=development
```

### Additional Commands

- **Run tests:**
  ```powershell
  npm test
  ```

- **Eject (not recommended):**
  ```powershell
  npm run eject
  ```

### Next Steps

1. Start the backend Flask server (in another terminal)
2. Run `npm start` to start the frontend dev server
3. Navigate to `http://localhost:3000`
4. Login with demo credentials or create a new account
5. Explore career pathways and take the skill assessment

### Support & Troubleshooting

For issues with:
- **React Components**: Check console for error messages
- **API Calls**: Verify backend is running and check Network tab in DevTools
- **Styling Issues**: Clear browser cache and restart dev server
- **Package Issues**: Delete node_modules and package-lock.json, then reinstall

---

**Happy Career Guiding! 🚀**
