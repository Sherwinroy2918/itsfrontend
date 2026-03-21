import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Badge, Alert, Spinner } from 'react-bootstrap';
import { useSearchParams } from 'react-router-dom';
import api from '../../api/axios'; // Import centralized api instance
import IssueDetailModal from './IssueDetailModal';

const AssigneeDashboard = () => {
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchParams] = useSearchParams();
  const searchTerm = searchParams.get('search') || '';
  const [selectedIssue, setSelectedIssue] = useState(null);
  const [showModal, setShowModal] = useState(false);
  
  const currentUserId = parseInt(sessionStorage.getItem('userId'));

  const fetchIssues = async () => {
    if (isNaN(currentUserId)) {
      setError('User ID not found. Please log in again.');
      setLoading(false);
      return;
    }
    try {
      // Fetch issues assigned to the current user from the backend
      const response = await api.get(`/api/issues/assignee/${currentUserId}`);
      setIssues(response.data);
    } catch (err) {
      console.error('Error fetching issues:', err);
      setError('Failed to load your tasks.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIssues();
  }, [currentUserId]);

  // Client-side filtering is now handled by the backend.
  // However, if search is still desired for other fields not directly filtered by the API,
  // it can be re-added here. For now, we assume backend filtering is sufficient for status.
  // If searchTerm is for filtering by summary/description after fetching, it can be re-added.
  // For this refactor, we'll assume search terms are meant for the fetched data itself.
  const filteredIssues = issues.filter(issue => {
    if (!searchTerm) return true;
    try {
      const regex = new RegExp(searchTerm, 'i');
      return regex.test(issue.summary) || regex.test(issue.description);
    } catch (e) {
      return issue.summary.toLowerCase().includes(searchTerm.toLowerCase()) || 
             issue.description.toLowerCase().includes(searchTerm.toLowerCase());
    }
  });

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'HIGH': return 'danger';
      case 'MEDIUM': return 'warning';
      case 'LOW': return 'success';
      default: return 'secondary';
    }
  };

  const handleIssueClick = (issue) => {
    setSelectedIssue(issue);
    setShowModal(true);
  };

  const renderColumn = (status) => (
    <Col key={status} md={3}>
      <div className="bg-light p-2 rounded shadow-sm h-100 min-vh-100">
        <h5 className="text-center py-2 border-bottom">{status}</h5>
        {filteredIssues
          .filter(issue => issue.status === status)
          .map(issue => (
            <Card 
              key={issue.issueId} 
              className="mb-2 shadow-sm border-0" 
              style={{ cursor: 'pointer' }}
              onClick={() => handleIssueClick(issue)}
            >
              <Card.Body className="p-2">
                <div className="d-flex justify-content-between mb-1">
                  <Badge bg="info" style={{ fontSize: '0.7rem' }}>{issue.type}</Badge>
                  <Badge bg={getPriorityColor(issue.priority)} style={{ fontSize: '0.7rem' }}>{issue.priority}</Badge>
                </div>
                <Card.Title style={{ fontSize: '0.9rem' }} className="fw-bold mb-1">
                  {issue.summary}
                </Card.Title>
                <div className="d-flex justify-content-between align-items-center mt-2">
                  <small className="text-primary fw-bold">SP: {issue.storyPoint}</small>
                  <small className="text-muted">Sprint: {issue.sprint}</small>
                </div>
              </Card.Body>
            </Card>
          ))}
      </div>
    </Col>
  );

  if (loading) {
    return (
      <Container className="mt-5 text-center">
        <Spinner animation="border" variant="primary" />
        <p>Loading your tasks...</p>
      </Container>
    );
  }

  return (
    <Container fluid className="mt-4 px-4">
      <Row className="mb-4 align-items-center">
        <Col md={12}>
          <h2>My Tasks (Assignee Dashboard) {searchTerm && <small className="text-muted ms-3">Searching for: "{searchTerm}"</small>}</h2>
        </Col>
      </Row>

      {error && <Alert variant="danger">{error}</Alert>}

      {issues.length === 0 && !loading ? ( // Added !loading to prevent showing this alert while loading
        <Alert variant="info" className="text-center py-5">
          <h4>No tasks assigned to you.</h4>
          <p>Great job! You're all caught up.</p>
        </Alert>
      ) : (
        <Row>
          {['TODO', 'DEVELOPMENT', 'TESTING', 'COMPLETED'].map(status => renderColumn(status))}
        </Row>
      )}

      <IssueDetailModal 
        show={showModal} 
        handleClose={() => setShowModal(false)} 
        issue={selectedIssue} 
        onIssueUpdated={fetchIssues}
      />
    </Container>
  );
};

export default AssigneeDashboard;
