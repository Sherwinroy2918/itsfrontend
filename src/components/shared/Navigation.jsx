import React from 'react';
import { Navbar, Nav, Container, Button, Form } from 'react-bootstrap';
import { Link, useNavigate, useLocation, useSearchParams } from 'react-router-dom';

const Navigation = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const role = sessionStorage.getItem('role');
  const userId = sessionStorage.getItem('userId');

  const handleLogout = () => {
    sessionStorage.clear();
    navigate('/login');
  };

  const handleSearchChange = (e) => {
    const value = e.target.value;
    if (value) {
      setSearchParams({ search: value });
    } else {
      setSearchParams({});
    }
  };

  if (!userId) return null;

  // Show search bar only on Dashboard pages
  const showSearch = location.pathname === '/owner' || location.pathname === '/assignee';

  return (
    <Navbar bg="dark" variant="dark" expand="lg" sticky="top" className="mb-4 shadow-sm">
      <Container fluid>
        <Navbar.Brand as={Link} to="/" className="fw-bold">
          ITS Tracker
        </Navbar.Brand>
        <Navbar.Toggle aria-controls="basic-navbar-nav" />
        <Navbar.Collapse id="basic-navbar-nav">
          <Nav className="me-auto">
            {role === 'ADMIN' && (
              <Nav.Link as={Link} to="/admin">User Mgmt</Nav.Link>
            )}
            {role === 'PROJECT_OWNER' && (
              <>
                <Nav.Link as={Link} to="/owner">Dashboard</Nav.Link>
                <Nav.Link as={Link} to="/owner/create-project">Create Project</Nav.Link>
              </>
            )}
            {role === 'ASSIGNEE' && (
              <Nav.Link as={Link} to="/assignee">My Tasks</Nav.Link>
            )}
          </Nav>

          {showSearch && (
            <Form className="d-flex mx-auto" style={{ width: '40%' }}>
              <Form.Control
                type="search"
                placeholder="RegEx Search (Summary/Desc)..."
                className="me-2 rounded-pill"
                aria-label="Search"
                value={searchParams.get('search') || ''}
                onChange={handleSearchChange}
              />
            </Form>
          )}

          <Nav className="align-items-center">
            <Navbar.Text className="me-3 d-none d-lg-block">
              <span className="text-secondary small">Signed in as </span>
              <strong className="text-light">{sessionStorage.getItem('userName')}</strong>
            </Navbar.Text>
            <Button variant="outline-danger" size="sm" onClick={handleLogout}>
              Logout
            </Button>
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
};

export default Navigation;
