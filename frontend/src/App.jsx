import { useState, useEffect } from 'react';
import './App.css'

function App() {
  const qualificationSkills = {
  "Computer Science": [
    "Python", "Java", "C++", "JavaScript", "Data Structures",
    "Algorithms", "Artificial Intelligence", "Machine Learning",
    "Database Management", "Web Development", "Cybersecurity",
    "Software Testing"
  ],

  "Software Engineering": [
    "Java", "Python", "JavaScript", "React", "Django",
    "Software Design", "Software Testing", "Git",
    "Agile Development", "API Development", "Database Management"
  ],

  "Information Technology": [
    "Computer Networking", "System Administration", "Cybersecurity",
    "Technical Support", "Cloud Computing", "Linux",
    "Database Management", "Hardware Troubleshooting"
  ],

  "Information Systems": [
    "Database Management", "Business Analysis", "SQL",
    "System Analysis", "Project Management", "Data Analysis",
    "ERP Systems", "Web Development"
  ],

  "Computer Engineering": [
    "C Programming", "C++", "Python", "Digital Electronics",
    "Microcontrollers", "Embedded Systems", "Computer Architecture",
    "Circuit Design", "Computer Networking"
  ],

  "Electrical Engineering": [
    "Circuit Design", "Electrical Installation", "Power Systems",
    "Electronics", "AutoCAD", "MATLAB", "PLC Programming",
    "Electrical Maintenance"
  ],

  "Mechanical Engineering": [
    "AutoCAD", "SolidWorks", "Mechanical Design",
    "Thermodynamics", "Manufacturing", "Fluid Mechanics",
    "Project Management", "Quality Control"
  ],

  "Civil Engineering": [
    "AutoCAD", "Structural Design", "Construction Management",
    "Surveying", "Quantity Surveying", "Building Design",
    "Project Management", "Revit"
  ],

  "Architecture": [
    "AutoCAD", "Revit", "SketchUp", "3D Modeling",
    "Building Design", "Interior Design", "Urban Planning",
    "Architectural Drawing"
  ],

  "Medicine": [
    "Clinical Skills", "Patient Assessment", "Medical Diagnosis",
    "Medical Research", "Emergency Care", "Communication",
    "Medical Documentation"
  ],

  "Nursing": [
    "Patient Care", "Patient Assessment", "First Aid",
    "Medication Administration", "Emergency Care",
    "Clinical Documentation", "Communication"
  ],

  "Pharmacy": [
    "Pharmaceutical Care", "Drug Information",
    "Medication Management", "Pharmacology",
    "Prescription Review", "Patient Counseling",
    "Pharmaceutical Research"
  ],

  "Public Health": [
    "Epidemiology", "Health Education", "Community Health",
    "Health Promotion", "Research Methods",
    "Data Analysis", "Public Health Planning"
  ],

  "Business Administration": [
    "Business Management", "Leadership", "Communication",
    "Project Management", "Strategic Planning",
    "Customer Service", "Microsoft Excel", "Problem Solving"
  ],

  "Accounting and Finance": [
    "Financial Accounting", "Bookkeeping", "Financial Analysis",
    "Budgeting", "Auditing", "Tax Preparation",
    "Microsoft Excel", "Financial Reporting"
  ],

  "Economics": [
    "Economic Analysis", "Data Analysis", "Statistics",
    "Research Methods", "Financial Analysis",
    "Microsoft Excel", "Econometrics"
  ],

  "Management": [
    "Leadership", "Team Management", "Project Management",
    "Strategic Planning", "Decision Making",
    "Communication", "Problem Solving"
  ],

  "Law": [
    "Legal Research", "Legal Writing", "Contract Review",
    "Case Analysis", "Negotiation", "Critical Thinking",
    "Communication"
  ],

  "Agriculture": [
    "Crop Production", "Soil Management", "Agribusiness",
    "Irrigation Management", "Agricultural Research",
    "Pest Management", "Farm Management"
  ],

  "Marketing": [
    "Digital Marketing", "Social Media Marketing",
    "Content Creation", "Market Research", "SEO",
    "Brand Management", "Communication",
    "Customer Relationship Management"
  ]
}
  const [currentPage, setCurrentPage] = useState('home')
  const [applicantType, setApplicantType] = useState('student')
  const [hasWorkExperience, setHasWorkExperience] = useState('')
  const [selectedQualification, setSelectedQualification] = useState('')
  const [selectedSkills, setSelectedSkills] = useState([])
  const [skillsDropdownOpen, setSkillsDropdownOpen] = useState(false)  
  const [studentUser, setStudentUser] = useState(() => {
    try {
      return JSON.parse(sessionStorage.getItem('user') || '{}')
    } catch {
      return {}
    }
  })
 const [studentProfile, setStudentProfile] = useState(null);
 const [profileLoading, setProfileLoading] = useState(false);
 const [profileError, setProfileError] = useState('');
  const [dashboardTab, setDashboardTab] = useState('dashboard')
  useEffect(() => {
  if (dashboardTab !== 'profile') return;

  const fetchStudentProfile = async () => {
    setProfileLoading(true);
    setProfileError('');

    try {
      const token = sessionStorage.getItem('access');

      const response = await fetch(
        'http://127.0.0.1:8000/api/student/profile/',
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || data.error || 'Failed to load student profile.'
        );
      }

      setStudentProfile(data);

    } catch (error) {
      setProfileError(error.message);

    } finally {
      setProfileLoading(false);
    }
  };

  fetchStudentProfile();

}, [dashboardTab]);

  // Central page navigation used by every page button.
  function showPage(page) {
    setCurrentPage(page)
  }

  function openDashboard(tab = 'dashboard') {
    setDashboardTab(tab)
    showPage('studentDashboard')
  }

  function handleLogout() {
    sessionStorage.removeItem('access')
    sessionStorage.removeItem('refresh')
    sessionStorage.removeItem('user')
    setStudentUser({})
    setDashboardTab('dashboard')
    showPage('home')
  }

  // Login handler
  async function handleLogin(event) {
    event.preventDefault()

    const formData = new FormData(event.currentTarget)
    const loginData = {
      email: formData.get('loginEmail'),
      password: formData.get('loginPassword')
    }

    try {
      const response = await fetch(
        'http://127.0.0.1:8000/api/auth/login/',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(loginData)
        }
      )

      const data = await response.json()

      if (!response.ok) {
        const message = typeof data === 'object'
          ? Object.entries(data)
              .map(([field, errors]) =>
                `${field}: ${Array.isArray(errors) ? errors.join(', ') : errors}`
              )
              .join('\n')
          : 'Invalid email or password. Please try again.'
        alert(message || 'Invalid email or password. Please try again.')
        return
      }

      sessionStorage.setItem('access', data.access)
      sessionStorage.setItem('refresh', data.refresh)
      sessionStorage.setItem('user', JSON.stringify(data.user))
      setStudentUser(data.user || {})

      if (data.user?.role === 'stud') {
        openDashboard('dashboard')
      } else {
        alert('Your account has logged in successfully.')
        showPage('welcome')
      }
    } catch (error) {
      console.error('Login error:', error)
      alert('Unable to connect to the server. Please check whether Django is running.')
    }
  }

  // Student registration handler
 
