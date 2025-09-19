import React, { useEffect, useState } from 'react';

const API = import.meta.env.VITE_API_BASE || 'http://localhost:4000';

// Shimmer Loading Component
const ShimmerCard = () => (
  <div className="p-4 border border-gray-200 rounded-lg bg-white">
    <div className="shimmer h-5 w-3/5 mb-3 rounded"></div>
    <div className="shimmer h-3.5 w-full mb-2 rounded"></div>
    <div className="shimmer h-3.5 w-2/5 rounded"></div>
  </div>
);

const ShimmerButton = () => (
  <div className="p-3 rounded">
    <div className="shimmer h-6 w-24 rounded"></div>
  </div>
);

function App() {
  const [bots, setBots] = useState([]);
  const [selected, setSelected] = useState(null);
  const [name, setName] = useState('Receptionist Bot');
  const [firstMessage, setFirstMessage] = useState('Hello, this is the reception desk. How may I help you?');
  const [prompt, setPrompt] = useState('You are the company receptionist.');
  const [calls, setCalls] = useState([]);
  const [botIdForCalls, setBotIdForCalls] = useState('');
  const [serverConnected, setServerConnected] = useState(true);
  const [loading, setLoading] = useState({
    bots: false,
    calls: false,
    creating: false,
    updating: false,
    deleting: false
  });

  async function refreshBots() {
    setLoading(prev => ({ ...prev, bots: true }));
    try {
      const r = await fetch(`${API}/api/bots`);
      if (!r.ok) {
        throw new Error(`Server responded with ${r.status}`);
      }
      const data = await r.json();
      setBots(Array.isArray(data) ? data : data.bots || data.items || []);
      setServerConnected(true);
    } catch (error) {
      console.error('Error loading bots:', error);
      setServerConnected(false);
    } finally {
      setLoading(prev => ({ ...prev, bots: false }));
    }
  }

  async function createBot() {
    setLoading(prev => ({ ...prev, creating: true }));
    try {
      const payload = { name, first_message: firstMessage, prompt };
      const r = await fetch(`${API}/api/bots`, { 
        method: 'POST', 
        headers: { 'Content-Type': 'application/json' }, 
        body: JSON.stringify(payload) 
      });
      if (!r.ok) {
        throw new Error(`Server responded with ${r.status}`);
      }
      await refreshBots();
      // Reset form
      setName('Receptionist Bot');
      setFirstMessage('Hello, this is the reception desk. How may I help you?');
      setPrompt('You are the company receptionist.');
    } catch (error) {
      console.error('Error creating bot:', error);
      setServerConnected(false);
    } finally {
      setLoading(prev => ({ ...prev, creating: false }));
    }
  }

  async function updateBot() {
    if (!selected?.uid) return;
    setLoading(prev => ({ ...prev, updating: true }));
    try {
      const payload = { name, first_message: firstMessage, prompt };
      await fetch(`${API}/api/bots/${selected.uid}`, { 
        method: 'PATCH', 
        headers: { 'Content-Type': 'application/json' }, 
        body: JSON.stringify(payload) 
      });
      await refreshBots();
    } catch (error) {
      console.error('Error updating bot:', error);
    } finally {
      setLoading(prev => ({ ...prev, updating: false }));
    }
  }

  async function deleteBot(uid) {
    setLoading(prev => ({ ...prev, deleting: true }));
    try {
      await fetch(`${API}/api/bots/${uid}`, { method: 'DELETE' });
      await refreshBots();
      setSelected(null);
    } catch (error) {
      console.error('Error deleting bot:', error);
    } finally {
      setLoading(prev => ({ ...prev, deleting: false }));
    }
  }

  async function loadCalls() {
    setLoading(prev => ({ ...prev, calls: true }));
    try {
      const url = new URL(`${API}/api/calls`);
      if (botIdForCalls) url.searchParams.set('bot_id', botIdForCalls);
      const r = await fetch(url);
      if (!r.ok) {
        throw new Error(`Server responded with ${r.status}`);
      }
      const data = await r.json();
      setCalls(data.calls || []);
    } catch (error) {
      console.error('Error loading calls:', error);
      setServerConnected(false);
    } finally {
      setLoading(prev => ({ ...prev, calls: false }));
    }
  }

  useEffect(() => { refreshBots(); }, []);

  // Server Connection Error Component
  if (!serverConnected) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="max-w-md mx-auto text-center p-8">
          <div className="mb-6">
            <div className="w-20 h-20 mx-auto mb-4 bg-red-100 rounded-full flex items-center justify-center">
              <svg className="w-10 h-10 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
            </div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">🚫 Server Not Running</h1>
            <p className="text-gray-600 mb-6">
              The backend server is not running. Please start the server to use the application.
            </p>
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
              <div className="flex items-center">
                <svg className="w-5 h-5 text-yellow-600 mr-2" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
                <p className="text-sm text-yellow-800">
                  <strong>Quick Fix:</strong> Make sure you're in the <code className="bg-yellow-100 px-1 rounded">server</code> directory and run <code className="bg-yellow-100 px-1 rounded">npm start</code>
                </p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200 mb-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">How to Start the Server:</h3>
            <div className="text-left space-y-3">
              <div className="flex items-start space-x-3">
                <span className="flex-shrink-0 w-6 h-6 bg-primary-500 text-white rounded-full flex items-center justify-center text-sm font-medium">1</span>
                <div>
                  <p className="text-sm text-gray-700">Open your terminal/command prompt</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <span className="flex-shrink-0 w-6 h-6 bg-primary-500 text-white rounded-full flex items-center justify-center text-sm font-medium">2</span>
                <div>
                  <p className="text-sm text-gray-700">Navigate to the server directory:</p>
                  <code className="block mt-1 px-2 py-1 bg-gray-100 rounded text-xs font-mono">cd server</code>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <span className="flex-shrink-0 w-6 h-6 bg-primary-500 text-white rounded-full flex items-center justify-center text-sm font-medium">3</span>
                <div>
                  <p className="text-sm text-gray-700">Start the server:</p>
                  <code className="block mt-1 px-2 py-1 bg-gray-100 rounded text-xs font-mono">npm start</code>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <span className="flex-shrink-0 w-6 h-6 bg-primary-500 text-white rounded-full flex items-center justify-center text-sm font-medium">4</span>
                <div>
                  <p className="text-sm text-gray-700">Wait for "Server on http://localhost:4000" message</p>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <button 
              onClick={refreshBots}
              className="w-full px-6 py-3 bg-primary-500 text-white rounded-lg font-medium hover:bg-primary-600 transition-colors duration-200"
            >
              🔄 Try Again
            </button>
            <p className="text-xs text-gray-500">
              Make sure the server is running on <code className="bg-gray-100 px-1 rounded">http://localhost:4000</code>
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <header className="bg-gradient-to-r from-primary-500 to-primary-600 text-white py-8 shadow-lg">
        <div className="max-w-6xl mx-auto px-4 text-center">
          <h1 className="text-4xl font-bold mb-2 flex items-center justify-center gap-3">
            <span className="text-4xl">🤖</span>
            OpenMic Receptionist
          </h1>
          <p className="text-lg opacity-90">Manage your AI receptionist bots and view call logs</p>
          <div className="mt-4 flex items-center justify-center gap-2">
            <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
            <span className="text-sm opacity-75">Server Connected</span>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl mx-auto py-8 px-4 w-full">
        <section className="mb-12">
          <h2 className="text-3xl font-semibold text-gray-900 mb-6 text-center">Bot Management</h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 hover:shadow-md transition-all duration-200">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Create / Edit Bot</h3>
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-900">Bot Name</label>
                  <input 
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    placeholder="Enter bot name" 
                    value={name} 
                    onChange={(e) => setName(e.target.value)} 
                  />
                </div>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-900">First Message</label>
                  <input 
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    placeholder="Enter first message" 
                    value={firstMessage} 
                    onChange={(e) => setFirstMessage(e.target.value)} 
                  />
                </div>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-900">Agent Prompt</label>
                  <textarea 
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-vertical min-h-[120px]"
                    placeholder="Enter agent prompt" 
                    rows={6} 
                    value={prompt} 
                    onChange={(e) => setPrompt(e.target.value)} 
                  />
                </div>
                <div className="flex gap-3 flex-wrap">
                  <button 
                    className="px-6 py-2 bg-primary-500 text-white rounded-lg text-sm font-medium hover:bg-primary-600 hover:-translate-y-0.5 hover:shadow-md transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed disabled:transform-none"
                    onClick={createBot}
                    disabled={loading.creating}
                  >
                    {loading.creating ? 'Creating...' : 'Create Bot'}
                  </button>
                  <button 
                    className="px-6 py-2 bg-gray-600 text-white rounded-lg text-sm font-medium hover:bg-gray-700 hover:-translate-y-0.5 hover:shadow-md transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed disabled:transform-none"
                    onClick={updateBot} 
                    disabled={!selected || loading.updating}
                  >
                    {loading.updating ? 'Updating...' : 'Update Selected'}
                  </button>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 hover:shadow-md transition-all duration-200">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-semibold text-gray-900">Existing Bots</h3>
                <button 
                  className="px-4 py-2 border border-primary-500 text-primary-500 rounded-lg text-sm font-medium hover:bg-primary-500 hover:text-white transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed"
                  onClick={refreshBots}
                  disabled={loading.bots}
                >
                  {loading.bots ? 'Loading...' : 'Refresh'}
                </button>
              </div>
              <div className="space-y-3">
                {loading.bots ? (
                  Array(3).fill(0).map((_, i) => <ShimmerCard key={i} />)
                ) : (
                  bots.map((b) => (
                    <div key={b.uid || b.id} className={`flex justify-between items-center p-4 border rounded-lg bg-white transition-all duration-200 hover:bg-gray-50 hover:border-gray-300 ${selected?.uid === b.uid ? 'border-primary-500 bg-primary-50' : 'border-gray-200'}`}>
                      <div 
                        className="flex-1 cursor-pointer"
                        onClick={() => { 
                          setSelected(b); 
                          setName(b.name || ''); 
                          setFirstMessage(b.first_message || ''); 
                          setPrompt(b.prompt || ''); 
                        }}
                      >
                        <div className="font-semibold text-gray-900 mb-1">{b.name}</div>
                        <div className="text-xs text-gray-500 font-mono">UID: {b.uid || b.id}</div>
                      </div>
                      <button 
                        className="px-3 py-1.5 bg-red-500 text-white rounded text-xs font-medium hover:bg-red-600 hover:-translate-y-0.5 hover:shadow-md transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed disabled:transform-none"
                        onClick={() => deleteBot(b.uid || b.id)}
                        disabled={loading.deleting}
                      >
                        {loading.deleting ? '...' : 'Delete'}
                      </button>
                    </div>
                  ))
                )}
                {!loading.bots && bots.length === 0 && (
                  <div className="text-center py-12 text-gray-500">
                    <p className="text-lg">No bots found. Create your first bot!</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        <section className="mb-12">
          <h2 className="text-3xl font-semibold text-gray-900 mb-6 text-center">Call Logs</h2>
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 hover:shadow-md transition-all duration-200">
            <div className="flex gap-4 items-end mb-6 flex-wrap">
              <div className="flex-1 min-w-[200px] space-y-2">
                <label className="block text-sm font-medium text-gray-900">Filter by Bot UID (optional)</label>
                <input 
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder="Enter bot UID to filter calls" 
                  value={botIdForCalls} 
                  onChange={(e) => setBotIdForCalls(e.target.value)} 
                />
              </div>
              <button 
                className="px-6 py-2 bg-primary-500 text-white rounded-lg text-sm font-medium hover:bg-primary-600 hover:-translate-y-0.5 hover:shadow-md transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed disabled:transform-none"
                onClick={loadCalls}
                disabled={loading.calls}
              >
                {loading.calls ? 'Loading...' : 'Load Calls'}
              </button>
            </div>
            
            <div className="space-y-4">
              {loading.calls ? (
                Array(3).fill(0).map((_, i) => <ShimmerCard key={i} />)
              ) : (
                calls.map((c) => (
                  <div key={c.call_id} className="p-6 border border-gray-200 rounded-lg bg-white transition-all duration-200 hover:shadow-sm hover:border-gray-300">
                    <div className="mb-4">
                      <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium uppercase tracking-wide ${
                        c.call_status?.toLowerCase() === 'completed' 
                          ? 'bg-green-100 text-green-600' 
                          : c.call_status?.toLowerCase() === 'failed'
                          ? 'bg-red-100 text-red-600'
                          : 'bg-yellow-100 text-yellow-600'
                      }`}>
                        {c.direction} • {c.call_status} • {c.call_type}
                      </span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                      <div className="space-y-1">
                        <div className="text-xs font-medium text-gray-500 uppercase tracking-wide">From</div>
                        <div className="text-sm text-gray-900">{c.from_number}</div>
                      </div>
                      <div className="space-y-1">
                        <div className="text-xs font-medium text-gray-500 uppercase tracking-wide">To</div>
                        <div className="text-sm text-gray-900">{c.to_number}</div>
                      </div>
                      <div className="space-y-1">
                        <div className="text-xs font-medium text-gray-500 uppercase tracking-wide">Agent</div>
                        <div className="text-sm text-gray-900">{c.agent_id}</div>
                      </div>
                      <div className="space-y-1">
                        <div className="text-xs font-medium text-gray-500 uppercase tracking-wide">Summary</div>
                        <div className="text-sm text-gray-900">{c.call_analysis?.summary || 'No summary available'}</div>
                      </div>
                    </div>
                  </div>
                ))
              )}
              {!loading.calls && calls.length === 0 && (
                <div className="text-center py-12 text-gray-500">
                  <p className="text-lg">No calls found. Make a test call to see logs here!</p>
                </div>
              )}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

export default App;
