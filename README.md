# 🎯 HabitSpark - Habit Tracking Application

A full-stack MERN (MongoDB, Express, React, Node.js) habit tracking application that helps users build and maintain positive habits with gamification, analytics, and journaling features.

## ✨ Features

### 🎯 Core Features
- **Habit Management**: Create, edit, and track daily, weekly, and monthly habits
- **Smart Reminders**: Set custom reminder times for each habit
- **Streak Tracking**: Monitor your consistency with streak counters
- **Categories**: Organize habits by Health, Productivity, Study, Personal, and Fitness

### 📊 Analytics & Insights
- **Daily Completion Rate**: Visual pie chart showing today's progress
- **Weekly Progress**: Bar chart tracking the last 7 days
- **Monthly Trends**: Line chart showing completion rates over 4 weeks
- **Habit Performance**: Detailed analytics for each habit
- **Insights & Recommendations**: AI-powered suggestions based on your patterns

### 📅 Calendar View
- **Visual Calendar**: See your habit completions at a glance
- **Heat Map**: Color-coded days showing completion rates
- **Perfect Days**: Highlighted days when all habits were completed
- **Monthly Statistics**: Track your best streaks and perfect days

### 🎯 Goals & Objectives
- **SMART Goals**: Set specific, measurable goals with deadlines
- **Progress Tracking**: Update and monitor goal progress
- **Milestones**: Break down goals into achievable milestones
- **Related Habits**: Link habits to your goals for better tracking

### 🏆 Rewards System
- **Points**: Earn points for completing habits and maintaining streaks
- **Rewards Catalog**: Create custom rewards to redeem with points
- **Gamification**: Stay motivated with achievement-based rewards

### 📝 Journal & Reflections
- **Daily Journaling**: Document your journey and thoughts
- **Mood Tracking**: Track your emotional state over time
- **Gratitude Lists**: Practice gratitude daily
- **Achievements & Challenges**: Reflect on wins and obstacles
- **Habit Reflections**: Rate and reflect on your habits

### 🎓 Video Tutorials
- **Educational Content**: Curated YouTube videos on habit formation
- **Health & Wellness**: Learn about healthy habits
- **Productivity Tips**: Improve your productivity habits
- **Mindfulness**: Meditation and mindfulness guides

### 🔔 Notifications
- **Browser Notifications**: Get reminded when it's time to complete habits
- **Streak Alerts**: Notifications when streaks are at risk
- **Achievement Notifications**: Celebrate milestones and achievements

### 👤 User Profile
- **Profile Management**: Update personal information and avatar
- **Settings**: Customize notifications, privacy, and preferences
- **Data Export**: Download all your data in JSON format
- **Account Security**: Change password and manage account

## 🚀 Tech Stack

### Frontend
- **React 18**: Modern React with Hooks
- **React Router**: Client-side routing
- **Axios**: HTTP client for API calls
- **CSS3**: Custom styling with responsive design
- **Font Awesome**: Icon library

### Backend
- **Node.js**: JavaScript runtime
- **Express.js**: Web application framework
- **MongoDB**: NoSQL database
- **Mongoose**: MongoDB object modeling
- **JWT**: JSON Web Tokens for authentication
- **bcrypt**: Password hashing

## 📦 Installation

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or Atlas)
- npm or yarn

### Clone Repository
```bash
git clone https://github.com/YOUR_USERNAME/habit-tracker-app.git
cd habit-tracker-app
```

### Backend Setup
```bash
cd backend
npm install

# Create .env file
cp .env.example .env

# Edit .env with your configuration
# MONGODB_URI=your_mongodb_connection_string
# JWT_SECRET=your_jwt_secret
# PORT=5000

# Start backend server
npm start
```

### Frontend Setup
```bash
cd frontend
npm install

# Create .env file
cp .env.example .env

# Edit .env with your configuration
# VITE_API_URL=http://localhost:5000

# Start frontend development server
npm run dev
```

## 🔧 Configuration

### Environment Variables

#### Backend (.env)
```env
MONGODB_URI=mongodb://localhost:27017/habittracker
JWT_SECRET=your_super_secret_jwt_key_here
PORT=5000
NODE_ENV=development
```

#### Frontend (.env)
```env
VITE_API_URL=http://localhost:5000
```

## 📱 Usage

1. **Register**: Create a new account
2. **Login**: Sign in with your credentials
3. **Add Habits**: Create your first habit with category and reminder
4. **Track Progress**: Mark habits as complete each day
5. **View Analytics**: Check your progress in the Analytics section
6. **Set Goals**: Create goals and link them to habits
7. **Journal**: Reflect on your day and track your mood
8. **Earn Rewards**: Complete habits to earn points and redeem rewards

## 🎨 Screenshots

### Dashboard
![Dashboard](screenshots/dashboard.png)

### Analytics
![Analytics](screenshots/analytics.png)

### Calendar
![Calendar](screenshots/calendar.png)

### Goals
![Goals](screenshots/goals.png)

## 🚀 Deployment

### Backend Deployment (Render/Railway)
1. Create account on Render or Railway
2. Connect your GitHub repository
3. Set environment variables
4. Deploy

### Frontend Deployment (Vercel/Netlify)
1. Create account on Vercel or Netlify
2. Connect your GitHub repository
3. Set build command: `npm run build`
4. Set publish directory: `dist`
5. Add environment variables
6. Deploy

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 👨‍💻 Author

Your Name
- GitHub: [@yourusername](https://github.com/yourusername)
- Email: your.email@example.com

## 🙏 Acknowledgments

- Inspired by Atomic Habits by James Clear
- Icons by Font Awesome
- Video content from various YouTube creators

## 📞 Support

For support, email your.email@example.com or open an issue in the GitHub repository.

## 🔄 Updates

### Latest Updates (v1.0.0)
- ✅ Improved analytics charts with better responsive design
- ✅ Enhanced calendar view with monthly statistics
- ✅ Removed redundant metrics from calendar section
- ✅ Better mobile experience for all chart types
- ✅ Fixed chart containers to fit properly on all screen sizes

---

Made with ❤️ by [Your Name]
