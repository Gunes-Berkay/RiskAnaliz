import React, { useState, useEffect } from 'react';
import { ShieldAlert, Sun, Moon, User, Briefcase, ChevronDown, PlusCircle, Database, BookOpen, Layers } from 'lucide-react';
import axios from 'axios';

export default function Navbar({ activeTab, setActiveTab, currentUser, setCurrentUser, users = [], onNewProject }) {
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'light');
  const [dropdownOpen, setDropdownOpen] = useState(false);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  return (
    <nav className="glass-nav" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
      {/* 1. Sol Marka & Logo */}
      <div 
        style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer' }}
        onClick={() => setActiveTab('dashboard')}
      >
        <div style={{
          width: 44,
          height: 44,
          borderRadius: '12px',
          background: 'linear-gradient(135deg, var(--primary) 0%, #052c65 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'white',
          boxShadow: '0 4px 12px rgba(13, 110, 253, 0.3)'
        }}>
          <ShieldAlert size={24} />
        </div>
        <div>
          <h1 className="brand-font" style={{ fontSize: '1.3rem', fontWeight: 800, margin: 0, color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            ANTIGRAVITY <span style={{ color: 'var(--primary)' }}>RISKAI</span>
            <span style={{ fontSize: '0.7rem', background: 'var(--primary-light)', color: 'var(--primary)', padding: '2px 6px', borderRadius: '6px', fontWeight: 700 }}>V2 ENTERPRISE</span>
          </h1>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', margin: 0, fontWeight: 500 }}>
            Kurumsal 360° Çoklu Ajan (Multi-Agent) Risk Yönetişimi
          </p>
        </div>
      </div>

      {/* 2. Orta Menü Sekmeleri */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'var(--input-bg)', padding: '4px', borderRadius: '12px', border: '1px solid var(--card-border)' }}>
        <button
          onClick={() => setActiveTab('dashboard')}
          style={{
            padding: '0.5rem 1rem',
            borderRadius: '8px',
            border: 'none',
            background: activeTab === 'dashboard' ? 'var(--primary)' : 'transparent',
            color: activeTab === 'dashboard' ? 'white' : 'var(--text-main)',
            fontWeight: 600,
            fontSize: '0.85rem',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '0.4rem',
            transition: 'var(--transition)'
          }}
        >
          <Briefcase size={16} /> Projeler & Kütük
        </button>

        <button
          onClick={() => setActiveTab('ragDocs')}
          style={{
            padding: '0.5rem 1rem',
            borderRadius: '8px',
            border: 'none',
            background: activeTab === 'ragDocs' ? 'var(--primary)' : 'transparent',
            color: activeTab === 'ragDocs' ? 'white' : 'var(--text-main)',
            fontWeight: 600,
            fontSize: '0.85rem',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '0.4rem',
            transition: 'var(--transition)'
          }}
        >
          <BookOpen size={16} /> Kurumsal RAG Bilgi Bankası
        </button>

        <button
          onClick={() => setActiveTab('standards')}
          style={{
            padding: '0.5rem 1rem',
            borderRadius: '8px',
            border: 'none',
            background: activeTab === 'standards' ? 'var(--primary)' : 'transparent',
            color: activeTab === 'standards' ? 'white' : 'var(--text-main)',
            fontWeight: 600,
            fontSize: '0.85rem',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '0.4rem',
            transition: 'var(--transition)'
          }}
        >
          <Layers size={16} /> ISO / OWASP Standartları
        </button>
      </div>

      {/* 3. Sağ Taraf: Yeni Proje & Kullanıcı Seçici & Tema Toggle */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <button
          onClick={onNewProject}
          className="btn btn-primary pulse-glow"
          style={{ padding: '0.6rem 1.2rem', fontSize: '0.88rem' }}
        >
          <PlusCircle size={18} /> Yeni Risk Analizi Başlat
        </button>

        {/* Kullanıcı Seçici Dropdown */}
        <div style={{ position: 'relative' }}>
          <div
            onClick={() => setDropdownOpen(!dropdownOpen)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.6rem',
              padding: '0.4rem 0.8rem',
              background: 'var(--primary-light)',
              borderRadius: '10px',
              border: '1px solid var(--primary)',
              cursor: 'pointer',
              color: 'var(--primary)',
              fontWeight: 600,
              fontSize: '0.85rem'
            }}
          >
            <User size={18} />
            <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.1 }}>
              <span>{currentUser?.name || 'Caner Kapov'}</span>
              <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 400 }}>{currentUser?.department || 'Yazılım Departmanı'}</span>
            </div>
            <ChevronDown size={14} />
          </div>

          {dropdownOpen && (
            <div className="glass-card animate-fade-in" style={{
              position: 'absolute',
              right: 0,
              top: '120%',
              width: 250,
              padding: '0.75rem',
              zIndex: 2000,
              boxShadow: '0 15px 35px rgba(0,0,0,0.2)'
            }}>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.5rem', fontWeight: 600, textTransform: 'uppercase' }}>
                Kurumsal Profil Değiştir (Hafıza)
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                {users.map(u => (
                  <div
                    key={u.id}
                    onClick={() => {
                      setCurrentUser(u);
                      setDropdownOpen(false);
                    }}
                    style={{
                      padding: '0.5rem',
                      borderRadius: '8px',
                      background: currentUser?.id === u.id ? 'var(--primary)' : 'transparent',
                      color: currentUser?.id === u.id ? 'white' : 'var(--text-main)',
                      cursor: 'pointer',
                      fontSize: '0.85rem',
                      display: 'flex',
                      flexDirection: 'column',
                      transition: 'var(--transition)'
                    }}
                  >
                    <span style={{ fontWeight: 600 }}>{u.name}</span>
                    <span style={{ fontSize: '0.72rem', opacity: 0.8 }}>{u.department} — {u.role}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Tema Toggle Button */}
        <button
          onClick={toggleTheme}
          style={{
            width: 40,
            height: 40,
            borderRadius: '10px',
            border: '1px solid var(--card-border)',
            background: 'var(--card-bg)',
            color: 'var(--text-main)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            transition: 'var(--transition)'
          }}
          title="Aydınlık / Karanlık Mod Değiştir"
        >
          {theme === 'light' ? <Moon size={18} color="#0d6efd" /> : <Sun size={18} color="#fd7e14" />}
        </button>
      </div>
    </nav>
  );
}
