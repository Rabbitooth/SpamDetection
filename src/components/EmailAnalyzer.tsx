import { useState } from 'react';
import { analyzeEmail } from '../services/spamDetector';

export default function EmailAnalyzer() {
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [result, setResult] = useState<any>(null);

  const handleAnalyze = () => {
    if (!body.trim()) return;
    const analysis = analyzeEmail(subject, body);
    setResult(analysis);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">Email Spam Detector</h1>

        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <div className="mb-4">
            <label className="block text-sm font-medium mb-2">Subject</label>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Email subject"
              className="w-full px-3 py-2 border rounded"
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium mb-2">Email Body</label>
            <textarea
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Email content"
              rows={8}
              className="w-full px-3 py-2 border rounded"
            />
          </div>

          <button
            onClick={handleAnalyze}
            disabled={!body.trim()}
            className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 text-white py-2 px-4 rounded"
          >
            Analyze
          </button>
        </div>

        {result && (
          <div className="bg-white rounded-lg shadow p-6">
            <div className={`mb-4 p-4 rounded ${result.isSpam ? 'bg-red-100' : 'bg-green-100'}`}>
              <h2 className="text-xl font-bold">
                {result.isSpam ? 'SPAM' : 'NOT SPAM'}
              </h2>
              <p className="text-sm">Confidence: {(result.confidence * 100).toFixed(1)}%</p>
            </div>

            <div className="space-y-3">
              <div>
                <span className="font-medium">Suspicious words: </span>
                <span>{result.features.suspiciousWords.length}</span>
                {result.features.suspiciousWords.length > 0 && (
                  <div className="text-sm text-gray-600 mt-1">
                    {result.features.suspiciousWords.join(', ')}
                  </div>
                )}
              </div>
              <div>
                <span className="font-medium">Links: </span>
                <span>{result.features.linkCount}</span>
              </div>
              <div>
                <span className="font-medium">Caps usage: </span>
                <span>{result.features.capsPercentage}%</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
