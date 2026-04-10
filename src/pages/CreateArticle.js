import React, { useState } from 'react';
import { Container, Form, Button, Alert, Card } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { articlesAPI } from '../services/api';

function CreateArticle() {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [isPublic, setIsPublic] = useState(true);
  const [allowComments, setAllowComments] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await articlesAPI.createArticle({
        title,
        content,
        is_public: isPublic,
        allow_comments: allowComments
      });
      
      setLoading(false);
      navigate('/my-articles');
    } catch (error) {
      console.error('Erreur création article :', error);
      // essayer de récupérer un message depuis différentes propriétés
      const message =
        error.response?.data?.error ||
        error.response?.data?.message ||
        error.message ||
        'Erreur lors de la création';
      setError(message);
      setLoading(false);
    }
  };

  return (
    <Container className="py-4">
      <div className="mb-4">
        <h1 className="display-5 fw-bold mb-2">
          <i className="bi bi-plus-circle me-3"></i>
          Nouvel Article
        </h1>
        <p className="text-muted">Partagez vos idées avec vos amis</p>
      </div>

      {error && <Alert variant="danger">{error}</Alert>}

      <Card>
        <Card.Body>
          <Form onSubmit={handleSubmit}>
            <Form.Group className="mb-3">
              <Form.Label>Titre de l'article</Form.Label>
              <Form.Control
                type="text"
                placeholder="Un titre accrocheur..."
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                autoFocus
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Contenu</Form.Label>
              <Form.Control
                as="textarea"
                rows={12}
                placeholder="Écrivez votre article ici..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
                required
              />
              <Form.Text className="text-muted">
                {content.length} caractères
              </Form.Text>
            </Form.Group>

            <div className="mb-4">
              <Form.Check
                type="switch"
                id="is-public-switch"
                label="Article public (visible par vos amis)"
                checked={isPublic}
                onChange={(e) => setIsPublic(e.target.checked)}
                className="mb-2"
              />

              <Form.Check
                type="switch"
                id="allow-comments-switch"
                label="Autoriser les commentaires"
                checked={allowComments}
                onChange={(e) => setAllowComments(e.target.checked)}
              />
            </div>

            <div className="d-flex gap-2">
              <Button 
                variant="primary" 
                type="submit"
                disabled={loading}
                className="px-4"
              >
                <i className="bi bi-send me-2"></i>
                {loading ? 'Publication...' : 'Publier'}
              </Button>
              
              <Button 
                variant="outline-secondary"
                onClick={() => navigate('/my-articles')}
                disabled={loading}
              >
                Annuler
              </Button>
            </div>
          </Form>
        </Card.Body>
      </Card>
    </Container>
  );
}

export default CreateArticle;
