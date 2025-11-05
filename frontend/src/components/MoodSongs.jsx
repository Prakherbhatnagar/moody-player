import React, { useRef, useState, useEffect } from 'react';

export default function MoodSongs({ songs }) {
  const list = Array.isArray(songs) ? songs : [];
  const audioRef = useRef(null);
  const [current, setCurrent] = useState(-1);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isVisible, setIsVisible] = useState(false);
  const [error, setError] = useState(null);
  const [lyrics, setLyrics] = useState([]); // [{ time: number (s), text: string }]
  const [currentLyricIdx, setCurrentLyricIdx] = useState(-1);
  const progressRef = useRef(null);

  useEffect(() => {
    setIsVisible(false);
    setTimeout(() => setIsVisible(true), 50);
  }, [songs]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const updateProgress = () => {
      if (audio.duration) {
        setProgress((audio.currentTime / audio.duration) * 100);
      }
      // Update current lyric index based on current time
      if (lyrics.length > 0) {
        const t = audio.currentTime || 0;
        let i = lyrics.findIndex((l, idx) => {
          const nextTime = lyrics[idx + 1]?.time ?? Number.POSITIVE_INFINITY;
          return t >= l.time && t < nextTime;
        });
        if (i === -1 && t >= (lyrics[lyrics.length - 1]?.time || 0)) {
          i = lyrics.length - 1;
        }
        if (i !== -1 && i !== currentLyricIdx) {
          setCurrentLyricIdx(i);
        }
      }
    };

    const updateDuration = () => {
      setDuration(audio.duration || 0);
    };

    const handleError = (e) => {
      console.error('Audio error:', e);
      console.error('Audio URL:', audio.src);
      console.error('Error code:', audio.error?.code);
      console.error('Error message:', audio.error?.message);
      
      let errorMsg = 'Failed to load audio';
      if (audio.error) {
        switch(audio.error.code) {
          case 1: errorMsg = 'MEDIA_ERR_ABORTED - Audio loading aborted'; break;
          case 2: errorMsg = 'MEDIA_ERR_NETWORK - Network error'; break;
          case 3: errorMsg = 'MEDIA_ERR_DECODE - Audio format not supported'; break;
          case 4: errorMsg = 'MEDIA_ERR_SRC_NOT_SUPPORTED - Audio URL not supported. Please use direct audio file links (.mp3, .wav, etc.)'; break;
          default: errorMsg = `Audio error: ${audio.error.message || 'Unknown error'}`;
        }
      }
      setError(errorMsg);
      setPlaying(false);
    };

    const handleCanPlay = () => {
      setError(null);
    };

    audio.addEventListener('timeupdate', updateProgress);
    audio.addEventListener('loadedmetadata', updateDuration);
    audio.addEventListener('ended', () => setPlaying(false));
    audio.addEventListener('error', handleError);
    audio.addEventListener('canplay', handleCanPlay);

    return () => {
      audio.removeEventListener('timeupdate', updateProgress);
      audio.removeEventListener('loadedmetadata', updateDuration);
      audio.removeEventListener('ended', () => setPlaying(false));
      audio.removeEventListener('error', handleError);
      audio.removeEventListener('canplay', handleCanPlay);
    };
  }, [lyrics, currentLyricIdx]);

  // Parse LRC content into [{ time, text }]
  const parseLrc = (lrcText) => {
    const lines = (lrcText || '').split(/\r?\n/);
    const parsed = [];
    const timeTagRegex = /\[(\d{1,2}):(\d{2})(?:\.(\d{1,3}))?\]/g;
    for (const line of lines) {
      let match;
      const text = line.replace(timeTagRegex, '').trim();
      timeTagRegex.lastIndex = 0;
      while ((match = timeTagRegex.exec(line)) !== null) {
        const min = Number(match[1]);
        const sec = Number(match[2]);
        const msec = Number(match[3] || 0);
        const time = min * 60 + sec + msec / 1000;
        parsed.push({ time, text });
      }
    }
    parsed.sort((a, b) => a.time - b.time);
    return parsed;
  };

  // Load lyrics for current song if provided via url (song.lrc) or inline (song.lyrics)
  useEffect(() => {
    setLyrics([]);
    setCurrentLyricIdx(-1);
    const song = list[current];
    if (!song) return;
    const lrcUrl = song.lrc;
    const inlineLrc = song.lyrics; // allow inline lrc text
    if (inlineLrc && typeof inlineLrc === 'string') {
      setLyrics(parseLrc(inlineLrc));
    } else if (lrcUrl) {
      fetch(lrcUrl)
        .then((r) => (r.ok ? r.text() : Promise.reject(new Error('Failed to fetch lyrics'))))
        .then((text) => setLyrics(parseLrc(text)))
        .catch((err) => {
          console.warn('Lyrics load error:', err);
        });
    }
  }, [current, list]);

  const handlePlay = (idx) => {
    const a = audioRef.current;
    if (!a) return;

    // If clicking the same song that's currently selected
    if (current === idx) {
      if (playing) {
        // Currently playing -> pause
        a.pause();
        setPlaying(false);
      } else {
        // Currently paused -> resume without resetting src/currentTime
        a.play().catch((err) => {
          console.error('Resume play error:', err);
          setError(`Cannot resume audio: ${err.message || 'Unknown error'}`);
          setPlaying(false);
        });
        setPlaying(true);
      }
      return;
    }

    // Different song clicked -> start that song from the beginning
    const songUrl = list[idx]?.url || '';
    if (!songUrl) {
      setError('No audio URL provided for this song');
      return;
    }

    console.log('Attempting to play:', songUrl);
    setError(null);
    setCurrent(idx);
    if (a.src !== songUrl) {
      a.src = songUrl;
    }
    a.load();
    a.play().catch((err) => {
      console.error('Play error:', err);
      setError(`Cannot play audio: ${err.message || 'Unknown error'}. Make sure the URL is a direct link to an audio file (.mp3, .wav, etc.)`);
      setPlaying(false);
    });
    setPlaying(true);
  };

  const seekToLyric = (idxOffset) => {
    const a = audioRef.current;
    if (!a || lyrics.length === 0) return;
    let targetIdx = currentLyricIdx + idxOffset;
    if (currentLyricIdx === -1) {
      // If not yet in a line, choose first/last depending on direction
      targetIdx = idxOffset > 0 ? 0 : lyrics.length - 1;
    }
    targetIdx = Math.max(0, Math.min(lyrics.length - 1, targetIdx));
    const t = lyrics[targetIdx].time;
    a.currentTime = t;
    a.play().catch(() => {});
    setPlaying(true);
    setCurrentLyricIdx(targetIdx);
  };

  const formatTime = (seconds) => {
    if (!seconds || isNaN(seconds)) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Custom Audio Player */}
      {current >= 0 && list[current] && (
        <div style={{
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          borderRadius: '16px',
          padding: '1.5rem',
          marginBottom: '1.5rem',
          color: '#fff',
          animation: 'scaleIn 0.4s ease-out',
          boxShadow: '0 8px 24px rgba(102, 126, 234, 0.3)'
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '1rem',
            marginBottom: '1rem'
          }}>
            <div style={{
              width: '50px',
              height: '50px',
              borderRadius: '12px',
              background: 'rgba(255, 255, 255, 0.2)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1.5rem',
              animation: playing ? 'pulse 2s ease-in-out infinite' : 'none'
            }}>
              🎵
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{
                fontWeight: '700',
                fontSize: '1.1rem',
                marginBottom: '0.25rem',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap'
              }}>
                {list[current].title || 'Untitled'}
              </div>
              <div style={{
                fontSize: '0.875rem',
                opacity: 0.9
              }}>
                {list[current].artist || 'Unknown artist'}
              </div>
            </div>
          </div>

          {/* Progress Bar */}
          <div style={{
            width: '100%',
            height: '6px',
            background: 'rgba(255, 255, 255, 0.2)',
            borderRadius: '10px',
            overflow: 'hidden',
            marginBottom: '0.5rem',
            cursor: 'pointer'
          }}
          ref={progressRef}
          onClick={(e) => {
            const a = audioRef.current;
            if (!a || !duration) return;
            const rect = progressRef.current.getBoundingClientRect();
            const clickX = e.clientX - rect.left;
            const ratio = Math.max(0, Math.min(1, clickX / rect.width));
            a.currentTime = ratio * duration;
            setProgress(ratio * 100);
          }}
          title="Click to seek"
          >
            <div style={{
              height: '100%',
              width: `${progress}%`,
              background: '#fff',
              borderRadius: '10px',
              transition: 'width 0.3s ease-out'
            }} />
          </div>

          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: '0.75rem',
            opacity: 0.8
          }}>
            <span>{formatTime(audioRef.current?.currentTime || 0)}</span>
            <span>{formatTime(duration)}</span>
          </div>

          {/* Skip controls */}
          <div style={{
            display: 'flex',
            gap: '0.5rem',
            marginTop: '0.5rem',
            justifyContent: 'center'
          }}>
            <button
              onClick={() => {
                const a = audioRef.current;
                if (!a) return;
                a.currentTime = Math.max(0, (a.currentTime || 0) - 10);
                setPlaying(!a.paused);
              }}
              style={{
                padding: '0.4rem 0.75rem',
                borderRadius: '8px',
                border: 'none',
                background: 'rgba(255,255,255,0.2)',
                color: '#fff',
                cursor: 'pointer'
              }}
            >⏪ 10s</button>
            <button
              onClick={() => {
                const a = audioRef.current;
                if (!a) return;
                a.currentTime = Math.min(duration || a.duration || 0, (a.currentTime || 0) + 10);
                setPlaying(!a.paused);
              }}
              style={{
                padding: '0.4rem 0.75rem',
                borderRadius: '8px',
                border: 'none',
                background: 'rgba(255,255,255,0.2)',
                color: '#fff',
                cursor: 'pointer'
              }}
            >10s ⏩</button>
          </div>

          {/* Lyric controls and current line */}
          {lyrics.length > 0 && (
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.75rem',
              marginTop: '0.75rem'
            }}>
              <button
                onClick={() => seekToLyric(-1)}
                style={{
                  padding: '0.5rem 0.75rem',
                  borderRadius: '8px',
                  border: 'none',
                  background: 'rgba(255,255,255,0.2)',
                  color: '#fff',
                  cursor: 'pointer'
                }}
              >⏮ lyric</button>
              <div style={{
                flex: 1,
                textAlign: 'center',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                fontWeight: 600
              }}>
                {lyrics[currentLyricIdx]?.text || 'Lyrics loaded'}
              </div>
              <button
                onClick={() => seekToLyric(1)}
                style={{
                  padding: '0.5rem 0.75rem',
                  borderRadius: '8px',
                  border: 'none',
                  background: 'rgba(255,255,255,0.2)',
                  color: '#fff',
                  cursor: 'pointer'
                }}
              >lyric ⏭</button>
            </div>
          )}
          
          {error && (
            <div style={{
              marginTop: '1rem',
              padding: '0.75rem',
              background: 'rgba(255, 0, 0, 0.2)',
              borderRadius: '8px',
              fontSize: '0.875rem',
              border: '1px solid rgba(255, 0, 0, 0.3)'
            }}>
              ⚠️ {error}
              <div style={{
                marginTop: '0.5rem',
                fontSize: '0.75rem',
                opacity: 0.9,
                wordBreak: 'break-all'
              }}>
                URL: {list[current]?.url || 'N/A'}
              </div>
            </div>
          )}
        </div>
      )}

      <audio ref={audioRef} crossOrigin="anonymous" />

      {/* Songs List */}
      <div style={{
        flex: 1,
        overflowY: 'auto',
        paddingRight: '0.5rem'
      }}>
        {list.length === 0 ? (
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            height: '100%',
            padding: '3rem 1rem',
            animation: 'fadeIn 0.5s ease-out'
          }}>
            <div style={{
              fontSize: '4rem',
              marginBottom: '1rem',
              animation: 'pulse 2s ease-in-out infinite'
            }}>
              🎵
            </div>
            <p style={{
              fontSize: '1.125rem',
              fontWeight: '600',
              color: 'var(--text-dark)',
              marginBottom: '0.5rem'
            }}>
              No songs available
            </p>
            <p style={{
              fontSize: '0.875rem',
              color: 'var(--text-light)',
              textAlign: 'center',
              maxWidth: '300px'
            }}>
              Detect your mood to discover songs that match your feelings
            </p>
          </div>
        ) : (
          <div style={{
            display: 'grid',
            gap: '0.75rem'
          }}>
            {list.map((s, idx) => (
              <div
                key={s.id ?? idx}
                className="song-item"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '1rem',
                  padding: '1rem',
                  background: current === idx 
                    ? 'linear-gradient(135deg, rgba(102, 126, 234, 0.1), rgba(118, 75, 162, 0.1))'
                    : '#fff',
                  border: current === idx 
                    ? '2px solid var(--primary)' 
                    : '2px solid #f7fafc',
                  borderRadius: '14px',
                  cursor: 'pointer',
                  opacity: isVisible ? 1 : 0,
                  transform: isVisible ? 'translateY(0)' : 'translateY(10px)',
                  transition: 'all 0.3s ease-out',
                  transitionDelay: `${idx * 0.05}s`,
                  animation: current === idx ? 'pulse 2s ease-in-out infinite' : 'none'
                }}
                onClick={() => handlePlay(idx)}
              >
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handlePlay(idx);
                  }}
                  style={{
                    width: '52px',
                    height: '52px',
                    borderRadius: '50%',
                    border: 'none',
                    background: current === idx 
                      ? 'linear-gradient(135deg, var(--primary), var(--secondary))'
                      : 'linear-gradient(135deg, #f7fafc, #edf2f7)',
                    color: current === idx ? '#fff' : 'var(--text-dark)',
                    fontSize: '1.25rem',
                    flexShrink: 0,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: current === idx 
                      ? '0 4px 12px rgba(102, 126, 234, 0.4)'
                      : '0 2px 8px rgba(0, 0, 0, 0.05)',
                    transition: 'var(--transition)'
                  }}
                >
                  {current === idx && playing ? '⏸' : '▶'}
                </button>
                
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{
                    fontWeight: '600',
                    color: 'var(--text-dark)',
                    marginBottom: '0.25rem',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                    fontSize: '0.95rem'
                  }}>
                    {s.title || 'Untitled'}
                  </div>
                  <div style={{
                    fontSize: '0.8rem',
                    color: 'var(--text-light)',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap'
                  }}>
                    {s.artist || 'Unknown artist'}
                  </div>
                </div>

                {current === idx && (
                  <div style={{
                    width: '8px',
                    height: '8px',
                    borderRadius: '50%',
                    background: 'var(--primary)',
                    animation: 'pulse 1.5s ease-in-out infinite'
                  }} />
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