async function handleRegister(event) {
  console.log('REGISTER BUTTON CLICKED');
  event.preventDefault()

  const form = event.currentTarget
  const formData = new FormData(form)

  // Send all selected skills to Django
  formData.delete('skills')

  if (selectedSkills.length === 0) {
    alert('Please select at least one skill.')
    return
  }

  selectedSkills.forEach((skill) => {
    formData.append('skills', skill)
  })

  console.log('FORM DATA PREPARED');

  try {
    console.log('SENDING REGISTRATION REQUEST');

    const response = await fetch(
      'http://127.0.0.1:8000/api/auth/register/student/',
      {
        method: 'POST',
        body: formData
      }
    )

    console.log('DJANGO RESPONSE RECEIVED:', response.status);

    const data = await response.json()
    console.log('DJANGO RESPONSE DATA:', data);

    if (!response.ok) {
      const errorMessages = Object.entries(data)
        .map(([field, errors]) =>
          `${field}: ${Array.isArray(errors) ? errors.join(', ') : errors}`
        )
        .join('\n')

      alert(errorMessages || 'Registration failed.')
      return
    }

    sessionStorage.setItem('access', data.access)
    sessionStorage.setItem('refresh', data.refresh)
    sessionStorage.setItem('user', JSON.stringify(data.user))
    setStudentUser(data.user || {})

    setSelectedQualification('')
    setSelectedSkills([])
    setSkillsDropdownOpen(false)

    form.reset()
    showPage('success')

  } catch (error) {
    console.error('Registration error:', error)
    alert('Unable to connect to the server. Please check whether Django is running.')
  }
}
// Application form handler
function handleApplication(event) {
  event.preventDefault()
  alert('Application submission will be connected to the Django backend.')
}
// Dashboard content
  function renderDashboardContent() {
    switch (dashboardTab) {

      case 'profile':
        return (
          <div className="dashboard-section">
            <h2>My Profile</h2>

            {profileLoading && <p>Loading your profile...</p>}

            {profileError && (
              <p className="error-message">{profileError}</p>
            )}

            {studentProfile && (
              <div className="dashboard-empty-card">
                <h3>{studentProfile.fullname}</h3>

                <p>Email: {studentProfile.email}</p>
                <p>Phone: {studentProfile.phone}</p>
                <p>Applicant Type: {studentProfile.applicant_type}</p>
                <p>Education Level: {studentProfile.education_level || 'Not provided'}</p>
                <p>Institution: {studentProfile.institution || 'Not provided'}</p>
                <p>Graduation Year: {studentProfile.graduation_year || 'Not provided'}</p>
                <p>Qualifications: {studentProfile.qualifications || 'Not provided'}</p>
                <p>Preferred Location: {studentProfile.preferred_location || 'Not provided'}</p>
                <p>Bio: {studentProfile.bio || 'Not provided'}</p>
                <p>Work Experience: {studentProfile.work_experience || 'Not provided'}</p>

                <h4>Skills</h4>

                {studentProfile.skills?.length > 0 ? (
                  <ul>
                    {studentProfile.skills.map((skill, index) => (
                      <li key={index}>{skill}</li>
                    ))}
                  </ul>
                ) : (
                  <p>No skills added.</p>
                )}

                <button
                  type="button"
                  onClick={() => setDashboardTab('editProfile')}
                >
                  Edit Profile
                </button>
              </div>
            )}
          </div>
        )

      case 'editProfile':
        return (
          <div className="dashboard-section">
            <h2>Edit Profile</h2>
            <div className="dashboard-empty-card">
              <p>
                Profile editing will be connected after the student
                profile update API is implemented.
              </p>

              <button
                type="button"
                onClick={() => setDashboardTab('profile')}
              >
                Back to My Profile
              </button>
            </div>
          </div>
        )

      case 'recommendations':
        return (
          <div className="dashboard-section">
            <h2>AI Recommended Opportunities</h2>
            <div className="dashboard-empty-card">
              <h3>Your recommendations will appear here</h3>
              <p>
                Recommendations will be displayed after the AI
                recommendation service is connected.
              </p>
            </div>
          </div>
        )

      case 'opportunities':
        return (
          <div className="dashboard-section">
            <h2>Find Opportunities</h2>
            <div className="dashboard-empty-card">
              <p>
                Available jobs and internships will appear here
                when the opportunities API is connected.
              </p>
            </div>
          </div>
        )

      case 'applications':
        return (
          <div className="dashboard-section">
            <h2>My Applications</h2>
            <div className="dashboard-empty-card">
              <p>
                Your submitted applications and their statuses
                will appear here when the applications API is connected.
              </p>
            </div>
          </div>
        )

      case 'saved':
        return (
          <div className="dashboard-section">
            <h2>Saved Opportunities</h2>
            <div className="dashboard-empty-card">
              <p>
                Opportunities you bookmark will appear here
                after the save feature is implemented.
              </p>
            </div>
          </div>
        )

      case 'notifications':
        return (
          <div className="dashboard-section">
            <h2>Notifications</h2>
            <div className="dashboard-empty-card">
              <p>You do not have any notifications to display yet.</p>
            </div>
          </div>
        )

      default:
        return (
          <>
            <div className="dashboard-section">
              <h2>Overview</h2>

              <div className="dashboard-overview-grid">
                <button
                  className="overview-card"
                  type="button"
                  onClick={() => setDashboardTab('recommendations')}
                >
                  <h3>Recommendations</h3>
                  <p>Explore opportunities matched to your skills.</p>
                  <span className="overview-icon">✦</span>
                </button>

                <button
                  className="overview-card"
                  type="button"
                  onClick={() => setDashboardTab('applications')}
                >
                  <h3>My Applications</h3>
                  <p>Track the opportunities you have applied for.</p>
                  <span className="overview-icon">▤</span>
                </button>

                <button
                  className="overview-card"
                  type="button"
                  onClick={() => setDashboardTab('saved')}
                >
                  <h3>Saved Opportunities</h3>
                  <p>Keep interesting opportunities for later.</p>
                  <span className="overview-icon">♡</span>
                </button>
              </div>
            </div>

            <div className="dashboard-section">
              <div className="dashboard-section-heading">
                <h2>AI Recommended Opportunities</h2>
                <span>Based on your profile</span>
              </div>

              <div className="dashboard-empty-card">
                <h3>Your recommendations will appear here</h3>
                <p>
                  Complete your profile to help the system find
                  suitable internship and job opportunities.
                </p>
              </div>
            </div>

            <div className="dashboard-section">
              <h2>Recent Applications</h2>
              <div className="dashboard-empty-card">
                <p>You have not applied for any opportunities yet.</p>
              </div>
            </div>
          </>
        )
    }
  }

 return(
    <>
      {/* HOME PAGE */}
      <section
        className={`screen home-screen ${currentPage !== 'home' ? 'hidden' : ''}`}
        id="home"
      >
        <header className="navbar">
          <h3>AI Enhanced Job Matching</h3>
          <button className="menu-btn" type="button" aria-label="Menu">
            ☰
          </button>
        </header>

        <div className="home-content">
          <span className="tag">AI-Powered Career Platform</span>

          <h1>
            Find Internships and Jobs
            That Match Your Skills
          </h1>

          <p>
            Our AI-enhanced job matching system analyzes
            your qualifications, interests, and skills
            to connect you with relevant opportunities.
          </p>

          <button
            className="white-btn"
            type="button"
            onClick={() => showPage('welcome')}
          >
            Get Started
          </button>
        </div>
      </section>

      {/* WELCOME PAGE */}
      <section
        className={`screen welcome-screen ${currentPage !== 'welcome' ? 'hidden' : ''}`}
        id="welcome"
      >
        <div className="welcome-content">
          <h2>Welcome to AI Enhanced Job Matching</h2>

          <p>
            Create your account and receive AI-powered
            internship and job recommendations based on
            your qualifications, skills and interests.
          </p>

          <div className="feature">
            <strong>✓ AI Recommendations</strong>
            <span>Personalized opportunities tailored for you.</span>
          </div>

          <div className="feature">
            <strong>✓ Verified Companies</strong>
            <span>Connect with trusted employers.</span>
          </div>

          <div className="feature">
            <strong>✓ Easy Application Process</strong>
            <span>Apply with just a few clicks.</span>
          </div>

          <div className="welcome-buttons">
            <button
              className="white-btn"
              type="button"
              onClick={() => showPage('login')}
            >
              Login
            </button>

            <button
              className="white-btn"
              type="button"
              onClick={() => showPage('register')}
            >
              Register
            </button>
          </div>
        </div>
      </section>

      {/* LOGIN PAGE */}
      <section
        className={`screen auth-screen ${currentPage !== 'login' ? 'hidden' : ''}`}
        id="login"
      >
        <div className="form-card">
          <h2>Welcome Back</h2>
          <p className="subtitle">Login to continue</p>

          <form id="loginForm" onSubmit={handleLogin}>
            <label htmlFor="loginEmail">Email Address</label>
            <input
              type="email"
              id="loginEmail"
              name="loginEmail"
              placeholder="Email Address"
              autoComplete="email"
              required
            />

            <label htmlFor="loginPassword">Password</label>
            <input
              type="password"
              id="loginPassword"
              name="loginPassword"
              placeholder="Password"
              autoComplete="current-password"
              required
            />

            <div className="login-options">
              <label className="remember-label">
                <input type="checkbox" id="rememberMe" />
                Remember Me
              </label>

              <a
                href="#"
                id="forgotPassword"
                onClick={(event) => {
                  event.preventDefault()
                  alert('Password recovery will be implemented later.')
                }}
              >
                Forgot Password?
              </a>
            </div>

            <button type="submit">Login</button>
          </form>

          <p className="bottom-text">
            Don't have an account?
            <a
              href="#"
              onClick={(event) => {
                event.preventDefault()
                showPage('register')
              }}
            >
              Register
            </a>
          </p>
        </div>
      </section>

      {/* REGISTRATION PAGE */}
      <section
        className={`screen register-screen ${currentPage !== 'register' ? 'hidden' : ''}`}
        id="register"
      >
        <div className="register-card">
          <h2>Student/Graduate Registration</h2>

          
<form id="registerForm" onSubmit={handleRegister}>
  <label htmlFor="regName">Full Name</label>
  <input
    type="text"
    id="regName"
    name="fullname"
    placeholder="Full Name"
    autoComplete="name"
    required
  />

  <label htmlFor="regEmail">Email Address</label>
  <input
    type="email"
    id="regEmail"
    name="email"
    placeholder="Email Address"
    autoComplete="email"
    required
  />

  <label htmlFor="regPhone">Phone Number</label>
  <input
    type="tel"
    id="regPhone"
    name="phone"
    placeholder="Phone Number"
    autoComplete="tel"
    required
  />
  <label htmlFor="regPassword">Password</label>
<input
  type="password"
  id="regPassword"
  name="password"
  placeholder="Password (minimum 8 characters)"
  minLength="8"
  autoComplete="new-password"
  required
/>

<label htmlFor="confirmPassword">Confirm Password</label>
<input
  type="password"
  id="confirmPassword"
  name="confirm_password"
  placeholder="Confirm Password"
  minLength="8"
  autoComplete="new-password"
  required
/>

  <label htmlFor="applicantType">Applicant Type</label>
  <select
    id="applicantType"
    name="applicant_type"
    value={applicantType}
    onChange={(event) => {
      setApplicantType(event.target.value)
      setHasWorkExperience('')
    }}
    required
  >
    <option value="student">Student / Intern</option>
    <option value="graduate">Graduate</option>
  </select>

  {applicantType === 'graduate' && (
    <>
      <label htmlFor="regInstitution">Institution</label>
      <input
        type="text"
        id="regInstitution"
        name="institution"
        placeholder="University / Institution"
        required
      />

      <label htmlFor="regGraduationYear">Graduation Year</label>
      <input
        type="number"
        id="regGraduationYear"
        name="graduation_year"
        placeholder="Graduation Year"
        min="1900"
        required
      />

      <label htmlFor="hasWorkExperience">
        Do you have work experience?
      </label>
      <select
        id="hasWorkExperience"
        name="has_work_experience"
        value={hasWorkExperience}
        onChange={(event) => setHasWorkExperience(event.target.value)}
        required
      >
        <option value="">Select Yes or No</option>
        <option value="true">Yes</option>
        <option value="false">No</option>
      </select>

      {hasWorkExperience === 'true' && (
        <>
          <label htmlFor="workExperience">Work Experience Details</label>
          <textarea
            id="workExperience"
            name="work_experience"
            placeholder="Describe your work experience"
            rows="4"
            required
          />
        </>
      )}
    </>
  )}

  <label htmlFor="preferredLocation">Preferred Job / Internship Location</label>


<select
  id="preferredLocation"
  name="preferred_location"
  required
>
  <option value="">Select your preferred city</option>
  <option value="Addis Ababa">Addis Ababa</option>
  <option value="Adama">Adama</option>
  <option value="Gondar">Gondar</option>
  <option value="Bahir Dar">Bahir Dar</option>
  <option value="Hawassa">Hawassa</option>
  <option value="Mekelle">Mekelle</option>
  <option value="Dire Dawa">Dire Dawa</option>
  <option value="Jimma">Jimma</option>
  <option value="Dessie">Dessie</option>
  <option value="Debre Markos">Debre Markos</option>
  <option value="Harar">Harar</option>
  <option value="Shashamane">Shashamane</option>
  <option value="Jijiga">Jijiga</option>
  <option value="Nekemte">Nekemte</option>
  <option value="Wolaita Sodo">Wolaita Sodo</option>
</select>

  

 <label htmlFor="regQualification">Qualification</label>
<select
  id="regQualification"
  name="qualifications"
  value={selectedQualification}
  onChange={(e) => {
    setSelectedQualification(e.target.value)
    setSelectedSkills([])
    setSkillsDropdownOpen(false)
  }}
  required
>
  <option value="">Select your qualification</option>
  {Object.keys(qualificationSkills).map((qualification) => (
    <option key={qualification} value={qualification}>
      {qualification}
    </option>
  ))}
</select>

<label htmlFor="regSkills">Skills</label>

<div className="skills-multiselect">
  <button
    type="button"
    id="regSkills"
    className="skills-dropdown-button"
    disabled={!selectedQualification}
    onClick={() => setSkillsDropdownOpen(!skillsDropdownOpen)}
  >
    {selectedSkills.length > 0
      ? `${selectedSkills.length} skill(s) selected`
      : selectedQualification
        ? "Select your skills"
        : "Select qualification first"}
    <span>▼</span>
  </button>

  {skillsDropdownOpen && selectedQualification && (
    <div className="skills-dropdown-options">
      {qualificationSkills[selectedQualification].map((skill) => (
        <label key={skill} className="skill-option">
          <input
            type="checkbox"
            checked={selectedSkills.includes(skill)}
            onChange={(e) => {
              if (e.target.checked) {
                setSelectedSkills((previous) => [...previous, skill])
              } else {
                setSelectedSkills((previous) =>
                  previous.filter((item) => item !== skill)
                )
              }
            }}
          />
          {skill}
        </label>
      ))}
    </div>
  )}

  <div className="selected-skills">
    {selectedSkills.map((skill) => (
      <span className="selected-skill" key={skill}>
        {skill}
        <button
          type="button"
          onClick={() =>
            setSelectedSkills((previous) =>
              previous.filter((item) => item !== skill)
            )
          }
          aria-label={`Remove ${skill}`}
        >
          ×
        </button>
      </span>
    ))}
  </div>
</div>
  
  <button type="submit">Register</button>
</form>


          <p className="bottom-text">
            Already have an account?
            <a
              href="#"
              onClick={(event) => {
                event.preventDefault()
                showPage('login')
              }}
            >
              Login
            </a>
          </p>
        </div>
      </section>

      {/* REGISTRATION SUCCESS PAGE */}
      <section
        className={`screen auth-screen ${currentPage !== 'success' ? 'hidden' : ''}`}
        id="success"
      >
        <div className="form-card">
          <h2>Registration Successful!</h2>
          <p className="subtitle">
            Your student account has been created successfully.
          </p>
          <button
            type="button"
            onClick={() => openDashboard('dashboard')}
          >
            Go to Student Dashboard
          </button>
        </div>
      </section>

      {/* APPLICATION PAGE */}
      <section
        className={`screen auth-screen ${currentPage !== 'application' ? 'hidden' : ''}`}
        id="application"
      >
        <div className="form-card">
          <h2>Job Application Form</h2>
          <p className="subtitle">Complete your application</p>

          <form id="applicationForm" onSubmit={handleApplication}>
            <label htmlFor="appName">Full Name</label>
            <input type="text" id="appName" placeholder="Full Name" required />

            <label htmlFor="appEmail">Email Address</label>
            <input type="email" id="appEmail" placeholder="Email Address" required />

            <label htmlFor="appPhone">Phone Number</label>
            <input type="tel" id="appPhone" placeholder="Phone Number" required />

            <label htmlFor="appQualification">Qualifications</label>
            <input
              type="text"
              id="appQualification"
              placeholder="Qualifications"
              required
            />

            <label htmlFor="appSkills">Skills</label>
            <input type="text" id="appSkills" placeholder="Skills" required />

            <label htmlFor="appCV">Upload CV (PDF)</label>
            <input
              type="file"
              id="appCV"
              accept=".pdf,application/pdf"
              required
            />

            <label htmlFor="appCertificates">Upload Certificates (PDF)</label>
            <input
              type="file"
              id="appCertificates"
              accept=".pdf,application/pdf"
              multiple
            />

            <label htmlFor="coverLetter">Cover Letter</label>
            <textarea
              id="coverLetter"
              placeholder="Write your cover letter here..."
              required
            />

            <button type="submit">Apply Now</button>
          </form>
        </div>
      </section>

      {/* STUDENT DASHBOARD */}
      <section
        className={`screen student-dashboard-screen ${currentPage !== 'studentDashboard' ? 'hidden' : ''}`}
        id="studentDashboard"
      >
        <div className="dashboard-layout">
          <aside className="dashboard-sidebar">
            <div className="sidebar-brand">
              <div className="brand-mark">AI</div>
              <div>
                <h2>CareerMatch</h2>
                <span>STUDENT PORTAL</span>
              </div>
            </div>

            <div className="sidebar-label">WORKSPACE</div>
            <nav className="dashboard-navigation" aria-label="Student dashboard">
              <button
                type="button"
                className={dashboardTab === 'dashboard' ? 'dashboard-nav-active' : ''}
                onClick={() => setDashboardTab('dashboard')}
              >
                <span className="nav-icon">⌂</span><span>Dashboard</span>
              </button>
              <button
                type="button"
                className={dashboardTab === 'profile' || dashboardTab === 'editProfile' ? 'dashboard-nav-active' : ''}
                onClick={() => setDashboardTab('profile')}
              >
                <span className="nav-icon">♙</span><span>My Profile</span>
              </button>
              <button
                type="button"
                className={dashboardTab === 'recommendations' ? 'dashboard-nav-active' : ''}
                onClick={() => setDashboardTab('recommendations')}
              >
                <span className="nav-icon">✧</span><span>AI Recommendations</span>
              </button>
              <button
                type="button"
                className={dashboardTab === 'opportunities' ? 'dashboard-nav-active' : ''}
                onClick={() => setDashboardTab('opportunities')}
              >
                <span className="nav-icon">⌕</span><span>Find Opportunities</span>
              </button>
              <button
                type="button"
                className={dashboardTab === 'applications' ? 'dashboard-nav-active' : ''}
                onClick={() => setDashboardTab('applications')}
              >
                <span className="nav-icon">▤</span><span>My Applications</span>
              </button>
              <button
                type="button"
                className={dashboardTab === 'saved' ? 'dashboard-nav-active' : ''}
                onClick={() => setDashboardTab('saved')}
              >
                <span className="nav-icon">♡</span><span>Saved Opportunities</span>
              </button>
            </nav>

            <div className="sidebar-help-card">
              <div className="help-icon">?</div>
              <strong>Need assistance?</strong>
              <p>Keep your profile updated to get more relevant opportunities.</p>
            </div>

            <div className="sidebar-user">
              <div className="sidebar-avatar">
                {(studentUser.fullname || 'S').charAt(0).toUpperCase()}
              </div>
              <div className="sidebar-user-info">
                <strong>{studentUser.fullname || 'Student'}</strong>
                <span>Student account</span>
              </div>
            </div>
          </aside>

          <div className="dashboard-main">
            <header className="dashboard-topbar">
              <div className="topbar-title">
                <span>STUDENT WORKSPACE</span>
                <strong>{dashboardTab === 'dashboard' ? 'Overview' :
                  dashboardTab === 'profile' ? 'My Profile' :
                  dashboardTab === 'editProfile' ? 'Edit Profile' :
                  dashboardTab === 'recommendations' ? 'AI Recommendations' :
                  dashboardTab === 'opportunities' ? 'Find Opportunities' :
                  dashboardTab === 'applications' ? 'My Applications' :
                  dashboardTab === 'saved' ? 'Saved Opportunities' : 'Notifications'}</strong>
              </div>
              <div className="dashboard-header-actions">
                <button
                  className="notification-button"
                  type="button"
                  aria-label="Notifications"
                  onClick={() => setDashboardTab('notifications')}
                >
                  <span className="notification-icon">♧</span>
                  <span>Notifications</span>
                </button>
                <button className="logout-button" type="button" onClick={handleLogout}>
                  Log out
                </button>
              </div>
            </header>

            <main className="dashboard-container">
              {dashboardTab === 'dashboard' && (
                <section className="dashboard-hero">
                  <div>
                    <span className="hero-eyebrow">YOUR CAREER JOURNEY STARTS HERE</span>
                    <h1>Welcome back, {studentUser.fullname || 'Student'}!</h1>
                    <p>Discover opportunities that match your skills, qualifications, and career interests.</p>
                    <button type="button" onClick={() => setDashboardTab('opportunities')}>
                      Explore opportunities <span aria-hidden="true">→</span>
                    </button>
                  </div>
                  <div className="hero-decoration" aria-hidden="true">
                    <div className="hero-orbit orbit-one"></div>
                    <div className="hero-orbit orbit-two"></div>
                    <div className="hero-star">✦</div>
                  </div>
                </section>
              )}

              {renderDashboardContent()}
            </main>
          </div>
        </div>
      </section>
    </>
  )
}

export default App
