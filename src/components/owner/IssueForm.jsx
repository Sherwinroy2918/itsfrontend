import React, { useState, useEffect } from 'react';
import { Modal, Form, Button, Alert, Row, Col } from 'react-bootstrap';
import { isPrime } from '../../services/validators';
import api from '../../api/axios';

const IssueForm = ({ show, handleClose, projectId, onIssueCreated }) => {
  const currentUserId = sessionStorage.getItem('userId');
  const [assignees, setAssignees] = useState([]);
  const [formData, setFormData] = useState({
    summary: '',
    description: '',
    priority: 'MEDIUM',
    status: 'TODO',
    type: 'TASK',
    assignee: '',
    sprint: '',
    storyPoint: 1,
    tags: ''
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  // Summary regex: Alpha-numeric + {-, / , |, . }
  const summaryRegex = /^[a-zA-Z0-9\-\/\s\|\.]*$/;

  useEffect(() => {
    if (show) {
      const fetchAssignees = async () => {
        try {
          // Changed from userService.get('/all') to api.get('/users')
          const response = await api.get('/users');
          setAssignees(response.data.filter(u => u.role === 'ASSIGNEE'));
        } catch (err) {
          console.error('Error fetching assignees:', err);
        }
      };
      fetchAssignees();
    }
  }, [show]);

  const validate = () => {
    const newErrors = {};
    if (!formData.summary) {
      newErrors.summary = 'Summary is required';
    } else if (formData.summary.length > 150) {
      newErrors.summary = 'Summary must be less than 150 characters';
    } else if (!summaryRegex.test(formData.summary)) {
      newErrors.summary = 'Only {-, / , |, . } special characters allowed';
    }

    if (!isPrime(parseInt(formData.storyPoint))) {
      newErrors.storyPoint = 'Story Points must be a PRIME NUMBER';
    }

    if (!formData.assignee) {
      newErrors.assignee = 'Please select an assignee';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      const payload = {
        ...formData,
        projectId: parseInt(projectId),
        createdBy: parseInt(currentUserId),
        assignee: parseInt(formData.assignee),
        storyPoint: parseInt(formData.storyPoint)
      };
      // Changed from issueService.post('', payload) to api.post('/issues', payload)
      await api.post('/issues', payload);
      alert('Issue created successfully!');
      onIssueCreated();
      handleClose();
      // Reset form
      setFormData({
        summary: '',
        description: '',
        priority: 'MEDIUM',
        status: 'TODO',
        type: 'TASK',
        assignee: '',
        sprint: '',
        storyPoint: 1,
        tags: ''
      });
    } catch (err) {
      setErrors({ server: err.response?.data?.message || 'Failed to create issue' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal show={show} onHide={handleClose} size="lg">
      <Modal.Header closeButton>
        <Modal.Title>Create New Issue</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        {errors.server && <Alert variant="danger">{errors.server}</Alert>}
        <Form onSubmit={handleSubmit}>
          <Form.Group className="mb-3">
            <Form.Label>Summary</Form.Label>
            <Form.Control
              type="text"
              name="summary"
              value={formData.summary}
              onChange={handleChange}
              isInvalid={!!errors.summary}
              placeholder="Brief summary of the issue"
            />
            <Form.Control.Feedback type="invalid">{errors.summary}</Form.Control.Feedback>
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Description</Form.Label>
            <Form.Control
              as="textarea"
              rows={3}
              name="description"
              value={formData.description}
              onChange={handleChange}
            />
          </Form.Group>

          <Row>
            <Col md={4}>
              <Form.Group className="mb-3">
                <Form.Label>Type</Form.Label>
                <Form.Select name="type" value={formData.type} onChange={handleChange}>
                  <option value="BUG">BUG</option>
                  <option value="TASK">TASK</option>
                  <option value="STORY">STORY</option>
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={4}>
              <Form.Group className="mb-3">
                <Form.Label>Priority</Form.Label>
                <Form.Select name="priority" value={formData.priority} onChange={handleChange}>
                  <option value="LOW">LOW</option>
                  <option value="MEDIUM">MEDIUM</option>
                  <option value="HIGH">HIGH</option>
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={4}>
              <Form.Group className="mb-3">
                <Form.Label>Status</Form.Label>
                <Form.Select name="status" value={formData.status} onChange={handleChange}>
                  <option value="TODO">TODO</option>
                  <option value="DEVELOPMENT">DEVELOPMENT</option>
                  <option value="TESTING">TESTING</option>
                  <option value="COMPLETED">COMPLETED</option>
                </Form.Select>
              </Form.Group>
            </Col>
          </Row>

          <Row>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>Assignee</Form.Label>
                <Form.Select 
                  name="assignee" 
                  value={formData.assignee} 
                  onChange={handleChange}
                  isInvalid={!!errors.assignee}
                >
                  <option value="">-- Select Assignee --</option>
                  {assignees.map(u => (
                    <option key={u.userId} value={u.userId}>{u.name}</option>
                  ))}
                </Form.Select>
                <Form.Control.Feedback type="invalid">{errors.assignee}</Form.Control.Feedback>
              </Form.Group>
            </Col>
            <Col md={3}>
              <Form.Group className="mb-3">
                <Form.Label>Story Points (Prime)</Form.Label>
                <Form.Control
                  type="number"
                  name="storyPoint"
                  value={formData.storyPoint}
                  onChange={handleChange}
                  isInvalid={!!errors.storyPoint}
                />
                <Form.Control.Feedback type="invalid">{errors.storyPoint}</Form.Control.Feedback>
              </Form.Group>
            </Col>
            <Col md={3}>
              <Form.Group className="mb-3">
                <Form.Label>Sprint</Form.Label>
                <Form.Control
                  type="text"
                  name="sprint"
                  value={formData.sprint}
                  onChange={handleChange}
                  placeholder="e.g. Sprint 1"
                />
              </Form.Group>
            </Col>
          </Row>

          <Form.Group className="mb-3">
            <Form.Label>Tags</Form.Label>
            <Form.Control
              type="text"
              name="tags"
              value={formData.tags}
              onChange={handleChange}
              placeholder="Comma separated tags"
            />
          </Form.Group>

          <div className="text-end mt-4">
            <Button variant="secondary" className="me-2" onClick={handleClose}>Cancel</Button>
            <Button variant="primary" type="submit" disabled={loading}>
              {loading ? 'Creating...' : 'Create Issue'}
            </Button>
          </div>
        </Form>
      </Modal.Body>
    </Modal>
  );
};

export default IssueForm;
