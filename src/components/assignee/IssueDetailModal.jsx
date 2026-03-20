import React, { useState, useEffect } from 'react';
import { Modal, Form, Button, Alert, Row, Col, Badge } from 'react-bootstrap';
import { issueService } from '../../services/api';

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
      const payload = {
        assignee: issue.assignee,
        summary: issue.summary,
        description: issue.description,
        priority: issue.priority,
        status: status,
        type: issue.type,
        sprint: issue.sprint,
        storyPoint: issue.storyPoint,
        tags: issue.tags
      };
      await issueService.put(`/${issue.issueId}`, payload);
      alert('Status updated successfully!');
      onIssueUpdated();
      handleClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update status');
    } finally {
      setLoading(false);
    }
  };

  if (!issue) return null;

  return (
    <Modal show={show} onHide={handleClose} size="lg">
      <Modal.Header closeButton>
        <Modal.Title>Issue Details: {issue.summary}</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        {error && <Alert variant="danger">{error}</Alert>}
        
        <Row className="mb-3">
          <Col md={4} className="fw-bold">Type:</Col>
          <Col md={8}><Badge bg="info">{issue.type}</Badge></Col>
        </Row>
        
        <Row className="mb-3">
          <Col md={4} className="fw-bold">Priority:</Col>
          <Col md={8}><Badge bg={issue.priority === 'HIGH' ? 'danger' : issue.priority === 'MEDIUM' ? 'warning' : 'success'}>{issue.priority}</Badge></Col>
        </Row>

        <Row className="mb-3">
          <Col md={4} className="fw-bold">Sprint:</Col>
          <Col md={8}>{issue.sprint}</Col>
        </Row>

        <Row className="mb-3">
          <Col md={4} className="fw-bold">Story Points:</Col>
          <Col md={8}>{issue.storyPoint}</Col>
        </Row>

        <Row className="mb-3">
          <Col md={4} className="fw-bold">Description:</Col>
          <Col md={8}>{issue.description || 'No description provided.'}</Col>
        </Row>

        <Row className="mb-3">
          <Col md={4} className="fw-bold">Tags:</Col>
          <Col md={8}>{issue.tags || 'No tags'}</Col>
        </Row>

        <hr />

        <Form.Group className="mb-3">
          <Form.Label className="fw-bold">Update Status:</Form.Label>
          <Form.Select 
            value={status} 
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="TODO">TODO</option>
            <option value="DEVELOPMENT">DEVELOPMENT</option>
            <option value="TESTING">TESTING</option>
            <option value="COMPLETED">COMPLETED</option>
          </Form.Select>
        </Form.Group>

      </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={handleClose}>Close</Button>
        <Button 
          variant="primary" 
          onClick={handleUpdate} 
          disabled={status === issue.status || loading}
        >
          {loading ? 'Saving...' : 'Save Updates'}
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

export default IssueDetailModal;
