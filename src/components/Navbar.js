import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Navbar as BSNavbar, Nav, Container, Button } from 'react-bootstrap';
import { useAuth } from '../contexts/AuthContext';

function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <BSNavbar expand="lg" className="navbar-custom">
      <Container>
        <BSNavbar.Brand as={Link} to="/dashboard">
          <i className="bi bi-journal-text me-2"></i>
          BlogPerso
        </BSNavbar.Brand>
        
        <BSNavbar.Toggle aria-controls="basic-navbar-nav" />
        
        <BSNavbar.Collapse id="basic-navbar-nav">
          <Nav className="ms-auto align-items-center">
            <Nav.Link 
              as={Link} 
              to="/dashboard"
              className={isActive('/dashboard') ? 'active' : ''}
            >
              <i className="bi bi-house-door me-2"></i>
              Accueil
            </Nav.Link>
            
            <Nav.Link 
              as={Link} 
              to="/my-articles"
              className={isActive('/my-articles') ? 'active' : ''}
            >
              <i className="bi bi-file-text me-2"></i>
              Mes Articles
            </Nav.Link>
            
            <Nav.Link 
              as={Link} 
              to="/friends"
              className={isActive('/friends') ? 'active' : ''}
            >
              <i className="bi bi-people me-2"></i>
              Amis
            </Nav.Link>

            <Nav.Link 
              as={Link} 
              to="/chat"
              className={isActive('/chat') ? 'active' : ''}
            >
              <i className="bi bi-chat-dots me-2"></i>
              Chat
            </Nav.Link>
            
            <Button 
              variant="primary" 
              as={Link} 
              to="/create-article"
              className="ms-3"
            >
              <i className="bi bi-plus-lg me-2"></i>
              Nouveau
            </Button>
            
            <Nav.Link className="ms-3 text-muted">
              <i className="bi bi-person-circle me-2"></i>
              {user?.username}
            </Nav.Link>
            
            <Button 
              variant="outline-danger" 
              size="sm"
              onClick={handleLogout}
              className="ms-2"
            >
              <i className="bi bi-box-arrow-right me-2"></i>
              Déconnexion
            </Button>
          </Nav>
        </BSNavbar.Collapse>
      </Container>
    </BSNavbar>
  );
}

export default Navbar;