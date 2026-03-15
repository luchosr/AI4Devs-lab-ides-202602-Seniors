import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Container, Row, Col, Form, Button, Alert, Card, Spinner } from 'react-bootstrap';
import { addCandidate } from '../../services/candidateService';
import './AddCandidateForm.css';

interface Education {
  institution: string;
  title: string;
  startDate: string;
  endDate: string;
}

interface WorkExperience {
  company: string;
  position: string;
  description: string;
  startDate: string;
  endDate: string;
}

interface PersonalData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
}

function AddCandidateForm() {
  const navigate = useNavigate();

  const [personalData, setPersonalData] = useState<PersonalData>({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    address: '',
  });

  const [educations, setEducations] = useState<Education[]>([]);
  const [workExperiences, setWorkExperiences] = useState<WorkExperience[]>([]);
  const [cvFile, setCvFile] = useState<File | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const [success, setSuccess] = useState<string>('');

  const validateForm = (): string | null => {
    if (!personalData.firstName.trim()) return 'First name is required';
    if (!personalData.lastName.trim()) return 'Last name is required';
    if (!personalData.email.trim()) return 'Email is required';
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(personalData.email)) return 'Invalid email format';
    if (educations.length > 3) return 'Maximum 3 educations allowed';
    for (let i = 0; i < educations.length; i++) {
      if (!educations[i].institution.trim()) return `Education ${i + 1}: institution is required`;
      if (!educations[i].title.trim()) return `Education ${i + 1}: title is required`;
      if (!educations[i].startDate) return `Education ${i + 1}: start date is required`;
    }
    for (let i = 0; i < workExperiences.length; i++) {
      if (!workExperiences[i].company.trim()) return `Work experience ${i + 1}: company is required`;
      if (!workExperiences[i].position.trim()) return `Work experience ${i + 1}: position is required`;
      if (!workExperiences[i].startDate) return `Work experience ${i + 1}: start date is required`;
    }
    if (cvFile && cvFile.size > 10 * 1024 * 1024) return 'CV file must not exceed 10MB';
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    const formData = new FormData();
    formData.append('firstName', personalData.firstName);
    formData.append('lastName', personalData.lastName);
    formData.append('email', personalData.email);
    if (personalData.phone) formData.append('phone', personalData.phone);
    if (personalData.address) formData.append('address', personalData.address);
    formData.append('educations', JSON.stringify(educations));
    formData.append('workExperiences', JSON.stringify(workExperiences));
    if (cvFile) formData.append('cv', cvFile);

    try {
      setLoading(true);
      await addCandidate(formData);
      setSuccess('Candidate added successfully');
      setPersonalData({ firstName: '', lastName: '', email: '', phone: '', address: '' });
      setEducations([]);
      setWorkExperiences([]);
      setCvFile(null);
    } catch (err: any) {
      const backendMessage =
        err?.response?.data?.error ||
        err?.response?.data?.message ||
        err?.message ||
        'An error occurred while saving the candidate';
      setError(backendMessage);
    } finally {
      setLoading(false);
    }
  };

  const addEducation = () => {
    if (educations.length < 3) {
      setEducations([...educations, { institution: '', title: '', startDate: '', endDate: '' }]);
    }
  };

  const removeEducation = (index: number) => {
    setEducations(educations.filter((_, i) => i !== index));
  };

  const updateEducation = (index: number, field: keyof Education, value: string) => {
    const updated = [...educations];
    updated[index] = { ...updated[index], [field]: value };
    setEducations(updated);
  };

  const addWorkExperience = () => {
    setWorkExperiences([
      ...workExperiences,
      { company: '', position: '', description: '', startDate: '', endDate: '' },
    ]);
  };

  const removeWorkExperience = (index: number) => {
    setWorkExperiences(workExperiences.filter((_, i) => i !== index));
  };

  const updateWorkExperience = (index: number, field: keyof WorkExperience, value: string) => {
    const updated = [...workExperiences];
    updated[index] = { ...updated[index], [field]: value };
    setWorkExperiences(updated);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    if (file && file.size > 10 * 1024 * 1024) {
      setError('CV file must not exceed 10MB');
      setCvFile(null);
      return;
    }
    setError('');
    setCvFile(file);
  };

  return (
    <Container className="add-candidate-form">
      <h2 className="mb-4">Add Candidate</h2>

      {error && <Alert variant="danger">{error}</Alert>}
      {success && <Alert variant="success">{success}</Alert>}

      <Form onSubmit={handleSubmit}>

        {/* Section 1: Personal Data */}
        <Card className="mb-4">
          <Card.Header>Personal Data</Card.Header>
          <Card.Body>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>First Name *</Form.Label>
                  <Form.Control
                    type="text"
                    value={personalData.firstName}
                    onChange={(e) =>
                      setPersonalData({ ...personalData, firstName: e.target.value })
                    }
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Last Name *</Form.Label>
                  <Form.Control
                    type="text"
                    value={personalData.lastName}
                    onChange={(e) =>
                      setPersonalData({ ...personalData, lastName: e.target.value })
                    }
                    required
                  />
                </Form.Group>
              </Col>
            </Row>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Email *</Form.Label>
                  <Form.Control
                    type="email"
                    value={personalData.email}
                    onChange={(e) =>
                      setPersonalData({ ...personalData, email: e.target.value })
                    }
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Phone</Form.Label>
                  <Form.Control
                    type="text"
                    value={personalData.phone}
                    onChange={(e) =>
                      setPersonalData({ ...personalData, phone: e.target.value })
                    }
                  />
                </Form.Group>
              </Col>
            </Row>
            <Row>
              <Col>
                <Form.Group className="mb-3">
                  <Form.Label>Address</Form.Label>
                  <Form.Control
                    type="text"
                    value={personalData.address}
                    onChange={(e) =>
                      setPersonalData({ ...personalData, address: e.target.value })
                    }
                  />
                </Form.Group>
              </Col>
            </Row>
          </Card.Body>
        </Card>

        {/* Section 2: Education (dynamic, max 3) */}
        <Card className="mb-4">
          <Card.Header>Education</Card.Header>
          <Card.Body>
            {educations.map((edu, index) => (
              <div key={index} className="mb-3 border p-3 rounded education-entry">
                <Row>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Institution *</Form.Label>
                      <Form.Control
                        type="text"
                        value={edu.institution}
                        onChange={(e) => updateEducation(index, 'institution', e.target.value)}
                      />
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Title *</Form.Label>
                      <Form.Control
                        type="text"
                        value={edu.title}
                        onChange={(e) => updateEducation(index, 'title', e.target.value)}
                      />
                    </Form.Group>
                  </Col>
                </Row>
                <Row>
                  <Col md={5}>
                    <Form.Group className="mb-3">
                      <Form.Label>Start Date *</Form.Label>
                      <Form.Control
                        type="date"
                        value={edu.startDate}
                        onChange={(e) => updateEducation(index, 'startDate', e.target.value)}
                      />
                    </Form.Group>
                  </Col>
                  <Col md={5}>
                    <Form.Group className="mb-3">
                      <Form.Label>End Date</Form.Label>
                      <Form.Control
                        type="date"
                        value={edu.endDate}
                        onChange={(e) => updateEducation(index, 'endDate', e.target.value)}
                      />
                    </Form.Group>
                  </Col>
                  <Col md={2} className="d-flex align-items-end mb-3">
                    <Button
                      variant="outline-danger"
                      onClick={() => removeEducation(index)}
                      className="w-100"
                    >
                      Remove
                    </Button>
                  </Col>
                </Row>
              </div>
            ))}
            <Button
              variant="outline-primary"
              type="button"
              onClick={addEducation}
              disabled={educations.length >= 3}
            >
              + Add education
            </Button>
          </Card.Body>
        </Card>

        {/* Section 3: Work Experience (dynamic, no limit) */}
        <Card className="mb-4">
          <Card.Header>Work Experience</Card.Header>
          <Card.Body>
            {workExperiences.map((exp, index) => (
              <div key={index} className="mb-3 border p-3 rounded work-experience-entry">
                <Row>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Company *</Form.Label>
                      <Form.Control
                        type="text"
                        value={exp.company}
                        onChange={(e) => updateWorkExperience(index, 'company', e.target.value)}
                      />
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Position *</Form.Label>
                      <Form.Control
                        type="text"
                        value={exp.position}
                        onChange={(e) => updateWorkExperience(index, 'position', e.target.value)}
                      />
                    </Form.Group>
                  </Col>
                </Row>
                <Row>
                  <Col>
                    <Form.Group className="mb-3">
                      <Form.Label>Description</Form.Label>
                      <Form.Control
                        as="textarea"
                        rows={3}
                        value={exp.description}
                        onChange={(e) =>
                          updateWorkExperience(index, 'description', e.target.value)
                        }
                      />
                    </Form.Group>
                  </Col>
                </Row>
                <Row>
                  <Col md={5}>
                    <Form.Group className="mb-3">
                      <Form.Label>Start Date *</Form.Label>
                      <Form.Control
                        type="date"
                        value={exp.startDate}
                        onChange={(e) => updateWorkExperience(index, 'startDate', e.target.value)}
                      />
                    </Form.Group>
                  </Col>
                  <Col md={5}>
                    <Form.Group className="mb-3">
                      <Form.Label>End Date</Form.Label>
                      <Form.Control
                        type="date"
                        value={exp.endDate}
                        onChange={(e) => updateWorkExperience(index, 'endDate', e.target.value)}
                      />
                    </Form.Group>
                  </Col>
                  <Col md={2} className="d-flex align-items-end mb-3">
                    <Button
                      variant="outline-danger"
                      type="button"
                      onClick={() => removeWorkExperience(index)}
                      className="w-100"
                    >
                      Remove
                    </Button>
                  </Col>
                </Row>
              </div>
            ))}
            <Button
              variant="outline-primary"
              type="button"
              onClick={addWorkExperience}
            >
              + Add work experience
            </Button>
          </Card.Body>
        </Card>

        {/* Section 4: CV Upload */}
        <Card className="mb-4">
          <Card.Header>CV Upload</Card.Header>
          <Card.Body>
            <Form.Group>
              <Form.Label>Upload CV (PDF or DOCX, max 10MB)</Form.Label>
              <Form.Control
                type="file"
                accept=".pdf,.docx"
                onChange={handleFileChange}
              />
            </Form.Group>
          </Card.Body>
        </Card>

        {/* Section 5: Action Buttons */}
        <div className="d-flex gap-2 justify-content-end mb-4">
          <Button
            variant="secondary"
            type="button"
            onClick={() => navigate('/')}
          >
            Cancel
          </Button>
          <Button variant="primary" type="submit" disabled={loading}>
            {loading ? (
              <>
                <Spinner as="span" animation="border" size="sm" className="me-2" />
                Saving...
              </>
            ) : (
              'Save candidate'
            )}
          </Button>
        </div>

      </Form>
    </Container>
  );
}

export default AddCandidateForm;
