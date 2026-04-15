# 🎓 Cache Learning - Course Selling Platform

A comprehensive, production-ready Learning Management System (LMS) with integrated e-commerce capabilities. This platform specializes in technology education with courses in Cloud Computing, Cyber Security, Networking, and Data Analytics & AI.

## 🚀 Live Demo

Original design available at: [Figma Design](https://www.figma.com/design/6wCfC9FKVPeRrKIlRXDr01/Course-Selling-Platform)

## 🏗️ Architecture Overview

### Frontend Stack
- **Framework**: React 18.3.1 with TypeScript
- **Build Tool**: Vite 6.3.5 with SWC for lightning-fast compilation
- **Styling**: Tailwind CSS 4.1.17 with Radix UI components
- **Routing**: React Router DOM for SPA navigation
- **State Management**: React Context API (AuthContext, CartContext)
- **UI Components**: Radix UI primitives with custom styling
- **Icons**: Lucide React for consistent iconography
- **Charts**: Recharts for data visualization
- **3D Effects**: Three.js and React Three Fiber for advanced UI

### Backend Stack
- **Runtime**: Node.js with Express.js
- **Database**: MySQL 2 with connection pooling
- **Authentication**: JWT tokens with bcryptjs (10 salt rounds)
- **File Upload**: Multer for handling media uploads
- **Real-time**: Socket.io for live features
- **Email**: Nodemailer with SMTP configuration
- **Payment**: Razorpay integration for Indian market
- **Scheduling**: node-cron for automated tasks

## 🎯 Key Features

### 🎓 Learning Management
- **Course Creation**: Instructors can create comprehensive courses with lessons
- **Video Player**: Custom video player with progress tracking
- **Progress Tracking**: Real-time lesson and course completion tracking
- **Q&A System**: Interactive question-answer system between students and instructors
- **Search & Filter**: Advanced course discovery with multiple filters

### 🛒 E-commerce Integration
- **Shopping Cart**: Persistent cart with localStorage
- **Secure Checkout**: Razorpay integration with multiple payment methods
- **Order Management**: Complete order history and tracking
- **Enrollment**: Automatic course enrollment after successful payment
- **Refund Processing**: Automated refund handling system

### 🎮 Gamification System
- **XP Points**: Earn points through learning activities
- **Level Progression**: Beginner → Intermediate → Pro → Master
- **Achievement Badges**: First Lesson, 7-Day Streak, Course Finisher
- **Daily Streaks**: Consecutive learning day tracking
- **Leaderboards**: Global ranking and competition

### 👥 Multi-Role System
- **Students**: Browse, purchase, and learn from courses
- **Instructors**: Create courses, answer questions, manage content
- **Admins**: Full system control with user and content management

### 📊 Analytics & Reporting
- **Course Analytics**: View counts, enrollment statistics
- **Student Progress**: Detailed learning progress tracking
- **Payment Reports**: Revenue and transaction monitoring
- **User Engagement**: Comprehensive engagement metrics

## 🗄️ Database Schema

### Core Tables
- **users**: User accounts with role-based access
- **courses**: Course content with metadata and pricing
- **lessons**: Individual lessons within courses
- **enrollments**: Student course enrollments
- **payments**: Payment transactions and order history
- **progress**: Student learning progress tracking

### Advanced Features
- **gamification**: XP system, levels, badges, and streaks
- **lesson_questions**: Q&A system for student-instructor interaction
- **blogs**: Content management with engagement tracking
- **student_stories**: Success stories and testimonials
- **notifications**: User notification system
- **course_views**: Analytics for course engagement

## 🔐 Security Features

- **JWT Authentication**: Secure token-based authentication
- **Role-Based Access Control**: Granular permission system
- **Password Hashing**: bcryptjs with 10 salt rounds
- **Input Validation**: Server-side validation for all inputs
- **SQL Injection Prevention**: Parameterized queries throughout
- **File Upload Security**: File type validation and secure storage
- **CORS Configuration**: Proper cross-origin resource sharing

## 💳 Payment Integration

### Razorpay Features
- **Multiple Payment Methods**: Cards, UPI, Net Banking, Wallets
- **Test Cards**: Built-in test card support for development
- **Webhook Support**: Real-time payment status updates
- **Refund Processing**: Automated refund handling
- **Currency**: INR (Indian Rupees) support

## 🚀 Quick Start

### Prerequisites
- Node.js (v16 or higher)
- MySQL Server
- Razorpay Account (for payments)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd Course Selling Platform
   ```

2. **Install dependencies**
   ```bash
   cd frontend
   npm install
   cd ../backend
   npm install
   cd ..
   ```

3. **Database Setup**
   - Create a MySQL database (example: `course_platform`)
   - Configure database connection in backend environment variables
   - The backend can initialize tables via `POST /api/init-db` (see `initDb()` in `backend/db.js`)

4. **Environment Configuration**
   Create a `.env` file in the `backend` directory:
   ```env
   DB_HOST=localhost
   DB_PORT=3306
   DB_USER=your_username
   DB_PASSWORD=your_password
   DB_NAME=course_platform
   JWT_SECRET=your_jwt_secret
   PORT=5001
   RAZORPAY_KEY_ID=your_razorpay_key_id
   RAZORPAY_KEY_SECRET=your_razorpay_key_secret
   ADMIN_EMAIL=admin@example.com
   ADMIN_PASSWORD=admin_password
   ```

5. **Start Development Servers**
   ```bash
   # Backend
   cd backend
   npm start

   # Frontend (in another terminal)
   cd frontend
   npm run dev
   ```

6. **Access the Application**
   - Frontend: http://localhost:5173
   - Backend: http://localhost:5001

## 📁 Project Structure

```
Course Selling Platform/
├── frontend/                          # React + Vite frontend (TypeScript)
│   ├── public/                        # Static assets
│   ├── src/
│   │   ├── components/                # UI + feature components
│   │   │   ├── ui/                    # Radix-based UI primitives
│   │   │   └── gamification/          # Gamification widgets
│   │   ├── config/                    # Frontend configuration (e.g. Razorpay)
│   │   ├── contexts/                  # Auth + cart contexts
│   │   ├── pages/                     # Route pages
│   │   ├── styles/                    # Global styles
│   │   ├── types/                     # Shared TypeScript types
│   │   └── utils/                     # API client + helpers
│   ├── eslint.config.js
│   ├── tsconfig.json
│   └── vite dev server (npm run dev)
├── backend/                           # Express backend (MySQL + Socket.io)
│   ├── server/
│   │   └── uploads/                   # Uploaded media storage
│   ├── index.js                       # App entrypoint
│   ├── db.js                          # MySQL pool + schema init
│   ├── *.js                           # Route modules (auth, courses, payments, etc.)
│   ├── seed.js                        # Seed helper (optional)
│   ├── .env.example                   # Environment template
│   └── package.json
├── docs/                              # Project documentation (setup, payments, etc.)
├── check_db.js                        # DB connectivity helper
└── README.md
```

## 🎨 UI/UX Features

- **Responsive Design**: Mobile-first approach with Tailwind CSS
- **Modern Components**: Radix UI primitives with custom styling
- **Loading States**: Skeleton loaders and progress indicators
- **Error Handling**: User-friendly error messages and recovery
- **Accessibility**: ARIA labels and keyboard navigation support
- **Dark Mode Ready**: Easily extensible for dark theme

## 📱 Mobile Experience

- **Responsive Layout**: Optimized for all screen sizes
- **Touch-Friendly**: Large touch targets and swipe gestures
- **Progressive Web App**: Ready for PWA implementation
- **Offline Support**: Service worker ready for offline functionality

## 🔧 Development Features

- **Hot Reload**: Vite development server with instant updates
- **TypeScript**: Full type safety throughout the application
- **ESLint**: Code linting for consistent code quality
- **Environment Variables**: Secure configuration management
- **Database Migrations**: Automated schema management

## 🎯 Specialization Areas

The platform focuses on high-demand technology sectors:
- **Cloud Computing**: AWS, Azure, Google Cloud Platform
- **Cyber Security**: Network security, ethical hacking, compliance
- **Networking**: CCNA, network administration, infrastructure
- **Data Analytics & AI**: Machine learning, data science, business intelligence

## 📈 Performance Optimizations

- **Code Splitting**: Vite-based bundling optimization
- **Image Optimization**: Lazy loading and responsive images
- **Database Indexing**: Optimized queries with proper indexes
- **Connection Pooling**: Efficient database connection management
- **Caching Strategies**: Browser caching for static assets

## 🔮 Future Enhancements

- **Mobile Apps**: Native iOS and Android applications
- **Live Classes**: Real-time streaming capabilities
- **AI Tutoring**: Intelligent learning assistance
- **Certification**: Automated certificate generation
- **Multi-language**: Internationalization support
- **Advanced Analytics**: Machine learning-based insights

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

For support, email support@cachelearning.com or join our Slack channel.

## 🙏 Acknowledgments

- Design inspiration from modern LMS platforms
- Built with love for the tech education community
- Special thanks to all contributors and beta testers

---

**Cache Learning** - Empowering the next generation of tech professionals 🚀
