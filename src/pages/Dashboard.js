import React, { useState, useEffect } from 'react';
import { Container, Alert, Spinner } from 'react-bootstrap';
import { articlesAPI } from '../services/api';
import ArticleCard from '../components/ArticleCard';

function Dashboard() {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadFeed();
  }, []);

  const loadFeed = async () => {
    try {
      setLoading(true);
      const response = await articlesAPI.getFeed();
      setArticles(response.data.articles || []);
      setError('');
    } catch (error) {
      console.error('Erreur chargement feed:', error);
      setError(error.response?.data?.error || 'Erreur lors du chargement des articles');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container className="py-4">
      <div className="mb-4">
        <h1 className="display-5 fw-bold mb-2">
          <i className="bi bi-house-door me-3"></i>
          Fil d\'actualité
        </h1>
        <p className="text-muted">Découvrez les derniers articles de vos amis</p>
      </div>

      {error && <Alert variant="danger">{error}</Alert>}

      {loading ? (
        <div className="text-center py-5">
          <Spinner animation="border" variant="primary" />
          <p className="mt-3 text-muted">Chargement des articles...</p>
        </div>
      ) : articles.length === 0 ? (
        <Alert variant="info">
          <i className="bi bi-info-circle me-2"></i>
          Aucun article pour le moment. Ajoutez des amis pour voir leurs publications !
        </Alert>
      ) : (
        <div>
          {articles.map(article => (
            <ArticleCard 
              key={article.id} 
              article={article}
            />
          ))}
        </div>
      )}
    </Container>
  );
}

export default Dashboard;