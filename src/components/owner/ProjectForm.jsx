import React, { useRef, useState, useEffect } from 'react';
import { Form, Button, Card, Container, Row, Col, Alert } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { userService, projectService } from '../../services/api';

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
        const response = await userService.get('/all');
        const projectOwners = response.data.filter(user => user.role === 'PROJECT_OWNER');
        setOwners(projectOwners);
      } catch (err) {
        console.error('Error fetching owners:', err);
        setError('Failed to load project owners.');
      }
    };
    fetchOwners();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    const formData = new FormData(formRef.current);
    const data = {
      projectName: formData.get('projectName'),
      projectOwner: parseInt(formData.get('projectOwner')),
      startDate: formData.get('startDate'),
      endDate: formData.get('endDate')
    };

    // Validations
    if (!data.projectName || data.projectName.length > 150 || !nameRegex.test(data.projectName)) {
      setError('Project Name is invalid. Max 150 chars and only {-, / , |, . } special characters allowed.');
      return;
    }

    if (new Date(data.endDate) < new Date(data.startDate)) {
      setError('End Date cannot be earlier than Start Date.');
      return;
    }

    if (!data.projectOwner) {
      setError('Please select a project owner.');
      return;
    }

    setLoading(true);
    try {
      await projectService.post('', data);
      alert('Project created successfully!');
      navigate('/owner');
    } catch (err) {
      console.error('Error creating project:', err);
      setError(err.response?.data?.message || 'Failed to create project.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container className="mt-4">
      <Row className="justify-content-center">
        <Col md={8}>
          <Card className="shadow">
            <Card.Body>
              <Card.Title className="mb-4">Create New Project</Card.Title>
              {error && <Alert variant="danger">{error}</Alert>}
              <Form ref={formRef} onSubmit={handleSubmit}>
                <Form.Group className="mb-3">
                  <Form.Label>Project Name</Form.Label>
                  <Form.Control 
                    name="projectName" 
                    type="text" 
                    placeholder="Enter project name" 
                    required 
                  />
                  <Form.Text className="text-muted">
                    Max 150 characters. Special characters allowed: - / | .
                  </Form.Text>
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>Project Owner</Form.Label>
                  <Form.Select name="projectOwner" required>
                    <option value="">Select Owner</option>
                    {owners.map(owner => (
                      <option key={owner.userId} value={owner.userId}>
                        {owner.name} ({owner.email})
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>

                <Row>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Start Date</Form.Label>
                      <Form.Control name="startDate" type="date" required />
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>End Date</Form.Label>
                      <Form.Control name="endDate" type="date" required />
                    </Form.Group>
                  </Col>
                </Row>

                <div className="d-flex justify-content-between mt-3">
                  <Button variant="secondary" onClick={() => navigate('/owner')}>
                    Cancel
                  </Button>
                  <Button variant="primary" type="submit" disabled={loading}>
                    {loading ? 'Creating...' : 'Create Project'}
                  </Button>
                </div>
              </Form>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default ProjectForm;
