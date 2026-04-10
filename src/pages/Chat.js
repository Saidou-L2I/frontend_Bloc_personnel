import React, { useState, useEffect, useRef } from 'react';
import { Container, Row, Col, Card, Button, Form, Spinner, ListGroup, Modal, Alert } from 'react-bootstrap';
import { friendsAPI, chatAPI } from '../services/api';
import { useAuth } from '../contexts/AuthContext';

function Chat() {
  const { user } = useAuth();
  const [friends, setFriends] = useState([]);
  const [groups, setGroups] = useState([]);
  const [selectedFriend, setSelectedFriend] = useState(null);
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [showGroupModal, setShowGroupModal] = useState(false);
  const [newGroupName, setNewGroupName] = useState('');
  const [selectedMembers, setSelectedMembers] = useState([]);
  const [error, setError] = useState('');

  const messagesEndRef = useRef(null);
  const pollIntervalRef = useRef(null);

  // Load friends and groups on mount
  useEffect(() => {
    loadFriends();
    loadGroups();
  }, []);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Poll for new messages when conversation is selected
  useEffect(() => {
    if (pollIntervalRef.current) {
      clearInterval(pollIntervalRef.current);
    }

    // Define refreshMessages inside the effect so it's always current
    const refreshMessages = async () => {
      try {
        let resp;
        if (selectedFriend) {
          resp = await chatAPI.getDirectMessages(selectedFriend.id);
        } else if (selectedGroup) {
          resp = await chatAPI.getGroupMessages(selectedGroup.id);
        } else {
          return;
        }
        
        const newMsgs = resp.data.messages || [];
        setMessages(newMsgs);
      } catch (err) {
        console.error('Error refreshing messages:', err);
      }
    };

    if (selectedFriend || selectedGroup) {
      // fetch immediately
      refreshMessages();
      // then poll every 2 seconds
      pollIntervalRef.current = setInterval(refreshMessages, 2000);
    }

    return () => {
      if (pollIntervalRef.current) {
        clearInterval(pollIntervalRef.current);
      }
    };
  }, [selectedFriend, selectedGroup]);

  const loadFriends = async () => {
    try {
      const resp = await friendsAPI.getFriends();
      setFriends(resp.data.friends || []);
    } catch (err) {
      console.error('Error loading friends:', err);
    }
  };

  const loadGroups = async () => {
    try {
      const resp = await chatAPI.getGroups();
      setGroups(resp.data.groups || []);
    } catch (err) {
      console.error('Error loading groups:', err);
    }
  };

  const openDirect = async (friend) => {
    setSelectedFriend(friend);
    setSelectedGroup(null);
    setError('');
    setLoading(true);
    try {
      const resp = await chatAPI.getDirectMessages(friend.id);
      setMessages(resp.data.messages || []);
    } catch (err) {
      console.error('Error loading direct messages:', err, err.response);
      const apiError = formatApiError(err) || 'Impossible de charger les messages';
      setError(apiError);
    } finally {
      setLoading(false);
    }
  };

  const openGroup = async (group) => {
    setSelectedGroup(group);
    setSelectedFriend(null);
    setError('');
    setLoading(true);
    try {
      const resp = await chatAPI.getGroupMessages(group.id);
      setMessages(resp.data.messages || []);
    } catch (err) {
      console.error('Error loading group messages:', err, err.response);
      const apiError = formatApiError(err) || 'Impossible de charger les messages';
      setError(apiError);
    } finally {
      setLoading(false);
    }
  };

  const formatApiError = (err) => {
    if (err.response) {
      const status = err.response.status;
      const msg = err.response.data?.error || err.response.statusText || '';
      return `${status}${msg ? ' – ' + msg : ''}`;
    }
    return err.message || 'Erreur inconnue';
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    const content = newMessage.trim();
    setNewMessage('');

    try {
      if (selectedFriend) {
        await chatAPI.sendDirectMessage(selectedFriend.id, content);
      } else if (selectedGroup) {
        await chatAPI.sendGroupMessage(selectedGroup.id, content);
      }
      // polling will auto-refresh after 2 seconds, or we can force refresh immediately
      // Force immediate refresh to show message quickly
      setTimeout(() => {
        if (selectedFriend) {
          chatAPI.getDirectMessages(selectedFriend.id).then(resp => {
            setMessages(resp.data.messages || []);
          });
        } else if (selectedGroup) {
          chatAPI.getGroupMessages(selectedGroup.id).then(resp => {
            setMessages(resp.data.messages || []);
          });
        }
      }, 100);
      // clear any previous errors on success
      setError('');
    } catch (err) {
      console.error('Error sending message:', err, err.response);
      const apiError = formatApiError(err);
      setError(apiError);
      // restore message for retry
      setNewMessage(content);
    }
  };

  const renderMessages = () => {
    if (loading) return <Spinner animation="border" />;
    if (messages.length === 0) return <div className="text-muted">Aucun message</div>;
    
    return messages.map((m) => (
      <div key={m.id} className={`mb-3 ${m.sender.id === user.id ? 'text-end' : 'text-start'}`}>
        <small className="text-muted">{m.sender.username}</small>
        <div style={{
          backgroundColor: m.sender.id === user.id ? '#e3f2fd' : '#f5f5f5',
          padding: '10px',
          borderRadius: '8px',
          marginTop: '4px',
          display: 'inline-block',
          maxWidth: '70%'
        }}>
          {m.content}
        </div>
        <br />
        <small className="text-muted">{new Date(m.created_at).toLocaleTimeString()}</small>
      </div>
    ));
  };

  const handleOpenGroupModal = () => {
    setShowGroupModal(true);
    setNewGroupName('');
    setSelectedMembers([]);
  };

  const handleCreateGroup = async () => {
    if (!newGroupName.trim()) return;
    try {
      const resp = await chatAPI.createGroup(newGroupName, selectedMembers);
      setGroups((prev) => [...prev, resp.data.group]);
      setShowGroupModal(false);
      setError('');
    } catch (err) {
      console.error('Error creating group:', err);
      setError('Erreur lors de la création du groupe');
    }
  };

  const toggleMember = (id) => {
    setSelectedMembers((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  return (
    <Container className="py-4">
      {error && <Alert variant="danger">{error}</Alert>}
      
      <Row>
        {/* Sidebar: Friends and Groups */}
        <Col md={3} className="border-end">
          <Button 
            variant="secondary" 
            size="sm" 
            className="mb-3 w-100" 
            onClick={handleOpenGroupModal}
          >
            ➕ Créer groupe
          </Button>

          <h5 className="mt-4">👥 Amis</h5>
          <ListGroup>
            {friends.length === 0 ? (
              <div className="text-muted" style={{padding: '10px', fontSize: '14px'}}>
                Aucun ami pour le moment
              </div>
            ) : (
              friends.map((f) => (
                <ListGroup.Item
                  key={f.id}
                  action
                  onClick={() => openDirect(f)}
                  active={selectedFriend?.id === f.id}
                  style={{ cursor: 'pointer' }}
                >
                  {f.username}
                </ListGroup.Item>
              ))
            )}
          </ListGroup>

          <h5 className="mt-4">👫 Groupes</h5>
          <ListGroup>
            {groups.length === 0 ? (
              <div className="text-muted" style={{padding: '10px', fontSize: '14px'}}>
                Aucun groupe pour le moment
              </div>
            ) : (
              groups.map((g) => (
                <ListGroup.Item
                  key={g.id}
                  action
                  onClick={() => openGroup(g)}
                  active={selectedGroup?.id === g.id}
                  style={{ cursor: 'pointer' }}
                >
                  {g.name}
                </ListGroup.Item>
              ))
            )}
          </ListGroup>
        </Col>

        {/* Main Chat Area */}
        <Col md={9} className="d-flex flex-column">
          <Card className="flex-grow-1 d-flex flex-column">
            {/* Header */}
            {selectedFriend || selectedGroup ? (
              <Card.Header className="bg-light">
                <h5 style={{ margin: 0 }}>
                  {selectedFriend ? `💬 ${selectedFriend.username}` : `👫 ${selectedGroup.name}`}
                </h5>
                <small className="text-muted">
                  Mise à jour automatique toutes les 2 secondes
                </small>
              </Card.Header>
            ) : (
              <Card.Header className="bg-light">
                <h5 style={{ margin: 0 }}>Sélectionnez une conversation</h5>
              </Card.Header>
            )}

            {/* Messages Area */}
            <Card.Body 
              className="overflow-auto flex-grow-1"
              style={{ maxHeight: '60vh', backgroundColor: '#fafafa' }}
            >
              {renderMessages()}
              <div ref={messagesEndRef}></div>
            </Card.Body>

            {/* Input Area */}
            {(selectedFriend || selectedGroup) ? (
              <Card.Footer>
                <Form onSubmit={sendMessage}>
                  <div className="d-flex gap-2">
                    <Form.Control
                      type="text"
                      placeholder="Écrire un message..."
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      onKeyPress={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault();
                          sendMessage(e);
                        }
                      }}
                    />
                    <Button 
                      variant="primary" 
                      type="submit"
                      style={{ minWidth: '100px' }}
                    >
                      📤 Envoyer
                    </Button>
                  </div>
                </Form>
              </Card.Footer>
            ) : (
              <Card.Footer className="text-muted text-center">
                Sélectionnez une conversation pour commencer à discuter
              </Card.Footer>
            )}
          </Card>
        </Col>
      </Row>

      {/* Create Group Modal */}
      <Modal show={showGroupModal} onHide={() => setShowGroupModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Créer un groupe de discussion</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group controlId="groupName" className="mb-3">
              <Form.Label>Nom du groupe</Form.Label>
              <Form.Control
                type="text"
                placeholder="Ex: Gaming, Projets, etc."
                value={newGroupName}
                onChange={(e) => setNewGroupName(e.target.value)}
              />
            </Form.Group>
            <Form.Group controlId="groupMembers">
              <Form.Label>Ajouter des amis (optionnel)</Form.Label>
              <div style={{ maxHeight: '200px', overflowY: 'auto', border: '1px solid #ddd', padding: '10px', borderRadius: '4px' }}>
                {friends.length === 0 ? (
                  <div className="text-muted">Aucun ami disponible</div>
                ) : (
                  friends.map((f) => (
                    <Form.Check
                      key={f.id}
                      type="checkbox"
                      id={`friend-${f.id}`}
                      label={f.username}
                      checked={selectedMembers.includes(f.id)}
                      onChange={() => toggleMember(f.id)}
                    />
                  ))
                )}
              </div>
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowGroupModal(false)}>
            Annuler
          </Button>
          <Button 
            variant="primary" 
            onClick={handleCreateGroup}
            disabled={!newGroupName.trim()}
          >
            Créer
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
}

export default Chat;
