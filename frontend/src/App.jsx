import { useState, useEffect } from 'react';
import FaceDetection from './components/FaceDetection';
import MoodSongs from './components/MoodSongs';

function App() {
  const [songs, setSongs] = useState([]);
  const [mood, setMood] = useState(null);
  const [loading, setLoading] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState('all');

  useEffect(() => {
    setIsVisible(true);
  }, []);

  const handleMoodDetected = async (detectedMood) => {
    setMood(detectedMood);
    setLoading(true);
    
    try {
      // Build URL with language filter if not 'all'
      let url = `/api/songs?mood=${detectedMood}`;
      if (selectedLanguage !== 'all') {
        url += `&language=${selectedLanguage}`;
      }
      
      const res = await fetch(url);
      const data = await res.json();
      setSongs(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Error fetching songs:', err);
      setSongs([]);
    } finally {
      setTimeout(() => setLoading(false), 300);
    }
  };

  const moodEmojis = {
    happy: '😊',
    sad: '😢',
    angry: '😠',
    surprised: '😲',
    neutral: '😐',
    disgusted: '🤢',
    fearful: '😨'
  };

  return (
    <div style={{
      minHeight: '100vh',
      opacity: isVisible ? 1 : 0,
      transform: isVisible ? 'translateY(0)' : 'translateY(20px)',
      transition: 'all 0.8s ease-out'
    }}>
      {/* Header */}
      <header style={{
        textAlign: 'center',
        marginBottom: '3rem',
        animation: 'fadeIn 1s ease-out'
      }}>
        <div style={{
          display: 'inline-block',
          background: 'rgba(255, 255, 255, 0.15)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          border: '1px solid rgba(255, 255, 255, 0.2)',
          borderRadius: '30px',
          padding: '1rem 2rem',
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)'
        }}>
          <h1 style={{
            fontSize: 'clamp(2rem, 5vw, 3.5rem)',
            fontWeight: '800',
            background: 'linear-gradient(135deg, #fff 0%, #f0f0f0 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
            marginBottom: '0.5rem',
            letterSpacing: '-1px'
          }}>
            🎵 Moody Player
          </h1>
          <p style={{
            fontSize: 'clamp(0.9rem, 2vw, 1.125rem)',
            color: 'rgba(255, 255, 255, 0.95)',
            fontWeight: '500',
            letterSpacing: '0.5px'
          }}>
            Hindi • Punjabi • English - AI-Powered Music
          </p>
        </div>
      </header>

      {/* Language Selector */}
      <div style={{
        maxWidth: '600px',
        margin: '0 auto 2rem',
        display: 'flex',
        gap: '1rem',
        justifyContent: 'center',
        flexWrap: 'wrap'
      }}>
        {[
          { value: 'all', label: '🌐 All Languages', emoji: '🌐' },
          { value: 'hindi', label: '🇮🇳 Hindi', emoji: '🇮🇳' },
          { value: 'punjabi', label: '🎵 Punjabi', emoji: '🎵' },
          { value: 'english', label: '🇺🇸 English', emoji: '🇺🇸' }
        ].map(lang => (
          <button
            key={lang.value}
            onClick={() => setSelectedLanguage(lang.value)}
            style={{
              padding: '0.75rem 1.5rem',
              background: selectedLanguage === lang.value
                ? 'linear-gradient(135deg, var(--primary), var(--secondary))'
                : 'rgba(255, 255, 255, 0.9)',
              color: selectedLanguage === lang.value ? '#fff' : 'var(--text-dark)',
              border: selectedLanguage === lang.value ? 'none' : '2px solid rgba(255, 255, 255, 0.3)',
              borderRadius: '12px',
              fontSize: '0.95rem',
              fontWeight: '600',
              cursor: 'pointer',
              boxShadow: selectedLanguage === lang.value
                ? '0 4px 15px rgba(102, 126, 234, 0.4)'
                : '0 2px 8px rgba(0, 0, 0, 0.1)',
              transition: 'all 0.3s ease'
            }}
          >
            {lang.label}
          </button>
        ))}
      </div>

      {/* Mood Badge - Floating */}
      {mood && (
        <div style={{
          position: 'fixed',
          top: '2rem',
          right: '2rem',
          zIndex: 1000,
          animation: 'scaleIn 0.5s ease-out'
        }}>
          <div style={{
            background: 'rgba(255, 255, 255, 0.95)',
            backdropFilter: 'blur(20px)',
            WebkitBackdropFilter: 'blur(20px)',
            padding: '1rem 1.5rem',
            borderRadius: '20px',
            boxShadow: '0 10px 30px rgba(0, 0, 0, 0.2)',
            border: '1px solid rgba(255, 255, 255, 0.3)',
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem'
          }}>
            <span style={{ fontSize: '2rem' }}>
              {moodEmojis[mood] || '😊'}
            </span>
            <div>
              <p style={{
                fontSize: '0.75rem',
                color: '#718096',
                fontWeight: '600',
                textTransform: 'uppercase',
                letterSpacing: '1px',
                marginBottom: '0.125rem'
              }}>
                Current Mood
              </p>
              <p style={{
                fontSize: '1.25rem',
                fontWeight: '700',
                color: '#2d3748',
                textTransform: 'capitalize'
              }}>
                {mood}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 400px), 1fr))',
        gap: '2rem',
        maxWidth: '1400px',
        margin: '0 auto'
      }}>
        {/* Detection Card */}
        <div style={{
          background: 'rgba(255, 255, 255, 0.95)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          borderRadius: 'var(--radius)',
          padding: '2rem',
          boxShadow: 'var(--shadow)',
          border: '1px solid rgba(255, 255, 255, 0.3)',
          animation: 'slideInLeft 0.8s ease-out',
          transition: 'var(--transition)'
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            marginBottom: '1.5rem'
          }}>
            <div style={{
              width: '40px',
              height: '40px',
              borderRadius: '12px',
              background: 'linear-gradient(135deg, var(--primary), var(--secondary))',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1.25rem'
            }}>
              🎭
            </div>
            <h2 style={{
              fontSize: '1.5rem',
              fontWeight: '700',
              color: 'var(--text-dark)',
              letterSpacing: '-0.5px'
            }}>
              Face Detection
            </h2>
          </div>
          <FaceDetection onMoodDetected={handleMoodDetected} />
        </div>

        {/* Songs Card */}
        <div style={{
          background: 'rgba(255, 255, 255, 0.95)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          borderRadius: 'var(--radius)',
          padding: '2rem',
          boxShadow: 'var(--shadow)',
          border: '1px solid rgba(255, 255, 255, 0.3)',
          animation: 'slideInRight 0.8s ease-out',
          transition: 'var(--transition)',
          maxHeight: '700px',
          display: 'flex',
          flexDirection: 'column'
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            marginBottom: '1.5rem'
          }}>
            <div style={{
              width: '40px',
              height: '40px',
              borderRadius: '12px',
              background: 'linear-gradient(135deg, var(--primary), var(--secondary))',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1.25rem'
            }}>
              🎶
            </div>
            <h2 style={{
              fontSize: '1.5rem',
              fontWeight: '700',
              color: 'var(--text-dark)',
              letterSpacing: '-0.5px'
            }}>
              Your Playlist
            </h2>
            {songs.length > 0 && (
              <span style={{
                marginLeft: 'auto',
                background: 'linear-gradient(135deg, var(--primary), var(--secondary))',
                color: '#fff',
                padding: '0.25rem 0.75rem',
                borderRadius: '20px',
                fontSize: '0.875rem',
                fontWeight: '600'
              }}>
                {songs.length} {songs.length === 1 ? 'song' : 'songs'}
              </span>
            )}
          </div>
          
          <div style={{ flex: 1, overflow: 'hidden' }}>
            {loading ? (
              <div style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                height: '100%',
                gap: '1rem'
              }}>
                <div style={{
                  width: '50px',
                  height: '50px',
                  border: '4px solid #e2e8f0',
                  borderTop: '4px solid var(--primary)',
                  borderRadius: '50%',
                  animation: 'spin 1s linear infinite'
                }} />
                <p style={{
                  color: 'var(--text-light)',
                  fontWeight: '500',
                  fontSize: '0.875rem'
                }}>
                  Loading {selectedLanguage !== 'all' ? selectedLanguage : 'multi-language'} playlist...
                </p>
              </div>
            ) : (
              <MoodSongs songs={songs} />
            )}
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer style={{
        textAlign: 'center',
        marginTop: '4rem',
        padding: '2rem',
        animation: 'fadeIn 1.5s ease-out'
      }}>
        <p style={{
          color: 'rgba(255, 255, 255, 0.8)',
          fontSize: '0.875rem',
          fontWeight: '500'
        }}>
          Powered by Face-API.js • Multi-Language Support • Made with ❤️
        </p>
      </footer>
    </div>
  );
}

export default App;
