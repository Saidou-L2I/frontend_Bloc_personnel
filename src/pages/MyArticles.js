import React, { useState, useEffect } from 'react';
import { Container, Alert, Spinner, Modal, Form, Button } from 'react-bootstrap';
import { articlesAPI } from '../services/api';
import ArticleCard from '../components/ArticleCard';

function MyArticles() {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingArticle, setEditingArticle] = useState(null);
  const [editForm, setEditForm] = useState({
    title: '',
    content: '',
    is_public: true,
    allow_comments: true
  });

  useEffect(() => {
    loadMyArticles();
  }, []);

  const loadMyArticles = async () => {
    try {
      setLoading(true);
      const response = await articlesAPI.getMyArticles();
      setArticles(response.data.articles || []);
      setError('');
    } catch (error) {
      console.error('Erreur:', error);
      setError(error.response?.data?.error || 'Erreur lors du chargement');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (article) => {
    setEditingArticle(article);
    setEditForm({
      title: article.title,
      content: article.content,
      is_public: article.is_public,
      allow_comments: article.allow_comments
    });
    setShowEditModal(true);
  };

  const handleUpdateArticle = async (e) => {
    e.preventDefault();
    try {
      await articlesAPI.updateArticle(editingArticle.id, editForm);
      setShowEditModal(false);
      setSuccess('Article mis à jour avec succès');
      setError('');
      setTimeout(() => setSuccess(''), 3000);
      loadMyArticles();
    } catch (error) {
      console.error('Erreur mise à jour:', error);
      setError(error.response?.data?.error || 'Erreur lors de la mise à jour');
      setSuccess('');
    }
  };

  const handleDelete = (articleId) => {
    setArticles(articles.filter(a => a.id !== articleId));
  };

  return (
    <>
      <Container className="py-4">
        <div className="mb-4">
          <h1 className="display-5 fw-bold mb-2">
            <i className="bi bi-file-text me-3"></i>
            Mes Articles
          </h1>
          <p className="text-muted">Gérez vos publications</p>
        </div>

        {error && <Alert variant="danger">{error}</Alert>}
        {success && <Alert variant="success">{success}</Alert>}

        {loading ? (
          <div className="text-center py-5">
            <Spinner animation="border" variant="primary" />
          </div>
        ) : articles.length === 0 ? (
          <Alert variant="info">
            Vous n\'avez pas encore d\'articles. Créez-en un !
          </Alert>
        ) : (
          <div>
            {articles.map(article => (
              <ArticleCard 
                key={article.id} 
                article={article}
                showActions={true}
                onDelete={handleDelete}
                onEdit={handleEdit}
              />
            ))}
          </div>
        )}
      </Container>

      <Modal show={showEditModal} onHide={() => setShowEditModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Modifier l\'article</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleUpdateArticle}>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label>Titre</Form.Label>
              <Form.Control
                type="text"
                value={editForm.title}
                onChange={(e) => setEditForm({...editForm, title: e.target.value})}
                required
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Contenu</Form.Label>
              <Form.Control
                as="textarea"
                rows={8}
                value={editForm.content}
                onChange={(e) => setEditForm({...editForm, content: e.target.value})}
                required
              />
            </Form.Group>

            <Form.Check
              type="switch"
              label="Article public"
              checked={editForm.is_public}
              onChange={(e) => setEditForm({...editForm, is_public: e.target.checked})}
              className="mb-2"
            />

            <Form.Check
              type="switch"
              label="Autoriser les commentaires"
              checked={editForm.allow_comments}
              onChange={(e) => setEditForm({...editForm, allow_comments: e.target.checked})}
            />
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowEditModal(false)}>
              Annuler
            </Button>
            <Button variant="primary" type="submit">
              Enregistrer
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </>
  );
}

export default MyArticles;