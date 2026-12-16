import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import AeroShards from '../components/AeroShards';
import AuthCard from '../components/AuthCard';
import { useSession } from '../hooks/useSession';

export default function AuthPage() {
  const [webgpuFailed, setWebgpuFailed] = useState(false);
  const { session, ready } = useSession();

  if (ready && session) return <Navigate to="/predict" replace />;

  return (
    <main id="main-content" className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-void px-4 pb-10 pt-24">
      {!webgpuFailed ? (
        <AeroShards
          shardColor="#896ABD"
          accentColor="#A855F7"
          placement="full"
          material="glass"
          markers="plus"
          count={1300}
          depthOfField={0.75}
          vignette={0.3}
          mouseInteraction
          pulseOnClick
          holdToGather
          onError={() => setWebgpuFailed(true)}
          style={{ position: 'absolute', inset: 0 }}
        />
      ) : (
        <div className="auth-fallback" aria-hidden />
      )}

      <div className="relative z-10 flex w-full justify-center">
        <AuthCard />
      </div>
    </main>
  );
}
