import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Badge, Alert } from 'react-bootstrap';
import api from '../../api/axios';

const KanbanBoard = ({ issues, searchTerm }) => {
  const [users, setUsers] = useState({});

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        // Changed from userService.get('/all') to api.get('/users')
        const response = await api.get('/users');
        const userMap = {};
        // Assuming user objects have 'id' and 'name' properties. Adjust if backend returns different keys.
        response.data.forEach(u => userMap[u.id] = u.name);
        setUsers(userMap);
      } catch (err) {
        console.error('Error fetching users for Kanban:', err);
      }
    };
    fetchUsers();
  }, []);

  const statuses = ['TODO', 'DEVELOPMENT', 'TESTING', 'COMPLETED'];

  // Apply RegEx Search
  const filteredIssues = issues.filter(issue => {
    if (!searchTerm) return true;
    try {
      const regex = new RegExp(searchTerm, 'i');
      return regex.test(issue.summary) || regex.test(issue.description);
    } catch (e) {
      // If regex is invalid, fallback to simple includes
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

  const renderColumn = (status) => (
    <Col key={status} md={3}>
      <div className="bg-light p-2 rounded shadow-sm h-100 min-vh-100">
        <h5 className="text-center py-2 border-bottom">{status}</h5>
        {filteredIssues
          .filter(issue => issue.status === status)
          .map(issue => (
            <Card key={issue.issueId} className="mb-2 shadow-sm border-0">
              <Card.Body className="p-2">
                <div className="d-flex justify-content-between mb-1">
                  <Badge bg="info" style={{ fontSize: '0.7rem' }}>{issue.type}</Badge>
                  <Badge bg={getPriorityColor(issue.priority)} style={{ fontSize: '0.7rem' }}>{issue.priority}</Badge>
                </div>
                <Card.Title style={{ fontSize: '0.9rem' }} className="fw-bold mb-1">
                  {issue.summary}
                </Card.Title>
                <Card.Text style={{ fontSize: '0.8rem' }} className="text-muted mb-2">
                  {issue.description && issue.description.substring(0, 50)}...
                </Card.Text>
                <div className="d-flex justify-content-between align-items-center mt-2">
                  <small className="text-primary fw-bold">SP: {issue.storyPoint}</small>
                  {/* Mapped assignee ID to user name */}
                  <small className="text-muted">@{users[issue.assignee] || 'Unknown'}</small>
                </div>
              </Card.Body>
            </Card>
          ))}
      </div>
    </Col>
  );

  return (
    <Container fluid className="mt-4">
      <Row>
        {statuses.map(status => renderColumn(status))}
      </Row>
      {filteredIssues.length === 0 && searchTerm && (
        <Alert variant="info" className="mt-3">No issues match your search criteria.</Alert>
      )}
    </Container>
  );
};

export default KanbanBoard;
