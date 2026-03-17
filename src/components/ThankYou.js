import React from 'react';
import logo from '../assets/images/Team Intelligence Hub-logo.svg';
import surveyLogo from '../assets/images/newimages/team-surveyss-image.png';

const ThankYou = () => {
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      height: '100vh',
      backgroundColor: '#f5f5f5',
      padding: '20px'
    }}>
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '20px',
        marginBottom: '20px'
      }}>
        <img
          src={logo}
          alt="Team Intelligence Hub Logo"
          style={{
            maxWidth: '250px',
            maxHeight: '150px'
          }}
        />
        <img
          src={surveyLogo}
          alt="Survey Logo"
          style={{
            maxWidth: '200px',
            maxHeight: '120px'
          }}
        />
      </div>
      <h1 style={{
        fontSize: '2rem',
        color: '#333',
        textAlign: 'center',
        marginBottom: '10px'
      }}>
        Thank You!
      </h1>
      <p style={{
        fontSize: '1.2rem',
        color: '#666',
        textAlign: 'center'
      }}>
        Your form has been submitted successfully.
      </p>
    </div>
  );
};

export default ThankYou;