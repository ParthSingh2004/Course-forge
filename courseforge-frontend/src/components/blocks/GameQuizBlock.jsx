import React from 'react';
import { Trash2, Plus, Gamepad2, Upload, X } from 'lucide-react';
import MandatorySelect from '../ui/MandatorySelect';

const DEFAULT_AVATAR_SVG = "data:image/svg+xml;base64," + btoa('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100"><rect x="10" y="10" width="80" height="80" rx="15" fill="#6366f1" /><circle cx="35" cy="40" r="10" fill="white" /><circle cx="65" cy="40" r="10" fill="white" /><circle cx="35" cy="40" r="4" fill="#1e1b4b" /><circle cx="65" cy="40" r="4" fill="#1e1b4b" /><rect x="35" y="65" width="30" height="8" rx="4" fill="white" /><rect x="20" y="20" width="8" height="8" fill="#818cf8" /><rect x="72" y="20" width="8" height="8" fill="#818cf8" /></svg>');

const DEFAULT_BACKGROUND_SVG = "data:image/svg+xml;base64," + btoa('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" width="320" height="180"><defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#1e1b4b" /><stop offset="100%" stop-color="#4f46e5" /></linearGradient></defs><rect width="320" height="180" fill="url(#bg)" /><circle cx="260" cy="50" r="15" fill="#ffedd5" opacity="0.9" /><path d="M 0 180 L 80 100 L 160 150 L 240 90 L 320 180 Z" fill="#4338ca" opacity="0.7" /><path d="M 0 180 L 120 120 L 200 160 L 280 110 L 320 180 Z" fill="#3730a3" opacity="0.9" /></svg>');

const DEFAULT_BOX_SVG = "data:image/svg+xml;base64," + btoa('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100"><rect x="5" y="5" width="90" height="90" rx="10" fill="#fbbf24" stroke="#d97706" stroke-width="6" /><text x="50" y="70" font-family="sans-serif" font-size="62" font-weight="bold" fill="#d97706" text-anchor="middle">?</text></svg>');

