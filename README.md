# Poly Zmare

A modern full-stack mobile application built with React Native (Expo) and Node.js/Express.

## 🚀 Features

### Frontend
- **Cross-platform**: Built with React Native and Expo for iOS, Android, and web
- **Navigation**: Seamless navigation with React Navigation
- **UI/UX**: Beautiful and responsive interface with NativeWind (TailwindCSS for React Native)
- **Offline Support**: Data persistence with AsyncStorage
- **Media Handling**: Support for images and document uploads
- **Authentication**: Secure user authentication flow

### Backend
- **RESTful API**: Built with Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT-based authentication
- **File Storage**: Cloudinary integration for media storage
- **Security**: Helmet, CORS, and rate limiting
- **Email**: Nodemailer integration for email functionality

## 🛠 Tech Stack

### Frontend
- React Native 0.81.4
- Expo 54.0.13
- React Navigation 7
- NativeWind (TailwindCSS)
- React Native Paper
- Axios for API calls

### Backend
- Node.js
- Express.js
- MongoDB with Mongoose
- JWT for authentication
- Cloudinary for file storage
- Nodemailer for emails

## 📦 Prerequisites

- Node.js (v18 or later)
- npm (v9 or later) or yarn
- MongoDB Atlas account or local MongoDB instance
- Expo CLI (for mobile development)
- Cloudinary account (for file storage)

## 🚀 Getting Started

### Backend Setup

1. Clone the repository
2. Navigate to the backend directory:
   ```bash
   cd backend
   ```
3. Install dependencies:
   ```bash
   npm install
   ```
4. Create a `.env` file in the backend directory with the following variables:
   ```
   MONGODB_URI=your_mongodb_connection_string
   JWT_SECRET=your_jwt_secret
   CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
   CLOUDINARY_API_KEY=your_cloudinary_api_key
   CLOUDINARY_API_SECRET=your_cloudinary_api_secret
   SMTP_HOST=your_smtp_host
   SMTP_PORT=your_smtp_port
   SMTP_USER=your_smtp_username
   SMTP_PASS=your_smtp_password
   ```

5. Start the development server:
   ```bash
   npm run dev
   ```

### Frontend Setup

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Expo development server:
   ```bash
   npm start
   ```
4. Use the Expo Go app on your mobile device or an emulator to run the app.

## 📱 Running on Different Platforms

### iOS
```bash
npm run ios
```

### Android
```bash
npm run android
```

### Web
```bash
npm run web
```

## 🧪 Testing

To run tests (if available):
```bash
# In the backend directory
npm test
```

## 🔧 Environment Variables

### Backend
- `PORT`: Server port (default: 5000)
- `NODE_ENV`: Environment (development/production)
- `MONGODB_URI`: MongoDB connection string
- `JWT_SECRET`: Secret for JWT token generation
- `CLOUDINARY_*`: Cloudinary configuration
- `SMTP_*`: Email service configuration

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## ✨ Acknowledgments

- [Expo](https://expo.dev/)
- [React Native](https://reactnative.dev/)
- [MongoDB](https://www.mongodb.com/)
- [Cloudinary](https://cloudinary.com/)

---

<div align="center">
  Made with ❤️ by the Poly Zmare Team
</div>