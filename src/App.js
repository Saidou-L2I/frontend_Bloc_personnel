import React from 'react';
import { RouterProvider, createBrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import MyArticles from './pages/MyArticles';
import Friends from './pages/Friends';
import CreateArticle from './pages/CreateArticle';
import Chat from './pages/Chat';

const PrivateRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  
  if (loading) {
    return (
      <div className="spinner-container">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Chargement...</span>
        </div>
      </div>
    );
  }
  
  return isAuthenticated ? children : <Navigate to="/login" />;
};

const PublicRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  
  if (loading) {
    return (
      <div className="spinner-container">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Chargement...</span>
        </div>
      </div>
    );
  }
  
  return isAuthenticated ? <Navigate to="/dashboard" /> : children;
};

function App() {
  const router = createBrowserRouter([
    {
      path: '/login',
      element: <LoginRoute />
    },
    {
      path: '/register',
      element: <RegisterRoute />
    },
    {
      path: '/dashboard',
      element: <DashboardRoute />
    },
    {
      path: '/my-articles',
      element: <MyArticlesRoute />
    },
    {
      path: '/friends',
      element: <FriendsRoute />
    },
    {
      path: '/chat',
      element: <ChatRoute />
    },
    {
      path: '/create-article',
      element: <CreateArticleRoute />
    },
    {
      path: '/',
      element: <Navigate to="/dashboard" replace />
    },
    {
      path: '*',
      element: <Navigate to="/dashboard" replace />
    }
  ], {
    future: {
      v7_startTransition: true,
      v7_relativeSplatPath: true
    }
  });

  return (
    <AuthProvider>
      <RouterProvider router={router} />
    </AuthProvider>
  );
}

// Helper components for each route
const LoginRoute = () => (
  <PublicRoute>
    <Login />
  </PublicRoute>
);

const RegisterRoute = () => (
  <PublicRoute>
    <Register />
  </PublicRoute>
);

const DashboardRoute = () => (
  <PrivateRoute>
    <>
      <Navbar />
      <Dashboard />
    </>
  </PrivateRoute>
);

const MyArticlesRoute = () => (
  <PrivateRoute>
    <>
      <Navbar />
      <MyArticles />
    </>
  </PrivateRoute>
);

const FriendsRoute = () => (
  <PrivateRoute>
    <>
      <Navbar />
      <Friends />
    </>
  </PrivateRoute>
);

const ChatRoute = () => (
  <PrivateRoute>
    <>
      <Navbar />
      <Chat />
    </>
  </PrivateRoute>
);

const CreateArticleRoute = () => (
  <PrivateRoute>
    <>
      <Navbar />
      <CreateArticle />
    </>
  </PrivateRoute>
);

export default App;
