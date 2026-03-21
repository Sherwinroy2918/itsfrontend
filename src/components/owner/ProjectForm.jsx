import React, { useRef, useState, useEffect } from 'react';
import { Form, Button, Card, Container, Row, Col, Alert } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';

const ProjectForm = () => {
  const formRef = useRef();
  const [owners, setOwners] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // Project Name regex: Alpha-numeric + {-, / , |, . }
  const nameRegex = /^[a-zA-Z0-9\s\-\/\|\.]*$/;

  useEffect(() => {
    const fetchOwners = async () => {
      try {
        // Changed from userService.get('/all') to api.get('/users')
        const response = await api.get('/users');
        setOwners(response.data.filter(u => u.role === 'OWNER'));
      } catch (err) {
        console.error('Error fetching owners:', err);
        setError('Failed to load owners.');
      }
    };
    fetchOwners();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    const form = formRef.current;
    const projectName = form.projectName.value;
    const ownerId = form.ownerId.value;

    if (!projectName) {
      setError('Project name is required.');
      setLoading(false);
      return;
    }
    if (!nameRegex.test(projectName)) {
      setError('Invalid characters in project name. Only {-, / , |, . } are allowed.');
      setLoading(false);
      return;
    }
    if (!ownerId) {
      setError('Please select an owner.');
      setLoading(false);
      return;
    }

    try {
      // Changed from projectService.post('', { name: projectName, ownerId: parseInt(ownerId) }) to api.post('/projects', ...)
      await api.post('/projects', {
        name: projectName,
        ownerId: parseInt(ownerId),
      });
      alert('Project created successfully!');
      navigate('/dashboard'); // Redirect to dashboard after creation
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create project. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container className="mt-5">
      <Card className="shadow-lg border-0 rounded-lg">
        <Card.Header className="bg-primary text-white text-center py-3">
          <h3 className="mb-0">Create New Project</h3>
        </Card.Header>
        <Card.Body className="p-5">
          {error && <Alert variant="danger" className="text-center">{error}</Alert>}
          <Form ref={formRef} onSubmit={handleSubmit}>
            <Row className="mb-4">
              <Col md={8}>
                <Form.Group>
                  <Form.Label>Project Name</Form.Label>
                  <Form.Control
                    type="text"
                    name="projectName"
                    placeholder="Enter project name"
                    required
                  />
                  <Form.Text className="text-muted">
                    Allowed characters: alphanumeric, space, -, /, |, .
                  </Form.Text>
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group>
                  <Form.Label>Project Owner</Form.Label>
                  <Form.Select name="ownerId" required>
                    <option value="">-- Select Owner --</option>
                    {owners.map(owner => (
                      <option key={owner.userId} value={owner.userId}>{owner.name}</option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>
            </Row>
            <div className="text-center">
              <Button variant="primary" type="submit" size="lg" disabled={loading}>
                {loading ? 'Creating...' : 'Create Project'}
              </Button>
            </div>
          </Form>
        </Card.Body>
      </Card>
    </Container>
  );
};

export default ProjectForm;
