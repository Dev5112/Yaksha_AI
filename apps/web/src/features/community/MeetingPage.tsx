import { useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "@/features/auth/AuthContext";
import { Button } from "@/components/ui";
import { ArrowLeft, Video } from "lucide-react";

export function MeetingPage() {
  const { roomId } = useParams<{ roomId: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const containerRef = useRef<HTMLDivElement>(null);
  const jitsiRef = useRef<any>(null);

  useEffect(() => {
    if (!roomId || !containerRef.current || !(window as any).JitsiMeetExternalAPI) return;

    const domain = "meet.jit.si";
    const options = {
      roomName: `csfaq-studyroom-${roomId}`,
      width: "100%",
      height: "100%",
      parentNode: containerRef.current,
      userInfo: {
        displayName: user?.name || "Student",
      },
      configOverwrite: {
        prejoinPageEnabled: true,
      },
      interfaceConfigOverwrite: {
        TOOLBAR_BUTTONS: [
          'microphone', 'camera', 'closedcaptions', 'desktop', 'fullscreen',
          'fodeviceselection', 'hangup', 'profile', 'chat', 'recording',
          'livestreaming', 'etherpad', 'sharedvideo', 'settings', 'raisehand',
          'videoquality', 'filmstrip', 'invite', 'feedback', 'stats', 'shortcuts',
          'tileview', 'videobackgroundblur', 'download', 'help', 'mute-everyone', 'security'
        ],
      }
    };

    jitsiRef.current = new (window as any).JitsiMeetExternalAPI(domain, options);

    return () => {
      if (jitsiRef.current) {
        jitsiRef.current.dispose();
      }
    };
  }, [roomId, user]);

  return (
    <div className="flex flex-col h-full bg-black/95 text-white">
      <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 bg-black">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="sm" onClick={() => navigate(-1)} className="text-white border-white/20 hover:bg-white/10 hover:text-white">
            <ArrowLeft className="w-4 h-4 mr-2" /> Leave
          </Button>
          <div className="flex items-center gap-2">
            <Video className="w-5 h-5 text-blue-400" />
            <h1 className="text-xl font-bold tracking-tight">Study Room</h1>
          </div>
        </div>
        <div className="text-sm text-gray-400 font-mono">
          ID: {roomId}
        </div>
      </div>
      
      <div className="flex-1 relative" ref={containerRef}>
        {/* Jitsi iframe injects here */}
      </div>
    </div>
  );
}