export default function GameQuizBlock({ block, onUpdate }) {
    const handleAddQuestion = () => {
        const newQuestions = [...(block.questions || []), { question: '', options: ['', ''], correctAnswer: 0 }];
        onUpdate(block.id, { questions: newQuestions });
    };

    const handleUpdateQuestion = (qIndex, key, value) => {
        const newQuestions = [...block.questions];
        newQuestions[qIndex] = { ...newQuestions[qIndex], [key]: value };
        onUpdate(block.id, { questions: newQuestions });
    };

    const handleDeleteQuestion = (qIndex) => {
        const newQuestions = block.questions.filter((_, i) => i !== qIndex);
        onUpdate(block.id, { questions: newQuestions });
    };

    const handleUpdateOption = (qIndex, optIndex, value) => {
        const newQuestions = [...block.questions];
        const newOptions = [...newQuestions[qIndex].options];
        newOptions[optIndex] = value;
        newQuestions[qIndex].options = newOptions;
        onUpdate(block.id, { questions: newQuestions });
    };

    const handleAddOption = (qIndex) => {
        const newQuestions = [...block.questions];
        newQuestions[qIndex].options.push('');
        onUpdate(block.id, { questions: newQuestions });
    };

    const handleDeleteOption = (qIndex, optIndex) => {
        const newQuestions = [...block.questions];
        if (newQuestions[qIndex].options.length <= 2) return;
        
        newQuestions[qIndex].options = newQuestions[qIndex].options.filter((_, i) => i !== optIndex);
        if (newQuestions[qIndex].correctAnswer === optIndex) {
            newQuestions[qIndex].correctAnswer = 0;
        } else if (newQuestions[qIndex].correctAnswer > optIndex) {
            newQuestions[qIndex].correctAnswer -= 1;
        }
        onUpdate(block.id, { questions: newQuestions });
    };

    const handleImageUpload = (e, key) => {
        if (e.target.files?.[0]) {
            const reader = new FileReader();
            reader.onloadend = () => onUpdate(block.id, { [key]: reader.result });
            reader.readAsDataURL(e.target.files[0]);
        }
    };

    const questions = block.questions || [];

    return (
        <div className="cf-game-quiz-block" style={{ border: '1px solid #e2e8f0', borderRadius: '8px', padding: '1rem', backgroundColor: '#f8fafc' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', borderBottom: '1px solid #e2e8f0', paddingBottom: '0.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#334155', fontWeight: 600 }}>
                    <Gamepad2 size={18} />
                    <span>2D Platformer Game Quiz</span>
                </div>
                <MandatorySelect
                    value={!!block.mandatory}
                    onChange={(mandatory) => onUpdate(block.id, { mandatory })}
                    size="compact"
                />
            </div>

            {/* Game Assets Section */}
            <div style={{
                background: '#ffffff',
                border: '1px solid #e2e8f0',
                borderRadius: '8px',
                padding: '1.25rem',
                marginBottom: '1.5rem',
                boxShadow: '0 1px 3px rgba(0,0,0,0.05)'
            }}>
                <div style={{ fontSize: '0.85rem', fontWeight: 600, color: '#475569', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <span>🎮 Game Visual Assets</span>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1.25rem' }}>
                    {/* Player Avatar Column */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                        <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#64748b' }}>Player Avatar Sprite</span>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                            <div style={{
                                width: '70px',
                                height: '70px',
                                borderRadius: '8px',
                                border: '1px solid #e2e8f0',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                background: '#f8fafc',
                                overflow: 'hidden',
                                flexShrink: 0
                            }}>
                                <img
                                    src={block.avatar || DEFAULT_AVATAR_SVG}
                                    alt="Avatar Preview"
                                    style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                                />
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                                <label style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '6px',
                                    background: '#ffffff',
                                    border: '1px solid #cbd5e1',
                                    borderRadius: '6px',
                                    padding: '6px 10px',
                                    cursor: 'pointer',
                                    color: '#475569',
                                    fontSize: '0.72rem',
                                    fontWeight: 500,
                                    transition: 'all 0.15s'
                                }}
                                onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = '#f1f5f9'; e.currentTarget.style.borderColor = '#94a3b8'; }}
                                onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = '#ffffff'; e.currentTarget.style.borderColor = '#cbd5e1'; }}
                                >
                                    <Upload size={12} />
                                    Upload Avatar
                                    <input
                                        type="file"
                                        accept="image/*"
                                        style={{ display: 'none' }}
                                        onChange={(e) => handleImageUpload(e, 'avatar')}
                                    />
                                </label>
                                {block.avatar && (
                                    <button
                                        type="button"
                                        onClick={() => onUpdate(block.id, { avatar: null })}
                                        style={{
                                            display: 'inline-flex',
                                            alignItems: 'center',
                                            gap: '4px',
                                            background: 'transparent',
                                            border: 'none',
                                            color: '#ef4444',
                                            cursor: 'pointer',
                                            fontSize: '0.7rem',
                                            fontWeight: 500,
                                            padding: 0,
                                            textAlign: 'left'
                                        }}
                                    >
                                        <X size={12} /> Remove
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Level Background Column */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                        <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#64748b' }}>Game Background Sky</span>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                            <div style={{
                                width: '70px',
                                height: '70px',
                                borderRadius: '8px',
                                border: '1px solid #e2e8f0',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                background: '#f8fafc',
                                overflow: 'hidden',
                                flexShrink: 0
                            }}>
                                <img
                                    src={block.gameBackground || DEFAULT_BACKGROUND_SVG}
                                    alt="Background Preview"
                                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                />
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                                <label style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '6px',
                                    background: '#ffffff',
                                    border: '1px solid #cbd5e1',
                                    borderRadius: '6px',
                                    padding: '6px 10px',
                                    cursor: 'pointer',
                                    color: '#475569',
                                    fontSize: '0.72rem',
                                    fontWeight: 500,
                                    transition: 'all 0.15s'
                                }}
                                onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = '#f1f5f9'; e.currentTarget.style.borderColor = '#94a3b8'; }}
                                onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = '#ffffff'; e.currentTarget.style.borderColor = '#cbd5e1'; }}
                                >
                                    <Upload size={12} />
                                    Upload BG
                                    <input
                                        type="file"
                                        accept="image/*"
                                        style={{ display: 'none' }}
                                        onChange={(e) => handleImageUpload(e, 'gameBackground')}
                                    />
                                </label>
                                {block.gameBackground && (
                                    <button
                                        type="button"
                                        onClick={() => onUpdate(block.id, { gameBackground: null })}
                                        style={{
                                            display: 'inline-flex',
                                            alignItems: 'center',
                                            gap: '4px',
                                            background: 'transparent',
                                            border: 'none',
                                            color: '#ef4444',
                                            cursor: 'pointer',
                                            fontSize: '0.7rem',
                                            fontWeight: 500,
                                            padding: 0,
                                            textAlign: 'left'
                                        }}
                                    >
                                        <X size={12} /> Remove
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Option Box Icon Column */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                        <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#64748b' }}>Option Box Icon</span>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                            <div style={{
                                width: '70px',
                                height: '70px',
                                borderRadius: '8px',
                                border: '1px solid #e2e8f0',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                background: '#f8fafc',
                                overflow: 'hidden',
                                flexShrink: 0
                            }}>
                                <img
                                    src={block.boxIcon || DEFAULT_BOX_SVG}
                                    alt="Box Icon Preview"
                                    style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                                />
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                                <label style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '6px',
                                    background: '#ffffff',
                                    border: '1px solid #cbd5e1',
                                    borderRadius: '6px',
                                    padding: '6px 10px',
                                    cursor: 'pointer',
                                    color: '#475569',
                                    fontSize: '0.72rem',
                                    fontWeight: 500,
                                    transition: 'all 0.15s'
                                }}
                                onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = '#f1f5f9'; e.currentTarget.style.borderColor = '#94a3b8'; }}
                                onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = '#ffffff'; e.currentTarget.style.borderColor = '#cbd5e1'; }}
                                >
                                    <Upload size={12} />
                                    Upload Icon
                                    <input
                                        type="file"
                                        accept="image/*"
                                        style={{ display: 'none' }}
                                        onChange={(e) => handleImageUpload(e, 'boxIcon')}
                                    />
                                </label>
                                {block.boxIcon && (
                                    <button
                                        type="button"
                                        onClick={() => onUpdate(block.id, { boxIcon: null })}
                                        style={{
                                            display: 'inline-flex',
                                            alignItems: 'center',
                                            gap: '4px',
                                            background: 'transparent',
                                            border: 'none',
                                            color: '#ef4444',
                                            cursor: 'pointer',
                                            fontSize: '0.7rem',
                                            fontWeight: 500,
                                            padding: 0,
                                            textAlign: 'left'
                                        }}
                                    >
                                        <X size={12} /> Remove
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Game Settings Section */}
            <div style={{
                background: '#ffffff',
                border: '1px solid #e2e8f0',
                borderRadius: '8px',
                padding: '1.25rem',
                marginBottom: '1.5rem',
                boxShadow: '0 1px 3px rgba(0,0,0,0.05)'
            }}>
                <div style={{ fontSize: '0.85rem', fontWeight: 600, color: '#475569', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <span>⏱ Game Settings</span>
                </div>
                <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', width: '100%' }}>
                        <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#64748b' }}>Time Limit (Seconds)</span>
                        <input
                            type="number"
                            min="0"
                            placeholder="e.g. 60 (0 for no limit)"
                            style={{
                                padding: '0.4rem 0.6rem',
                                border: '1px solid #cbd5e1',
                                borderRadius: '6px',
                                fontSize: '0.875rem',
                                width: '220px',
                                boxSizing: 'border-box'
                            }}
                            value={block.timer || ''}
                            onChange={(e) => {
                                const val = parseInt(e.target.value, 10);
                                onUpdate(block.id, { timer: isNaN(val) ? 0 : val });
                            }}
                        />
                        <span style={{ fontSize: '0.65rem', color: '#94a3b8' }}>Set to 0 or leave empty to disable the level countdown timer.</span>
                    </div>
                </div>
            </div>

            {questions.map((q, qIndex) => (
                <div key={qIndex} style={{ marginBottom: '1.5rem', padding: '1rem', backgroundColor: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '6px', position: 'relative' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                        <span style={{ fontWeight: 600, fontSize: '0.85rem', color: '#475569' }}>Zone {qIndex + 1} Question</span>
                        <button
                            type="button"
                            onClick={() => handleDeleteQuestion(qIndex)}
                            style={{ background: 'transparent', border: 'none', color: '#ef4444', cursor: 'pointer' }}
                            title="Delete question"
                        >
                            <Trash2 size={14} />
                        </button>
                    </div>

                    <textarea
                        style={{ width: '100%', padding: '0.5rem', border: '1px solid #cbd5e1', borderRadius: '4px', marginBottom: '1rem', resize: 'vertical', minHeight: '60px', fontFamily: 'inherit', fontSize: '0.875rem', boxSizing: 'border-box' }}
                        value={q.question}
                        onChange={(e) => handleUpdateQuestion(qIndex, 'question', e.target.value)}
                        placeholder="e.g. Method for charitable donations"
                    />

                    <div style={{ marginBottom: '0.5rem', fontSize: '0.8rem', color: '#64748b' }}>Answer Blocks (Select correct one):</div>
                    
                    {q.options.map((opt, optIndex) => (
                        <div key={optIndex} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                            <input
                                type="radio"
                                name={`game-quiz-${block.id}-q-${qIndex}`}
                                checked={q.correctAnswer === optIndex}
                                onChange={() => handleUpdateQuestion(qIndex, 'correctAnswer', optIndex)}
                            />
                            <input
                                style={{ flex: 1, padding: '0.4rem', border: '1px solid #e2e8f0', borderRadius: '4px', fontSize: '0.875rem' }}
                                value={opt}
                                placeholder={`Block text ${optIndex + 1}`}
                                onChange={(e) => handleUpdateOption(qIndex, optIndex, e.target.value)}
                            />
                            <button
                                type="button"
                                onClick={() => handleDeleteOption(qIndex, optIndex)}
                                disabled={q.options.length <= 2}
                                style={{ background: 'transparent', border: 'none', color: q.options.length <= 2 ? '#cbd5e1' : '#ef4444', cursor: q.options.length <= 2 ? 'not-allowed' : 'pointer' }}
                            >
                                <Trash2 size={14} />
                            </button>
                        </div>
                    ))}
                    <button
                        type="button"
                        onClick={() => handleAddOption(qIndex)}
                        style={{ background: 'transparent', border: '1px dashed #cbd5e1', color: '#64748b', padding: '0.25rem 0.5rem', borderRadius: '4px', cursor: 'pointer', fontSize: '0.75rem', marginTop: '0.25rem' }}
                    >
                        + Add Block
                    </button>
                </div>
            ))}

            <button
                type="button"
                onClick={handleAddQuestion}
                style={{ width: '100%', padding: '0.75rem', background: '#f1f5f9', border: '1px dashed #94a3b8', borderRadius: '6px', color: '#475569', fontWeight: 500, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}
            >
                <Plus size={16} />
                Add New Zone / Question
            </button>
        </div>
    );
}
