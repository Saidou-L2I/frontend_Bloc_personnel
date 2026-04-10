import React, { useState, useEffect, useCallback } from 'react';
import { Card, Badge, Button, Modal, Form, Collapse, InputGroup } from 'react-bootstrap';
import { articlesAPI } from '../services/api';
import { useAuth } from '../contexts/AuthContext';

function ArticleCard({ article, onDelete, onEdit, showActions = false }) {
  const { user } = useAuth();
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [myReactions, setMyReactions] = useState([]);
  const [allReactions, setAllReactions] = useState([]);
  const [showCustomReaction, setShowCustomReaction] = useState(false);
  const [customReactionText, setCustomReactionText] = useState('');
  const [loading, setLoading] = useState(false);

  const loadMyReaction = useCallback(async () => {
    try {
      const response = await articlesAPI.getMyReaction(article.id);
      setMyReactions(response.data.reactions || []);
    } catch (error) {
      console.error('Erreur chargement réactions:', error);
    }
  }, [article.id]);

  const loadAllReactions = useCallback(async () => {
    try {
      const response = await articlesAPI.getReactions(article.id);
      setAllReactions(response.data.reactions || []);
    } catch (error) {
      console.error('Erreur chargement toutes réactions:', error);
    }
  }, [article.id]);

  useEffect(() => {
    // Charger les réactions de l'utilisateur actuel et toutes les réactions
    loadMyReaction();
    loadAllReactions();
  }, [loadMyReaction, loadAllReactions]);

  const loadComments = async () => {
    if (comments.length > 0) return; // Déjà chargés
    try {
      const response = await articlesAPI.getComments(article.id);
      setComments(response.data.comments);
    } catch (error) {
      console.error('Erreur chargement commentaires:', error);
    }
  };

  const handleReaction = async (reactionType, customText = null) => {
    try {
      setLoading(true);
      const reactionData = customText
        ? { type: 'custom', custom_text: customText }
        : { type: reactionType };

      await articlesAPI.createReaction(article.id, reactionData);
      await loadMyReaction(); // Recharger la réaction
      await loadAllReactions(); // Recharger toutes les réactions
      setShowCustomReaction(false);
      setCustomReactionText('');
      // TODO: Implement local state update instead of page reload
    } catch (error) {
      console.error('Erreur réaction:', error);
      alert('Erreur lors de la réaction');
    } finally {
      setLoading(false);
    }
  };

  const handleCustomReaction = (e) => {
    e.preventDefault();
    if (customReactionText.trim()) {
      handleReaction('custom', customReactionText.trim());
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    try {
      setLoading(true);
      await articlesAPI.createComment(article.id, { content: newComment });
      setNewComment('');
      // Recharger les commentaires et les réactions
      const response = await articlesAPI.getComments(article.id);
      setComments(response.data.comments);
      await loadMyReaction();
      await loadAllReactions();
    } catch (error) {
      console.error('Erreur ajout commentaire:', error);
      alert('Erreur lors de l\'ajout du commentaire');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteComment = async (commentId) => {
    try {
      await articlesAPI.deleteComment(commentId);
      setComments(comments.filter(c => c.id !== commentId));
    } catch (error) {
      console.error('Erreur suppression commentaire:', error);
      alert('Erreur lors de la suppression du commentaire');
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const handleDelete = async () => {
    try {
      await articlesAPI.deleteArticle(article.id);
      setShowDeleteModal(false);
      if (onDelete) onDelete(article.id);
    } catch (error) {
      console.error('Erreur suppression:', error);
      alert('Erreur lors de la suppression');
    }
  };

  const getInitials = (name) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  return (
    <>
      <Card className="article-card fade-in">
        <Card.Body>
          <div className="article-header">
            <div className="article-author">
              <div className="article-avatar">
                {getInitials(article.author?.full_name || 'U')}
              </div>
              <div>
                <strong>{article.author?.full_name}</strong>
                <div className="text-muted small">@{article.author?.username}</div>
              </div>
            </div>
            <div className="d-flex gap-2">
              <Badge bg={article.is_public ? 'success' : 'secondary'}>
                {article.is_public ? 'Public' : 'Privé'}
              </Badge>
              {!article.allow_comments && (
                <Badge bg="warning">
                  <i className="bi bi-chat-square-text-fill me-1"></i>
                  Commentaires désactivés
                </Badge>
              )}
            </div>
          </div>

          <h3 className="article-title">{article.title}</h3>
          <div className="article-content">
            {article.content}
          </div>

          <div className="article-meta">
            <span>
              <i className="bi bi-clock me-1"></i>
              {formatDate(article.created_at)}
            </span>
            {article.updated_at !== article.created_at && (
              <span>
                <i className="bi bi-pencil me-1"></i>
                Modifié
              </span>
            )}
          </div>

          {/* Section Réactions */}
          <div className="article-reactions mt-3">
            <div className="reaction-buttons d-flex gap-2 flex-wrap align-items-center">
              {['like', 'love', 'haha', 'wow', 'sad', 'angry'].map(type => {
                const emoji = {
                  like: '👍', love: '❤️', haha: '😂', wow: '😮', sad: '😢', angry: '😠'
                }[type];
                const isActive = myReactions.some(r => r.type === type);

                return (
                  <Button
                    key={type}
                    variant={isActive ? "primary" : "outline-secondary"}
                    size="sm"
                    onClick={() => handleReaction(type)}
                    disabled={loading}
                    className="reaction-btn"
                  >
                    {emoji} {type.charAt(0).toUpperCase() + type.slice(1)}
                  </Button>
                );
              })}

              {/* Bouton pour réaction personnalisée */}
              <Button
                variant={myReactions.some(r => r.type === 'custom') ? "primary" : "outline-secondary"}
                size="sm"
                onClick={() => setShowCustomReaction(!showCustomReaction)}
                disabled={loading}
                className="reaction-btn"
              >
                💬 Texte
              </Button>
            </div>

            {/* Formulaire réaction personnalisée */}
            {showCustomReaction && (
              <Form onSubmit={handleCustomReaction} className="mt-2">
                <InputGroup size="sm">
                  <Form.Control
                    type="text"
                    placeholder="Votre réaction..."
                    value={customReactionText}
                    onChange={(e) => setCustomReactionText(e.target.value)}
                    maxLength={100}
                    disabled={loading}
                  />
                  <Button
                    type="submit"
                    variant="outline-primary"
                    disabled={!customReactionText.trim() || loading}
                  >
                    OK
                  </Button>
                  <Button
                    variant="outline-secondary"
                    onClick={() => {
                      setShowCustomReaction(false);
                      setCustomReactionText('');
                    }}
                  >
                    ✕
                  </Button>
                </InputGroup>
              </Form>
            )}

            {/* Affichage des réactions */}
            {allReactions.length > 0 && (
              <div className="reactions-summary mt-2">
                <small className="text-muted">
                  {allReactions.length} réaction{allReactions.length > 1 ? 's' : ''}
                  {Object.entries(
                    allReactions.reduce((acc, reaction) => {
                      const type = reaction.type === 'custom' ? 'custom' : reaction.type;
                      if (!acc[type]) {
                        acc[type] = { count: 0, emoji: reaction.emoji };
                      }
                      acc[type].count++;
                      return acc;
                    }, {})
                  ).map(([type, data]) => (
                    <span key={type} className="ms-2">
                      {data.emoji} {data.count}
                    </span>
                  ))}
                </small>
              </div>
            )}
          </div>

          {/* Section Commentaires */}
          <div className="article-comments mt-3">
            <div className="d-flex justify-content-between align-items-center">
              <Button
                variant="link"
                className="p-0 text-decoration-none"
                onClick={() => {
                  setShowComments(!showComments);
                  if (!showComments) loadComments();
                }}
              >
                <i className="bi bi-chat me-1"></i>
                {article.stats ? article.stats.comments_count : 0} commentaire{article.stats && article.stats.comments_count !== 1 ? 's' : ''}
              </Button>
            </div>

            <Collapse in={showComments}>
              <div className="mt-3">
                {/* Formulaire ajout commentaire */}
                {article.allow_comments && (
                  <Form onSubmit={handleAddComment} className="mb-3">
                    <Form.Group>
                      <Form.Control
                        as="textarea"
                        rows={2}
                        placeholder="Écrivez un commentaire..."
                        value={newComment}
                        onChange={(e) => setNewComment(e.target.value)}
                        disabled={loading}
                      />
                    </Form.Group>
                    <Button 
                      type="submit" 
                      size="sm" 
                      disabled={!newComment.trim() || loading}
                      className="mt-2"
                    >
                      Commenter
                    </Button>
                  </Form>
                )}

                {/* Liste des commentaires */}
                <div className="comments-list">
                  {comments.map(comment => (
                    <div key={comment.id} className="comment-item border-start border-primary border-3 ps-3 py-2 mb-2">
                      <div className="d-flex justify-content-between align-items-start">
                        <div className="flex-grow-1">
                          <strong>{comment.author.full_name}</strong>
                          <small className="text-muted ms-2">@{comment.author.username}</small>
                          <div className="comment-content mt-1">{comment.content}</div>
                          <small className="text-muted">
                            <i className="bi bi-clock me-1"></i>
                            {formatDate(comment.created_at)}
                          </small>
                        </div>
                        {/* Bouton suppression pour l'auteur du commentaire ou de l'article */}
                        <Button
                          variant="link"
                          size="sm"
                          className="text-danger p-0 ms-2"
                          onClick={() => handleDeleteComment(comment.id)}
                        >
                          <i className="bi bi-trash"></i>
                        </Button>
                      </div>
                    </div>
                  ))}
                  {comments.length === 0 && (
                    <div className="text-muted text-center py-3">
                      Aucun commentaire pour le moment
                    </div>
                  )}
                </div>
              </div>
            </Collapse>
          </div>

          {showActions && user && user.id === article.author.id && (
            <div className="mt-3 d-flex gap-2">
              <Button 
                variant="outline-primary" 
                size="sm"
                onClick={() => onEdit(article)}
              >
                <i className="bi bi-pencil me-2"></i>
                Modifier
              </Button>
              <Button 
                variant="outline-danger" 
                size="sm"
                onClick={() => setShowDeleteModal(true)}
              >
                <i className="bi bi-trash me-2"></i>
                Supprimer
              </Button>
            </div>
          )}
        </Card.Body>
      </Card>

      <Modal show={showDeleteModal} onHide={() => setShowDeleteModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Confirmer la suppression</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          Êtes-vous sûr de vouloir supprimer l'article "{article.title}" ?
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowDeleteModal(false)}>
            Annuler
          </Button>
          <Button variant="danger" onClick={handleDelete}>
            Supprimer
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
}

export default ArticleCard;