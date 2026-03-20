import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Form, Button, Alert, Spinner } from 'react-bootstrap';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { projectService, userService, issueService } from '../../services/api';
import KanbanBoard from './KanbanBoard';
import IssueForm from './IssueForm';

const ProjectDashboard = () => {
  const [projects, setProjects] = useState([]);
  const [selectedProject, setSelectedProject] = useState(null);
  const [ownerDetails, setOwnerDetails] = useState(null);
  const [issues, setIssues] = useState([]);
  const [searchParams] = useSearchParams();
  const searchTerm = searchParams.get('search') || '';
  const [loading, setLoading] = useState(true);
  const [issuesLoading, setIssuesLoading] = useState(false);
  const [error, setError] = useState('');
  
  const [showIssueForm, setShowIssueForm] = useState(false);
  
  const navigate = useNavigate();
  const currentUserId = sessionStorage.getItem('userId');

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const response = await projectService.get(`/owner/${currentUserId}`);
        setProjects(response.data);
      } catch (err) {
        console.error('Error fetching projects:', err);
        setError('Failed to load projects.');
      } finally {
        setLoading(false);
      }
    };
    fetchProjects();
  }, [currentUserId]);

  const fetchIssues = async (projectId) => {
    setIssuesLoading(true);
    try {
      const response = await issueService.get(`/project/${projectId}`);
      setIssues(response.data);
    } catch (err) {
      console.error('Error fetching issues:', err);
    } finally {
      setIssuesLoading(false);
    }
  };

  const handleProjectSelect = async (e) => {
    const projectId = e.target.value;
    if (!projectId) {
      setSelectedProject(null);
      setOwnerDetails(null);
      setIssues([]);
      return;
    }

    const project = projects.find(p => p.projectId === parseInt(projectId));
    setSelectedProject(project);
    fetchIssues(projectId);

    try {
      const response = await userService.get(`/${project.projectOwner}`);
      setOwnerDetails(response.data);
    } catch (err) {
      console.error('Error fetching owner details:', err);
    }
  };

  if (loading) {
    return (
      <Container className="mt-5 text-center">
        <Spinner animation="border" variant="primary" />
        <p>Loading projects...</p>
      </Container>
    );
  }

  return (
    <Container fluid className="mt-4 px-4">
      <Row className="mb-4 align-items-center">
        <Col>
          <h2>Project Owner Dashboard</h2>
        </Col>
        <Col className="text-end">
          <Button variant="success" onClick={() => navigate('/owner/create-project')}>
            + New Project
          </Button>
        </Col>
      </Row>

      {error && <Alert variant="danger">{error}</Alert>}

      {projects.length === 0 ? (
        <Card className="text-center p-5 shadow-sm">
          <Card.Body>
            <h4>No Projects Available</h4>
            <p className="text-muted">Create a project to start managing issues.</p>
            <Button variant="primary" onClick={() => navigate('/owner/create-project')}>
              Create Your First Project
            </Button>
          </Card.Body>
        </Card>
      ) : (
        <>
          <Row className="mb-4">
            <Col md={4}>
              <Form.Group>
                <Form.Label className="fw-bold">Active Project</Form.Label>
                <Form.Select onChange={handleProjectSelect} value={selectedProject?.projectId || ''}>
                  <option value="">-- Select Project --</option>
                  {projects.map(p => (
                    <option key={p.projectId} value={p.projectId}>{p.projectName}</option>
                  ))}
                </Form.Select>
              </Form.Group>
            </Col>

            {selectedProject && (
              <Col md={8} className="d-flex align-items-end justify-content-end">
                <Button variant="primary" onClick={() => setShowIssueForm(true)}>
                  + Create Issue
                </Button>
              </Col>
            )}
          </Row>

          {selectedProject && (
            <>
              <Card className="mb-4 shadow-sm">
                <Card.Body className="py-2">
                  <Row>
                    <Col md={4}><strong>Owner:</strong> {ownerDetails?.name || '...'}</Col>
                    <Col md={4}><strong>Timeline:</strong> {selectedProject.startDate} to {selectedProject.endDate}</Col>
                    <Col md={4} className="text-end"><strong>Total Issues:</strong> {issues.length}</Col>
                  </Row>
                </Card.Body>
              </Card>

              {issuesLoading ? (
                <div className="text-center my-5">
                  <Spinner animation="grow" variant="primary" />
                  <p>Loading Kanban Board...</p>
                </div>
              ) : (
                <KanbanBoard issues={issues} searchTerm={searchTerm} />
              )}

              <IssueForm 
                show={showIssueForm} 
                handleClose={() => setShowIssueForm(false)} 
                projectId={selectedProject.projectId}
                onIssueCreated={() => fetchIssues(selectedProject.projectId)}
              />
            </>
          )}
        </>
      )}
    </Container>
  );
};

export default ProjectDashboard;
