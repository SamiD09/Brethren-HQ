import ConnectorCard from './ConnectorCard';

export default function ConnectorsSection({
  githubConnected, githubData,
  figmaConnected, figmaData,
  googleConnected, googleData,
  onGitHubConnect, onGitHubDisconnect,
  onFigmaConnect, onFigmaDisconnect,
  onGoogleConnect, onGoogleDisconnect,
}) {
  return (
    <section>
      <h3 className="text-lg font-bold text-white mb-4">Connected Apps</h3>
      <div className="glass rounded-2xl p-6">
        <p className="text-sm text-slate-400 mb-6">Connect your account to sync data and enable integrations.</p>
        <div className="grid sm:grid-cols-2 gap-4">
          <ConnectorCard
            name="GitHub"
            connected={githubConnected}
            avatar={githubData?.avatar || ''}
            userName={githubData ? `@${githubData.username}` : ''}
            userEmail={githubData?.email || ''}
            desc="Sync repos and auto-import projects"
            icon={<svg viewBox="0 0 16 16" fill="currentColor" className="w-5 h-5"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"/></svg>}
            onConnect={onGitHubConnect}
            onDisconnect={onGitHubDisconnect}
          />
          <ConnectorCard
            name="Figma"
            connected={figmaConnected}
            avatar={figmaData?.avatar || ''}
            userName={figmaData?.handle || ''}
            userEmail={figmaData?.email || ''}
            desc="Showcase your design work"
            icon={<svg viewBox="0 0 38 57" fill="currentColor" className="w-4 h-5"><path d="M19 28.5c0-5.247 4.253-9.5 9.5-9.5s9.5 4.253 9.5 9.5-4.253 9.5-9.5 9.5S19 33.747 19 28.5z"/><path d="M0 47.5c0-5.247 4.253-9.5 9.5-9.5H19v9.5c0 5.247-4.253 9.5-9.5 9.5S0 52.747 0 47.5z"/><path d="M19 0v19h9.5c5.247 0 9.5-4.253 9.5-9.5S33.747 0 28.5 0H19z"/><path d="M0 9.5C0 4.253 4.253 0 9.5 0H19v19H9.5C4.253 19 0 14.747 0 9.5z"/><path d="M0 28.5c0-5.247 4.253-9.5 9.5-9.5H19v19H9.5C4.253 38 0 33.747 0 28.5z"/></svg>}
            onConnect={onFigmaConnect}
            onDisconnect={onFigmaDisconnect}
          />
          <ConnectorCard
            name="Google"
            connected={googleConnected}
            avatar={googleData?.picture || ''}
            userName={googleData?.name || ''}
            userEmail={googleData?.email || ''}
            desc="Sign in and sync calendar"
            icon={<svg viewBox="0 0 24 24" className="w-5 h-5"><path fill="#EA4335" d="M5.27 9.76A7.08 7.08 0 0112 4.92c1.8 0 3.44.62 4.73 1.83l3.52-3.52C17.86 1.11 15.12 0 12 0 7.36 0 3.33 2.56 1.46 6.26l3.81 3.5z"/><path fill="#4285F4" d="M23.5 12.25c0-.82-.07-1.42-.22-2.04H12v3.85h6.6c-.27 1.67-1.06 3.08-2.25 4.03l3.58 2.77c2.08-1.92 3.57-4.75 3.57-8.6z"/><path fill="#34A853" d="M7.27 14.25c-.35-1.02-.54-2.1-.54-3.25s.2-2.23.54-3.25l-3.8-3.5C1.86 6.06 1 8.94 1 12s.86 5.94 2.46 8.25l3.81-3z"/><path fill="#FBBC05" d="M12 23c3.13 0 5.76-1.04 7.68-2.83l-3.57-2.77c-1.04.7-2.38 1.12-4.11 1.12-3.16 0-5.84-2.13-6.8-5.02L1.46 17.7C3.33 21.44 7.36 24 12 24z"/></svg>}
            onConnect={onGoogleConnect}
            onDisconnect={onGoogleDisconnect}
          />
          <ConnectorCard name="Apple" connected={false} desc="Sign in with Apple ID"
            icon={<svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5"><path d="M17.05 20.28c-.98.95-2.05.88-3.08.4-1.09-.5-2.08-.48-3.24 0-1.44.62-2.2.44-3.06-.4C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z"/></svg>}
          />
        </div>
      </div>
    </section>
  );
}
