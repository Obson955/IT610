import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const JobSeekerDetailsPage = () => {
  const { id } = useParams();
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const [jobSeeker, setJobSeeker] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [contactMessage, setContactMessage] = useState('');
  const [messageSent, setMessageSent] = useState(false);

  useEffect(() => {
    const fetchJobSeekerDetails = async () => {
      try {
        setIsLoading(true);
        // This would be replaced with an actual API call
        // For now, we'll use placeholder data
        const placeholderJobSeeker = {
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
              position: 'Senior Developer',
              period: '2020 - Present',
              description: 'Led the development of a SaaS platform used by over 50,000 customers.'
            },
            {
              company: 'Digital Solutions LLC',
              position: 'Web Developer',
              period: '2017 - 2020',
              description: 'Developed and maintained client websites and web applications.'
            }
          ],
          portfolio: [
            {
              title: 'E-commerce Platform',
              description: 'A fully featured online store built with React, Node.js, and MongoDB.',
              image: 'https://via.placeholder.com/600x400',
              link: '#'
            },
            {
              title: 'Task Management App',
              description: 'A productivity app with real-time collaboration features.',
              image: 'https://via.placeholder.com/600x400',
              link: '#'
            },
            {
              title: 'Financial Dashboard',
              description: 'Interactive data visualization for financial metrics.',
              image: 'https://via.placeholder.com/600x400',
              link: '#'
            }
          ]
        };
        
        // Simulate API delay
        setTimeout(() => {
          setJobSeeker(placeholderJobSeeker);
          setIsLoading(false);
        }, 800);
      } catch (err) {
        console.error('Error fetching job seeker details:', err);
        setError('Failed to load job seeker details. Please try again later.');
        setIsLoading(false);
      }
    };
    
    fetchJobSeekerDetails();
  }, [id]);
  
  const handleContactClick = () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: `/job-seekers/${id}`, message: 'Please log in to contact this job seeker' } });
      return;
    }
    
    document.getElementById('contactForm').scrollIntoView({ behavior: 'smooth' });
  };
  
  const handleContactSubmit = (e) => {
    e.preventDefault();
    // In a real app, this would send a message through the API
    console.log('Sending message:', contactMessage);
    
    // Simulate API call
    setTimeout(() => {
      setMessageSent(true);
      setContactMessage('');
    }, 1000);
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
      <div className="container mx-auto px-4 py-8">
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded relative" role="alert">
          <span className="block sm:inline">{error}</span>
        </div>
      </div>
    );
  }
  
  return (
    <div className="bg-gray-50 min-h-screen">
      {/* Cover Image */}
      <div 
        className="h-64 w-full bg-cover bg-center"
        style={{ backgroundImage: `url(${jobSeeker.coverImage})` }}
      >
        <div className="bg-gradient-to-t from-black/50 to-transparent h-full w-full"></div>
      </div>
      
      <div className="container mx-auto px-4 py-8">
        <div className="bg-white rounded-lg shadow-sm -mt-20 relative">
          <div className="p-6">
            <div className="flex flex-col md:flex-row md:items-center">
              <div className="mb-4 md:mb-0 md:mr-6">
                <img 
                  src={jobSeeker.image} 
                  alt={jobSeeker.name} 
                  className="w-24 h-24 rounded-full border-4 border-white shadow-sm"
                />
              </div>
              
              <div className="flex-1">
                <div className="md:flex md:justify-between md:items-center">
                  <div>
                    <h1 className="text-2xl md:text-3xl font-bold text-gray-900">{jobSeeker.name}</h1>
                    <p className="text-lg text-gray-600">{jobSeeker.title}</p>
                    <div className="flex items-center mt-2">
                      <svg className="h-5 w-5 text-gray-500" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                      </svg>
                      <span className="ml-2 text-gray-500">{jobSeeker.location}</span>
                    </div>
                  </div>
                  
                  <div className="mt-4 md:mt-0 flex flex-col md:items-end">
                    <div className="text-2xl font-bold text-blue-600">${jobSeeker.hourlyRate}/hr</div>
                    <div className="flex items-center mt-1">
                      <div className="flex">
                        {[...Array(5)].map((_, i) => (
                          <svg 
                            key={i}
                            className={`h-5 w-5 ${i < Math.floor(jobSeeker.rating) ? 'text-yellow-400' : 'text-gray-300'}`}
                            fill="currentColor" 
                            viewBox="0 0 20 20"
                          >
                            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                          </svg>
                        ))}
                      </div>
                      <span className="ml-2 text-gray-600">{jobSeeker.rating} ({jobSeeker.reviews} reviews)</span>
                    </div>
                  </div>
                </div>
                
                <div className="mt-6 flex flex-col sm:flex-row sm:space-x-4">
                  <button 
                    onClick={handleContactClick}
                    className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-md transition w-full sm:w-auto mb-2 sm:mb-0"
                  >
                    Contact {jobSeeker.name}
                  </button>
                </div>
              </div>
            </div>
            
            {/* Tabs */}
            <div className="mt-8 border-b border-gray-200">
              <nav className="flex -mb-px">
                <button className="py-4 px-6 text-center border-b-2 border-blue-500 font-medium text-sm text-blue-600">
                  Profile
                </button>
              </nav>
            </div>
            
            {/* Profile Content */}
            <div className="mt-8">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {/* Main Content */}
                <div className="md:col-span-2 space-y-8">
                  {/* About */}
                  <section>
                    <h2 className="text-xl font-bold text-gray-900 mb-4">About</h2>
                    <div className="prose max-w-none">
                      <p>{jobSeeker.bio}</p>
                    </div>
                  </section>
                  
                  {/* Experience */}
                  <section>
                    <h2 className="text-xl font-bold text-gray-900 mb-4">Experience</h2>
                    <div className="space-y-6">
                      {jobSeeker.experience.map((exp, index) => (
                        <div key={index}>
                          <h3 className="text-lg font-medium text-gray-900">{exp.position}</h3>
                          <p className="text-gray-600">{exp.company} | {exp.period}</p>
                          <p className="mt-2 text-gray-700">{exp.description}</p>
                        </div>
                      ))}
                    </div>
                  </section>
                  
                  {/* Education */}
                  <section>
                    <h2 className="text-xl font-bold text-gray-900 mb-4">Education</h2>
                    <div className="space-y-4">
                      {jobSeeker.education.map((edu, index) => (
                        <div key={index}>
                          <h3 className="text-lg font-medium text-gray-900">{edu.degree}</h3>
                          <p className="text-gray-600">{edu.institution} | {edu.year}</p>
                        </div>
                      ))}
                    </div>
                  </section>
                  
                  {/* Portfolio */}
                  <section>
                    <h2 className="text-xl font-bold text-gray-900 mb-4">Portfolio</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {jobSeeker.portfolio.map((item, index) => (
                        <div key={index} className="bg-gray-50 rounded-lg overflow-hidden">
                          <img 
                            src={item.image} 
                            alt={item.title} 
                            className="w-full h-48 object-cover"
                          />
                          <div className="p-4">
                            <h3 className="text-lg font-medium text-gray-900">{item.title}</h3>
                            <p className="text-gray-700 text-sm mt-1">{item.description}</p>
                            <a 
                              href={item.link} 
                              className="text-blue-600 text-sm mt-2 inline-block hover:text-blue-800"
                            >
                              View Project
                            </a>
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>
                  
                  {/* Contact Form */}
                  <section id="contactForm" className="bg-blue-50 rounded-lg p-6">
                    <h2 className="text-xl font-bold text-gray-900 mb-4">Contact {jobSeeker.name}</h2>
                    
                    {messageSent ? (
                      <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded relative">
                        <p>Your message has been sent! {jobSeeker.name} will respond to you shortly.</p>
                      </div>
                    ) : (
                      <form onSubmit={handleContactSubmit}>
                        <div className="mb-4">
                          <label htmlFor="message" className="block text-gray-700 font-medium mb-2">Message</label>
                          <textarea
                            id="message"
                            rows="4"
                            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                            placeholder={`Introduce yourself to ${jobSeeker.name} and explain what you're looking for...`}
                            value={contactMessage}
                            onChange={(e) => setContactMessage(e.target.value)}
                            required
                          ></textarea>
                        </div>
                        <button
                          type="submit"
                          className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-md transition"
                        >
                          Send Message
                        </button>
                      </form>
                    )}
                  </section>
                </div>
                
                {/* Sidebar */}
                <div className="md:col-span-1">
                  <div className="bg-gray-50 rounded-lg p-6 sticky top-6">
                    <h3 className="text-lg font-medium text-gray-900 mb-4">Skills</h3>
                    <div className="flex flex-wrap gap-2">
                      {jobSeeker.skills.map((skill, index) => (
                        <span key={index} className="bg-white px-3 py-1 rounded-full border border-gray-200 text-sm">
                          {skill.name}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default JobSeekerDetailsPage;