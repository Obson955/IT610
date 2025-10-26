import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const FreelancerDetailsPage = () => {
  const { id } = useParams();
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const [freelancer, setFreelancer] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [contactMessage, setContactMessage] = useState('');
  const [messageSent, setMessageSent] = useState(false);

  useEffect(() => {
    const fetchFreelancerDetails = async () => {
      try {
        setIsLoading(true);
        // This would be replaced with an actual API call
        // For now, we'll use placeholder data
        const placeholderFreelancer = {
          id: parseInt(id),
          name: 'Alex Johnson',
          title: 'Full Stack Developer',
          image: 'https://via.placeholder.com/300x300',
          coverImage: 'https://via.placeholder.com/1200x300',
          location: 'San Francisco, CA',
          hourlyRate: 65,
          rating: 4.9,
          reviews: 42,
          bio: `I'm a passionate Full Stack Developer with over 7 years of experience building web and mobile applications. I specialize in JavaScript frameworks like React and Node.js, and have a strong background in database design and API development.`,
          skills: [
            { name: 'JavaScript', level: 'Expert' },
            { name: 'React', level: 'Expert' },
            { name: 'Node.js', level: 'Expert' },
            { name: 'MongoDB', level: 'Advanced' },
            { name: 'PostgreSQL', level: 'Advanced' },
            { name: 'TypeScript', level: 'Advanced' },
            { name: 'GraphQL', level: 'Intermediate' },
            { name: 'AWS', level: 'Intermediate' }
          ],
          education: [
            {
              institution: 'University of California, Berkeley',
              degree: 'B.S. Computer Science',
              year: '2016'
            }
          ],
          experience: [
            {
              company: 'TechStartup Inc.',
              position: 'Senior Full Stack Developer',
              period: '2019 - Present',
              description: 'Lead developer for the company\'s main SaaS product, managing both frontend and backend development.'
            },
            {
              company: 'WebSolutions LLC',
              position: 'Frontend Developer',
              period: '2016 - 2019',
              description: 'Developed responsive web applications using React and Redux, focusing on performance optimization and accessibility.'
            }
          ],
          portfolio: [
            {
              id: 1,
              title: 'E-commerce Platform',
              description: 'A full-featured e-commerce platform with product management, cart functionality, and payment processing.',
              image: 'https://via.placeholder.com/300x200',
              link: '#'
            },
            {
              id: 2,
              title: 'Task Management App',
              description: 'A collaborative task management application with real-time updates and team features.',
              image: 'https://via.placeholder.com/300x200',
              link: '#'
            },
            {
              id: 3,
              title: 'Healthcare Dashboard',
              description: 'An analytics dashboard for healthcare providers to monitor patient data and outcomes.',
              image: 'https://via.placeholder.com/300x200',
              link: '#'
            }
          ],
          languages: ['English (Native)', 'Spanish (Conversational)'],
          availability: 'Full-time',
          memberSince: 'January 2021',
          lastActive: '2 hours ago',
          completedJobs: 38,
          successRate: 95
        };
        
        // Simulate API delay
        setTimeout(() => {
          setFreelancer(placeholderFreelancer);
          setIsLoading(false);
        }, 800);
      } catch (err) {
        console.error('Error fetching freelancer details:', err);
        setError('Failed to load freelancer details. Please try again later.');
        setIsLoading(false);
      }
    };

    fetchFreelancerDetails();
  }, [id]);

  const handleContact = () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: `/freelancers/${id}`, message: 'Please log in to contact this freelancer' } });
      return;
    }

    // In a real implementation, this would send a message to the backend
    setMessageSent(true);
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="bg-red-50 border-l-4 border-red-500 p-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-red-500" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <p className="text-sm text-red-700">{error}</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gray-50 min-h-screen">
      {/* Cover Image */}
      <div 
        className="h-48 md:h-64 w-full bg-cover bg-center" 
        style={{ backgroundImage: `url(${freelancer.coverImage})` }}
      ></div>
      
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 -mt-16">
        <div className="relative">
          {/* Profile Header */}
          <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
            <div className="flex flex-col md:flex-row">
              <div className="flex-shrink-0 -mt-16 md:-mt-20 mb-4 md:mb-0 md:mr-6">
                <img 
                  src={freelancer.image} 
                  alt={freelancer.name} 
                  className="w-24 h-24 md:w-32 md:h-32 rounded-full border-4 border-white object-cover" 
                />
              </div>
              <div className="flex-1">
                <div className="flex flex-col md:flex-row md:items-center justify-between">
                  <div>
                    <h1 className="text-2xl md:text-3xl font-bold text-gray-900">{freelancer.name}</h1>
                    <p className="text-lg text-gray-600 mb-2">{freelancer.title}</p>
                    <div className="flex items-center text-sm text-gray-500 mb-4">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                      {freelancer.location}
                    </div>
                  </div>
                  <div className="mt-4 md:mt-0">
                    <div className="flex items-center mb-2">
                      <div className="flex items-center">
                        <svg className="w-4 h-4 text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
                          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                        </svg>
                        <span className="ml-1 text-gray-600">{freelancer.rating} ({freelancer.reviews} reviews)</span>
                      </div>
                    </div>
                    <div className="text-xl font-bold text-blue-600 mb-4">${freelancer.hourlyRate}/hr</div>
                    {!messageSent ? (
                      <button
                        onClick={handleContact}
                        className="w-full md:w-auto bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-6 rounded-lg transition"
                      >
                        Contact Me
                      </button>
                    ) : (
                      <div className="bg-green-100 text-green-800 px-4 py-2 rounded-lg text-center">
                        Message Sent
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Main Content */}
            <div className="lg:col-span-2">
              {/* About Section */}
              <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
                <h2 className="text-xl font-bold text-gray-900 mb-4">About Me</h2>
                <p className="text-gray-700 mb-4">{freelancer.bio}</p>
              </div>
              
              {/* Skills Section */}
              <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
                <h2 className="text-xl font-bold text-gray-900 mb-4">Skills</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {freelancer.skills.map((skill, index) => (
                    <div key={index} className="flex justify-between items-center">
                      <span className="text-gray-700">{skill.name}</span>
                      <span className="text-sm text-gray-500">{skill.level}</span>
                    </div>
                  ))}
                </div>
              </div>
              
              {/* Work Experience */}
              <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
                <h2 className="text-xl font-bold text-gray-900 mb-4">Work Experience</h2>
                <div className="space-y-6">
                  {freelancer.experience.map((exp, index) => (
                    <div key={index} className="border-l-2 border-gray-200 pl-4">
                      <h3 className="text-lg font-medium text-gray-900">{exp.position}</h3>
                      <div className="flex justify-between mb-1">
                        <span className="text-gray-600">{exp.company}</span>
                        <span className="text-sm text-gray-500">{exp.period}</span>
                      </div>
                      <p className="text-gray-700">{exp.description}</p>
                    </div>
                  ))}
                </div>
              </div>
              
              {/* Education */}
              <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
                <h2 className="text-xl font-bold text-gray-900 mb-4">Education</h2>
                <div className="space-y-4">
                  {freelancer.education.map((edu, index) => (
                    <div key={index} className="border-l-2 border-gray-200 pl-4">
                      <h3 className="text-lg font-medium text-gray-900">{edu.degree}</h3>
                      <div className="flex justify-between">
                        <span className="text-gray-600">{edu.institution}</span>
                        <span className="text-sm text-gray-500">{edu.year}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              
              {/* Portfolio */}
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-4">Portfolio</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {freelancer.portfolio.map(item => (
                    <div key={item.id} className="border border-gray-200 rounded-lg overflow-hidden">
                      <img 
                        src={item.image} 
                        alt={item.title} 
                        className="w-full h-40 object-cover" 
                      />
                      <div className="p-4">
                        <h3 className="text-lg font-medium text-gray-900 mb-1">{item.title}</h3>
                        <p className="text-sm text-gray-600 mb-2">{item.description}</p>
                        <a 
                          href={item.link} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                        >
                          View Project →
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            
            {/* Sidebar */}
            <div className="lg:col-span-1">
              {/* Contact Form */}
              {!messageSent && isAuthenticated && (
                <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
                  <h2 className="text-xl font-bold text-gray-900 mb-4">Contact {freelancer.name.split(' ')[0]}</h2>
                  <div className="mb-4">
                    <label htmlFor="message" className="block text-sm font-medium text-gray-700 mb-1">
                      Message
                    </label>
                    <textarea
                      id="message"
                      rows="4"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      placeholder={`Hi ${freelancer.name.split(' ')[0]}, I'm interested in working with you...`}
                      value={contactMessage}
                      onChange={(e) => setContactMessage(e.target.value)}
                    ></textarea>
                  </div>
                  <button
                    onClick={handleContact}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-6 rounded-lg transition"
                  >
                    Send Message
                  </button>
                </div>
              )}
              
              {/* Freelancer Details */}
              <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
                <h2 className="text-xl font-bold text-gray-900 mb-4">Details</h2>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Hourly Rate:</span>
                    <span className="font-medium">${freelancer.hourlyRate}/hr</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Availability:</span>
                    <span className="font-medium">{freelancer.availability}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Member Since:</span>
                    <span className="font-medium">{freelancer.memberSince}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Last Active:</span>
                    <span className="font-medium">{freelancer.lastActive}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Completed Jobs:</span>
                    <span className="font-medium">{freelancer.completedJobs}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Success Rate:</span>
                    <span className="font-medium">{freelancer.successRate}%</span>
                  </div>
                </div>
              </div>
              
              {/* Languages */}
              <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
                <h2 className="text-xl font-bold text-gray-900 mb-4">Languages</h2>
                <ul className="space-y-2">
                  {freelancer.languages.map((language, index) => (
                    <li key={index} className="text-gray-700">{language}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FreelancerDetailsPage;
