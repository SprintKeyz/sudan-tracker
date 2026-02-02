'use client';
import { useState, useEffect } from 'react';

type Data = { [key: string]: number };

export default function AdminPage() {
  const [secret, setSecret] = useState('');
  const [isAuth, setIsAuth] = useState(false);
  const [data, setData] = useState<Data | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // 1. New Login Handler
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!secret) return;
    
    setIsLoading(true);
    try {
      // We "test" the password by trying to GET the data with it
      // Note: If your GET route doesn't require a secret, we can use a dummy POST
      const res = await fetch(`/api/tracker?secret=${encodeURIComponent(secret)}`, { 
        cache: 'no-store' 
      });

      if (res.status === 401) {
        alert("Invalid Secret Key");
        setSecret('');
      } else if (res.ok) {
        setIsAuth(true);
      } else {
        alert("Server error. Check Vercel logs.");
      }
    } catch (err) {
      alert("Connection failed.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (!isAuth) return;
    const fetchIt = () => fetch('/api/tracker').then(r => r.json()).then(setData);
    fetchIt();
    const inv = setInterval(fetchIt, 5000);
    return () => clearInterval(inv);
  }, [isAuth]);

  const update = async (category: string, change: number) => {
    if (change !== -999) {
      setData(prev => prev ? { ...prev, [category]: Math.max(0, prev[category] + change) } : null);
    }
    
    const res = await fetch('/api/tracker', {
      method: 'POST',
      body: JSON.stringify({ category, change, secret }),
    });

    if (res.status === 401) {
      alert("Session expired or invalid key. Please reload.");
      setIsAuth(false);
    }
  };

  const handleReset = () => {
    if (confirm("Are you sure you want to reset all counts to zero?")) {
      // Fixed the typo here to match your updated storage.ts
      update("Seahawks", -999); 
    }
  };

  if (!isAuth) {
    return (
      <div style={{ minHeight: '100vh', backgroundColor: '#000', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '20px', color: '#fff', fontFamily: 'sans-serif' }}>
        <form onSubmit={handleLogin} style={{ width: '100%', maxWidth: '320px', textAlign: 'center' }}>
          <h1 style={{ fontSize: '24px', fontWeight: '900', marginBottom: '20px', letterSpacing: '2px' }}>ADMIN LOGIN</h1>
          <input 
            type="password" 
            style={{ width: '100%', padding: '15px', borderRadius: '12px', border: '1px solid #333', backgroundColor: '#111', color: '#fff', fontSize: '18px', marginBottom: '20px', textAlign: 'center', outline: 'none' }}
            placeholder="Secret Key" 
            value={secret} 
            onChange={e => setSecret(e.target.value)}
            disabled={isLoading}
          />
          <button 
            type="submit"
            disabled={isLoading}
            style={{ 
              width: '100%', padding: '15px', borderRadius: '12px', border: 'none', 
              backgroundColor: isLoading ? '#444' : '#fff', 
              color: '#000', fontSize: '18px', fontWeight: '900', cursor: isLoading ? 'not-allowed' : 'pointer' 
            }}
          >
            {isLoading ? 'VERIFYING...' : 'UNLOCK'}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f4f4f7', padding: '20px', fontFamily: 'sans-serif', paddingBottom: '100px' }}>
      <div style={{ maxWidth: '450px', margin: '0 auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '20px 0' }}>
          <h2 style={{ fontSize: '18px', fontWeight: '900', color: '#888', textTransform: 'uppercase' }}>Remote Control</h2>
          <button onClick={() => { setIsAuth(false); setSecret(''); }} style={{ color: '#ff4444', background: 'none', border: 'none', fontWeight: 'bold', cursor: 'pointer' }}>LOGOUT</button>
        </div>

        {data && Object.keys(data).map(cat => (
          <div key={cat} style={{ backgroundColor: '#fff', borderRadius: '30px', padding: '30px', marginBottom: '20px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)' }}>
            <p style={{ textAlign: 'center', color: '#aaa', fontWeight: '900', fontSize: '12px', textTransform: 'uppercase', marginBottom: '15px', letterSpacing: '1px' }}>{cat}</p>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <button 
                onClick={() => update(cat, -1)} 
                style={{ width: '70px', height: '70px', backgroundColor: '#ffeff0', color: '#ff4444', borderRadius: '20px', border: '2px solid #ffdbde', fontSize: '30px', fontWeight: 'bold', cursor: 'pointer' }}
              >
                -
              </button>
              <span style={{ fontSize: '48px', fontWeight: '900', color: '#222' }}>{data[cat]}</span>
              <button 
                onClick={() => update(cat, 1)} 
                style={{ width: '70px', height: '70px', backgroundColor: '#ebffef', color: '#00c853', borderRadius: '20px', border: '2px solid #d1ffd9', fontSize: '30px', fontWeight: 'bold', cursor: 'pointer' }}
              >
                +
              </button>
            </div>
          </div>
        ))}

        <button 
          onClick={handleReset}
          style={{ width: '100%', marginTop: '40px', padding: '20px', borderRadius: '20px', backgroundColor: '#000', color: '#fff', fontWeight: 'bold', border: 'none', cursor: 'pointer' }}
        >
          RESET ALL DATA
        </button>
      </div>
    </div>
  );
}