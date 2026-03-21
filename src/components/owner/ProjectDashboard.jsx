import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Form, Button, Alert, Spinner } from 'react-bootstrap';
import { useNavigate, useSearchParams } from 'react-router-dom';
import api from '../../api/axios';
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

  useEffect(() => {
    const fetchProjects = async () => {
      setLoading(true);
      setError('');
      try {
        // Changed from projectService.get('') to api.get('/projects')
        const response = await api.get('/projects');
        setProjects(response.data);
        if (response.data.length > 0) {
          // If there are projects, set the first one as selected by default
          setSelectedProject(response.data[0]);
        }
      } catch (err) {
        console.error('Error fetching projects:', err);
        setError('Failed to load projects. Please try again later.');
      } finally {
        setLoading(false);
      }
    };
    fetchProjects();
  }, []);

  useEffect(() => {
    const fetchProjectDetails = async () => {
      if (!selectedProject) return;

      setIssuesLoading(true);
      setError('');
      try {
        // Fetch owner details
        // Changed from userService.get(`/${selectedProject.ownerId}`) to api.get(`/users/${selectedProject.ownerId}`)
        const ownerResponse = await api.get(`/users/${selectedProject.ownerId}`);
        setOwnerDetails(ownerResponse.data);

        // Fetch issues for the selected project
        // Changed from issueService.get(`/?projectId=${selectedProject.projectId}`) to api.get('/issues?projectId=...')
        const issuesResponse = await api.get(`/issues?projectId=${selectedProject.projectId}`);
        setIssues(issuesResponse.data);
      } catch (err) {
        console.error('Error fetching project details or issues:', err);
        setError('Failed to load project details or issues.');
      } finally {
        setIssuesLoading(false);
      }
    };
    fetchProjectDetails();
  }, [selectedProject]); // Re-fetch when selectedProject changes

  const handleProjectSelect = (project) => {
    setSelectedProject(project);
  };

  const handleIssueCreated = () => {
    // Refresh issues after a new issue is created
    if (selectedProject) {
      fetchProjectDetails();
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    // The searchTerm is already derived from useSearchParams, so no explicit state update needed here for search input.
    // Navigation to update search params is handled by the search input component if it existed, or implicitly by react-router.
    // For this direct form submit, we can just navigate or rely on the search term being updated in the URL.
    // If we had a search input field here, we'd update the URL.
    // For now, searchTerm is reactive, so changes to URL params will auto-update.
  };
  
  // Dummy function to simulate navigation if needed, though searchParams is reactive
  const updateSearchTermInUrl = (term) => {
    navigate(`?search=${term}`);
  };

  const handleSearchInputChange = (e) => {
    // This is a placeholder. In a real app, you'd likely have an input field and update searchParams.
    // For now, searchTerm is reactive to URL changes.
    // console.log("Search term input changed:", e.target.value);
  };

  return (
    <Container fluid className="p-4">
      <h1 className="mb-4 text-center text-primary">Project Dashboard</h1>
      {error && <Alert variant="danger" className="text-center">{error}</Alert>}

      <Row className="mb-4">
        <Col md={4} className="mb-3 mb-md-0">
          <Card className="shadow-sm h-100">
            <Card.Header className="bg-light">
              <h5 className="mb-0">Projects</h5>
            </Card.Header>
            <Card.Body className="p-0">
              {loading ? (
                <div className="text-center p-4"><Spinner animation="border" size="sm" /> Loading projects...</div>
              ) : projects.length === 0 ? (
                <Alert variant="info" className="m-3">No projects found. Create one to get started!</Alert>
              ) : (
                <ListGroup variant="flush">
                  {projects.map(p => (
                    <ListGroup.Item 
                      key={p.projectId} 
                      action 
                      active={selectedProject?.projectId === p.projectId} 
                      onClick={() => handleProjectSelect(p)}
                      className="d-flex justify-content-between align-items-center"
                    >
                      {p.name}
                      {selectedProject?.projectId === p.projectId && <Badge bg="primary" pill>{issues.length}</Badge>}
                    </ListGroup.Item>
                  ))}
                </ListGroup>
              )}
            </Card.Body>
          </Card>
        </Col>

        <Col md={8}>
          <Card className="shadow-sm h-100">
            <Card.Header className="bg-light d-flex justify-content-between align-items-center">
              <div>
                <h5 className="mb-0">{selectedProject ? selectedProject.name : 'Select a Project'}</h5>
                {ownerDetails && <small className="text-muted">Owner: {ownerDetails.name}</small>}
              </div>
              <Form onSubmit={handleSearch} className="d-flex">
                <Form.Control
                  type="text"
                  placeholder="Search issues..."
                  defaultValue={searchTerm} // Use defaultValue to control input, but searchTerm from URL is reactive
                  onChange={handleSearchInputChange} // Placeholder for input change handling
                  aria-label="Search issues"
                  className="me-2"
                />
                <Button variant="outline-primary" type="submit">Search</Button>
              </Form>
              <Button variant="success" onClick={() => setShowIssueForm(true)} className="ms-3">
                + New Issue
              </Button>
            </Card.Header>
            <Card.Body>
              {issuesLoading ? (
                <div className="text-center p-4"><Spinner animation="border" size="sm" /> Loading issues...</div>
              ) : !selectedProject ? (
                <Alert variant="info" className="text-center">Please select a project to view its issues.</Alert>
              ) : issues.length === 0 ? (
                <Alert variant="info" className="text-center">No issues found for this project.</Alert>
              ) : (
                <KanbanBoard issues={issues} searchTerm={searchTerm} />
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <IssueForm 
        show={showIssueForm} 
        handleClose={() => setShowIssueForm(false)} 
        projectId={selectedProject?.projectId} 
        onIssueCreated={handleIssueCreated} 
      />
    </Container>
  );
};

// Helper ListGroup and ListGroup.Item components if not globally imported
const ListGroup = ({ children, variant }) => <div className={`list-group ${variant ? `list-group-${variant}` : ''}`}>{children}</div>;
const ListGroupItem = ({ children, action, active, onClick, className, ...props }) => {
  const classes = `list-group-item ${action ? 'list-group-item-action' : ''} ${active ? 'active' : ''} ${className || ''}`.trim();
  return (
    <div className={classes} onClick={onClick} {...props}>
      {children}
    </div>
  );
};

export default ProjectDashboard;
