import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Form, Alert, Badge, Spinner, Tab, Tabs } from 'react-bootstrap';
import { friendsAPI, usersAPI } from '../services/api';
import { useAuth } from '../contexts/AuthContext';

function Friends() {
  const { isAuthenticated } = useAuth();
  const [friends, setFriends] = useState([]);
  const [blockedUsers, setBlockedUsers] = useState([]);
  const [pendingRequests, setPendingRequests] = useState({ received: [], sent: [] });
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (!isAuthenticated) return;
    loadFriends();
    loadPendingRequests();
    loadBlockedUsers();
  }, [isAuthenticated]);

  const loadFriends = async () => {
    try {
      const response = await friendsAPI.getFriends();
      setFriends(response.data.friends || []);
    } catch (error) {
      console.error('Erreur:', error);
      setError(error.response?.data?.error || 'Erreur lors du chargement des amis');
    } finally {
      setLoading(false);
    }
  };

  const loadPendingRequests = async () => {
    try {
      const response = await friendsAPI.getPendingRequests();
      setPendingRequests(response.data || { received: [], sent: [] });
    } catch (error) {
      console.error('Erreur chargement demandes :', error);
      const message =
        error.response?.data?.error ||
        error.response?.data?.message ||
        error.message ||
        'Erreur lors du chargement des demandes';
      setError(message);
    }
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    if (searchQuery.length < 2) return;

    setSearching(true);
    try {
      const response = await usersAPI.search(searchQuery);
      setSearchResults(response.data.users || []);
    } catch (error) {
      console.error('Erreur recherche:', error);
      setError(error.response?.data?.error || 'Erreur lors de la recherche');
      setSearchResults([]);
    } finally {
      setSearching(false);
    }
  };

  const handleSendRequest = async (userId) => {
    try {
      await friendsAPI.sendRequest(userId);
      setSuccess('Demande envoyée !');
      setError('');
      loadPendingRequests();
      setSearchResults([]);
      setSearchQuery('');
      setTimeout(() => setSuccess(''), 3000);
    } catch (error) {
      setError(error.response?.data?.error || 'Erreur lors de l\'envoi');
      setSuccess('');
    }
  };

  const handleAcceptRequest = async (requestId) => {
    try {
      await friendsAPI.acceptRequest(requestId);
      setSuccess('Demande acceptée !');
      setError('');
      setTimeout(() => setSuccess(''), 3000);
      loadFriends();
      loadPendingRequests();
    } catch (error) {
      setError(error.response?.data?.error || 'Erreur lors de l\'acceptation');
      setSuccess('');
    }
  };

  const handleRejectRequest = async (requestId) => {
    try {
      await friendsAPI.rejectRequest(requestId);
      setSuccess('Demande rejetée');
      setError('');
      setTimeout(() => setSuccess(''), 3000);
      loadPendingRequests();
    } catch (error) {
      setError(error.response?.data?.error || 'Erreur lors du rejet');
      setSuccess('');
    }
  };

  const handleRemoveFriend = async (friendId) => {
    if (!window.confirm('Êtes-vous sûr de vouloir retirer cet ami ?')) return;
    
    try {
      await friendsAPI.removeFriend(friendId);
      setSuccess('Ami retiré avec succès');
      setError('');
      setTimeout(() => setSuccess(''), 3000);
      loadFriends();
    } catch (error) {
      setError(error.response?.data?.error || 'Erreur lors de la suppression');
      setSuccess('');
    }
  };

  const handleBlockFriend = async (friendId) => {
    if (!window.confirm('Êtes-vous sûr de vouloir bloquer cet utilisateur ? Il ne pourra plus voir vos articles.')) return;
    
    try {
      await friendsAPI.blockFriend(friendId);
      setSuccess('Utilisateur bloqué');
      setError('');
      setTimeout(() => setSuccess(''), 3000);
      loadFriends();
      loadBlockedUsers();
    } catch (error) {
      setError(error.response?.data?.error || 'Erreur lors du blocage');
      setSuccess('');
    }
  };

  const handleUnblockFriend = async (friendId) => {
    if (!window.confirm('Êtes-vous sûr de vouloir débloquer cet utilisateur ?')) return;
    
    try {
      const response = await friendsAPI.unblockFriend(friendId);
      // backend message now indicates friendship was re-established
      setSuccess(response.data?.message || 'Utilisateur débloqué et amitié rétablie');
      setError('');
      setTimeout(() => setSuccess(''), 3000);
      loadBlockedUsers();
      // refresh friend list since the user becomes a friend again
      loadFriends();
    } catch (error) {
      setError(error.response?.data?.error || 'Erreur lors du déblocage');
      setSuccess('');
    }
  };

  const loadBlockedUsers = async () => {
    try {
      const response = await friendsAPI.getBlockedUsers();
      setBlockedUsers(response.data?.blocked || []);
    } catch (error) {
      console.error('Erreur chargement utilisateurs bloqués:', error);
    }
  };

  const getInitials = (name) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  return (
    <Container className="py-4">
      <div className="mb-4">
        <h1 className="display-5 fw-bold mb-2">
          <i className="bi bi-people me-3"></i>
          Mes Amis
        </h1>
        <p className="text-muted">Gérez votre réseau</p>
      </div>

      {error && <Alert variant="danger">{error}</Alert>}
      {success && <Alert variant="success">{success}</Alert>}

      <Row>
        <Col lg={4} className="mb-4">
          <Card>
            <Card.Header>
              <i className="bi bi-search me-2"></i>
              Rechercher
            </Card.Header>
            <Card.Body>
              <Form onSubmit={handleSearch}>
                <Form.Control
                  type="text"
                  placeholder="Nom d'utilisateur..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                <Button 
                  variant="primary" 
                  type="submit" 
                  className="w-100 mt-2"
                  disabled={searching || searchQuery.length < 2}
                >
                  {searching ? 'Recherche...' : 'Rechercher'}
                </Button>
              </Form>

              {searchResults.length > 0 && (
                <div className="mt-3">
                  <h6>Résultats :</h6>
                  {searchResults.map(user => (
                    <div key={user.id} className="d-flex justify-content-between align-items-center mb-2 p-2 border rounded">
                      <div>
                        <strong>{user.full_name}</strong>
                        <div className="text-muted small">@{user.username}</div>
                      </div>
                      <Button 
                        size="sm" 
                        variant="outline-primary"
                        onClick={() => handleSendRequest(user.id)}
                      >
                        <i className="bi bi-person-plus"></i>
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </Card.Body>
          </Card>
        </Col>

        <Col lg={8}>
          <Tabs defaultActiveKey="friends" className="mb-3">
            <Tab eventKey="friends" title={`Amis (${friends.length})`}>
              {loading ? (
                <div className="text-center py-5">
                  <Spinner animation="border" />
                </div>
              ) : friends.length === 0 ? (
                <Alert variant="info">Aucun ami pour le moment</Alert>
              ) : (
                <Row>
                  {friends.map(friend => (
                    <Col md={6} key={friend.id} className="mb-3">
                      <Card>
                        <Card.Body>
                          <div className="d-flex align-items-center mb-3">
                            <div className="article-avatar me-3">
                              {getInitials(friend.full_name)}
                            </div>
                            <div>
                              <strong>{friend.full_name}</strong>
                              <div className="text-muted small">@{friend.username}</div>
                            </div>
                          </div>
                          <div className="d-flex gap-2">
                            <Button 
                              variant="outline-danger" 
                              size="sm"
                              onClick={() => handleRemoveFriend(friend.id)}
                            >
                              <i className="bi bi-person-dash me-2"></i>
                              Retirer
                            </Button>
                            <Button 
                              variant="outline-secondary" 
                              size="sm"
                              onClick={() => handleBlockFriend(friend.id)}
                            >
                              <i className="bi bi-ban me-2"></i>
                              Bloquer
                            </Button>
                          </div>
                        </Card.Body>
                      </Card>
                    </Col>
                  ))}
                </Row>
              )}
            </Tab>

            <Tab eventKey="pending" title={
              <>
                Demandes 
                {pendingRequests.received.length > 0 && (
                  <Badge bg="danger" className="ms-2">
                    {pendingRequests.received.length}
                  </Badge>
                )}
              </>
            }>
              <h5 className="mb-3">Demandes reçues</h5>
              {pendingRequests.received.length === 0 ? (
                <Alert variant="info">Aucune demande reçue</Alert>
              ) : (
                pendingRequests.received.map(request => (
                  <Card key={request.id} className="mb-2">
                    <Card.Body>
                      <div className="d-flex justify-content-between align-items-center">
                        <div>
                          <strong>{request.sender.full_name}</strong>
                          <div className="text-muted small">@{request.sender.username}</div>
                        </div>
                        <div className="d-flex gap-2">
                          <Button 
                            size="sm" 
                            variant="success"
                            onClick={() => handleAcceptRequest(request.id)}
                          >
                            <i className="bi bi-check-lg"></i>
                          </Button>
                          <Button 
                            size="sm" 
                            variant="danger"
                            onClick={() => handleRejectRequest(request.id)}
                          >
                            <i className="bi bi-x-lg"></i>
                          </Button>
                        </div>
                      </div>
                    </Card.Body>
                  </Card>
                ))
              )}

              <h5 className="mb-3 mt-4">Demandes envoyées</h5>
              {pendingRequests.sent.length === 0 ? (
                <Alert variant="info">Aucune demande envoyée</Alert>
              ) : (
                pendingRequests.sent.map(request => (
                  <Card key={request.id} className="mb-2">
                    <Card.Body>
                      <strong>{request.receiver.full_name}</strong>
                      <div className="text-muted small">@{request.receiver.username}</div>
                      <Badge bg="warning" className="mt-2">En attente</Badge>
                    </Card.Body>
                  </Card>
                ))
              )}
            </Tab>

            <Tab eventKey="blocked" title={
              <>
                Bloqués 
                {blockedUsers.length > 0 && (
                  <Badge bg="dark" className="ms-2">
                    {blockedUsers.length}
                  </Badge>
                )}
              </>
            }>
              {blockedUsers.length === 0 ? (
                <Alert variant="info">Aucun utilisateur bloqué</Alert>
              ) : (
                <Row>
                  {blockedUsers.map(user => (
                    <Col md={6} key={user.id} className="mb-3">
                      <Card className="border-danger">
                        <Card.Body>
                          <div className="d-flex align-items-center mb-3">
                            <div className="article-avatar me-3 bg-danger">
                              {getInitials(user.full_name)}
                            </div>
                            <div>
                              <strong>{user.full_name}</strong>
                              <div className="text-muted small">@{user.username}</div>
                            </div>
                          </div>
                          <Button 
                            variant="outline-success" 
                            size="sm"
                            onClick={() => handleUnblockFriend(user.id)}
                          >
                            <i className="bi bi-check-circle me-2"></i>
                            Débloquer
                          </Button>
                        </Card.Body>
                      </Card>
                    </Col>
                  ))}
                </Row>
              )}
            </Tab>
          </Tabs>
        </Col>
      </Row>
    </Container>
  );
}

export default Friends;
