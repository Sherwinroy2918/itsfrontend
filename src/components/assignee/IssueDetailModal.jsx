import React, { useState, useEffect } from 'react';
import { Modal, Form, Button, Alert, Row, Col, Badge } from 'react-bootstrap';
import api from '../../api/axios';

const IssueDetailModal = ({ show, handleClose, issue, onIssueUpdated }) => {
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (issue) {
      setStatus(issue.status);
    }
  }, [issue]);

  const handleUpdate = async () => {
    setLoading(true);
    setError('');
    try {
      // Changed from issueService.put(`/${issue.issueId}`, { status }) to api.put('/issues/${issue.issueId}', ...)
      await api.put(`/issues/${issue.issueId}`, { status });
      alert('Issue updated successfully!');
      onIssueUpdated(); // Refresh the issue list in the parent component
      handleClose();
    } catch (err) {
      console.error('Error updating issue status:', err);
      setError(err.response?.data?.message || 'Failed to update issue status.');
    } finally {
      setLoading(false);
    }
  };

  // Render issue details, e.g., summary, description, assignee, priority etc.
  // This is a simplified representation. You'd map through issue object's properties.
  return (
    <Modal show={show} onHide={handleClose} size="lg">
      <Modal.Header closeButton>
        <Modal.Title>Issue Details: {issue?.summary}</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        {error && <Alert variant="danger">{error}</Alert>}
        <Row className="mb-3">
          <Col md={12}>
            <h5>{issue?.summary}</h5>
            <p className="text-muted">{issue?.description}</p>
          </Col>
        </Row>
        <Row className="mb-3">
          <Col md={4}>
            <strong>Status:</strong>
            <Form.Select value={status} onChange={(e) => setStatus(e.target.value)} disabled={loading}>
              <option value="TODO">TODO</option>
              <option value="DEVELOPMENT">DEVELOPMENT</option>
              <option value="TESTING">TESTING</option>
              <option value="COMPLETED">COMPLETED</option>
            </Form.Select>
          </Col>
          <Col md={4}>
            <strong>Priority:</strong> <Badge bg="danger">{issue?.priority}</Badge>
          </Col>
          <Col md={4}>
            <strong>Type:</strong> <Badge bg="info">{issue?.type}</Badge>
          </Col>
        </Row>
        <Row className="mb-3">
          <Col md={4}>
            <strong>Story Points:</strong> {issue?.storyPoint}
          </Col>
          <Col md={4}>
            <strong>Assignee:</strong> {issue?.assigneeName || 'Unassigned'} {/* Assuming assigneeName is available or fetched */}
          </Col>
          <Col md={4}>
            <strong>Reporter:</strong> {issue?.reporterName || 'Unknown'} {/* Assuming reporterName is available or fetched */}
          </Col>
        </Row>
        {issue?.tags && issue.tags.length > 0 && (
          <Row className="mb-3">
            <Col md={12}>
              <strong>Tags:</strong> {issue.tags.join(', ')}
            </Col>
          </Row>
        )}
      </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={handleClose}>Close</Button>
        <Button variant="primary" onClick={handleUpdate} disabled={loading || status === issue?.status}>
          {loading ? 'Saving...' : 'Save Changes'}
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

export default IssueDetailModal;
