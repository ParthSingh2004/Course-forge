import React from 'react';
import { Trash2 } from 'lucide-react';
import MandatorySelect from '../ui/MandatorySelect';

// Isolated state logic for this component
const FILL_BLANK_TOKEN = /____/g;
const countFillBlankPlaceholders = (question = '') => {
    const matches = String(question).match(FILL_BLANK_TOKEN);
    return matches ? matches.length : 0;
};
const normalizeFillBlankAnswers = (question = '', answers = [], legacyAnswer = '') => {
    const explicitAnswerCount = Array.isArray(answers) ? answers.length : 0;
    const desiredCount = Math.max(explicitAnswerCount, countFillBlankPlaceholders(question), 1);
    const source = Array.isArray(answers) && answers.length > 0 ? answers : [legacyAnswer || ''];
    return Array.from({ length: desiredCount }, (_, index) => source[index] ?? '');
};

export default function FillBlankBlock({ block, onUpdate }) {
    const answers = normalizeFillBlankAnswers(block.question, block.answers, block.answer);

    const updateFillBlankQuestion = (question) => {
        const bracketRegex = /\[([^\]]+)\]/g;
        let extractedAnswers = [];
        let newQuestion = question;
        let match;
        
        while ((match = bracketRegex.exec(question)) !== null) {
            extractedAnswers.push(match[1]);
        }
        
        let nextAnswers = [...(block.answers || [])];
        
        if (extractedAnswers.length > 0) {
            newQuestion = question.replace(bracketRegex, '____');
            
            // Try to fill empty slots first, then append
            extractedAnswers.forEach(ans => {
                let filled = false;
                for (let i = 0; i < nextAnswers.length; i++) {
                    if (!nextAnswers[i]) {
                        nextAnswers[i] = ans;
                        filled = true;
                        break;
                    }
                }
                if (!filled) {
                    nextAnswers.push(ans);
                }
            });
        }
        
        nextAnswers = normalizeFillBlankAnswers(newQuestion, nextAnswers, block.answer);
        onUpdate(block.id, { question: newQuestion, answers: nextAnswers, answer: nextAnswers[0] || '' });
    };

    const updateFillBlankAnswer = (index, value) => {
        const nextAnswers = answers.map((answer, answerIndex) => (
            answerIndex === index ? value : answer
        ));
        onUpdate(block.id, { answers: nextAnswers, answer: nextAnswers[0] || '' });
    };

    const addFillBlankAnswer = () => {
        const nextAnswers = [...answers, ''];
        onUpdate(block.id, { answers: nextAnswers, answer: nextAnswers[0] || '' });
    };

    const removeFillBlankAnswer = (index) => {
        if (answers.length <= 1) return;
        const nextAnswers = answers.filter((_, answerIndex) => answerIndex !== index);
        onUpdate(block.id, { answers: nextAnswers, answer: nextAnswers[0] || '' });
    };

    return (
        <div className="cf-fitb-block">
            <div className="cf-assess-meta">
                <MandatorySelect
                    value={!!block.isMandatory}
                    onChange={(isMandatory) => onUpdate(block.id, { isMandatory })}
                    size="compact"
                />
                <button
                    onClick={() => onUpdate(block.id, { caseSensitive: !block.caseSensitive })}
                    style={{
                        padding: '0.25rem 0.625rem', borderRadius: 6, cursor: 'pointer',
                        fontSize: '0.6875rem', fontWeight: 600,
                        background: block.caseSensitive ? '#FFF0D4' : '#fff5f5',
                        color: block.caseSensitive ? '#92400E' : '#8b6060',
                        border: block.caseSensitive ? '1px solid #D97706' : '1px solid #EAD0D0',
                        transition: 'all 0.15s',
                    }}
                >
                    Aa {block.caseSensitive ? 'Case-Sensitive' : 'Case-Insensitive'}
                </button>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', marginLeft: 'auto' }}>
                    <span style={{ fontSize: '0.6875rem', fontWeight: 600, color: '#8b6060', whiteSpace: 'nowrap' }}>Marks:</span>
                    <input
                        type="number" min="1" step="1"
                        value={block.marks ?? 1}
                        onChange={(e) => onUpdate(block.id, { marks: Math.max(1, parseInt(e.target.value) || 1) })}
                        style={{
                            width: 52, padding: '0.2rem 0.4rem', borderRadius: 6, border: '1px solid #EAD0D0',
                            fontSize: '0.75rem', fontWeight: 700, color: '#8b1a1a', textAlign: 'center',
                            background: '#fff5f5', outline: 'none', fontFamily: 'Roboto',
                        }}
                    />
                </div>
            </div>
            <textarea
                className="cf-quiz-q-input"
                value={block.question}
                onChange={(e) => updateFillBlankQuestion(e.target.value)}
                placeholder="Enter the question or sentence..."
                rows={3}
                style={{ resize: 'vertical', minHeight: 84 }}
            />
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem', marginTop: '0.75rem' }}>
                <p className="cf-fitb-hint" style={{ marginBottom: 0 }}>
                    Type <code style={{background: '#f1f1f1', padding: '2px 4px', borderRadius: 3, color: '#8b1a1a', fontSize: '0.75rem'}}>[answer]</code> in the question to auto-create a blank, or add one below.
                </p>
                <button
                    type="button"
                    onClick={addFillBlankAnswer}
                    style={{ padding: '0.35rem 0.65rem', borderRadius: 6, border: '1px solid #EAD0D0', background: '#fff', color: '#8b1a1a', cursor: 'pointer', fontSize: '0.75rem', fontWeight: 600, whiteSpace: 'nowrap' }}
                >
                    + Add Blank
                </button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '0.75rem' }}>
                {answers.map((answer, index) => (
                    <div key={`${block.id}-answer-${index}`} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <input
                            className="cf-fitb-answer-input"
                            value={answer}
                            onChange={(e) => updateFillBlankAnswer(index, e.target.value)}
                            placeholder={`Answer for blank ${index + 1}`}
                            style={{ marginTop: 0 }}
                        />
                        <button
                            type="button"
                            onClick={() => removeFillBlankAnswer(index)}
                            disabled={answers.length <= 1}
                            style={{ background: 'transparent', color: answers.length <= 1 ? '#d4b4b4' : '#ef4444', border: 'none', cursor: answers.length <= 1 ? 'not-allowed' : 'pointer' }}
                            title={answers.length <= 1 ? 'At least one blank is required' : 'Remove blank'}
                        >
                            <Trash2 size={14} />
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
}
