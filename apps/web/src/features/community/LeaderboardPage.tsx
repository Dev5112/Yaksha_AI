import { useEffect, useState } from "react";
import { Trophy, Medal, Award, Loader2, Star } from "lucide-react";
import { Avatar, Button, Input } from "@/components/ui";
import api from "@/lib/axios";
import { useAuth } from "@/features/auth/AuthContext";

interface LeaderboardEntry {
  id: string;
  userId: {
    _id: string;
    name: string;
    avatarUrl?: string;
  };
  points: number;
  badges: string[];
}

export function LeaderboardPage() {
  const { user: currentUser } = useAuth();
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [endorsingId, setEndorsingId] = useState<string | null>(null);
  const [endorseSkill, setEndorseSkill] = useState("");
  const [endorseLoading, setEndorseLoading] = useState(false);

  const fetchLeaderboard = () => {
    api.get("/community/leaderboard")
      .then((res) => {
        setLeaderboard(res.data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Failed to fetch leaderboard", err);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchLeaderboard();
  }, []);

  const handleEndorse = async (endorseeId: string) => {
    if (!endorseSkill) return;
    setEndorseLoading(true);
    try {
      await api.post(`/community/users/${endorseeId}/endorse`, { skill: endorseSkill });
      setEndorseSkill("");
      setEndorsingId(null);
      fetchLeaderboard(); // refresh points
    } catch (err) {
      console.error(err);
      alert("Failed to endorse user");
    } finally {
      setEndorseLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-8">
      <div className="flex items-center gap-4">
        <div className="p-3 bg-yellow-500/10 rounded-xl">
          <Trophy className="h-8 w-8 text-yellow-500" />
        </div>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Leaderboard</h1>
          <p className="text-muted-foreground mt-1">
            Top contributors in the CSFAQ community
          </p>
        </div>
      </div>

      <div className="bg-card rounded-2xl border border-border overflow-hidden shadow-sm">
        <div className="p-4 border-b border-border bg-muted/30">
          <div className="grid grid-cols-[80px_1fr_120px_120px] items-center text-sm font-semibold text-muted-foreground">
            <div className="text-center">Rank</div>
            <div>User</div>
            <div className="text-right">Reputation</div>
            <div className="text-right pr-4">Action</div>
          </div>
        </div>
        <div className="divide-y divide-border">
          {leaderboard.map((entry, index) => (
            <div key={entry.id} className="flex flex-col border-b border-border last:border-0 hover:bg-muted/10 transition-colors">
              <div className="grid grid-cols-[80px_1fr_120px_120px] items-center p-4">
                <div className="text-center font-bold text-xl flex justify-center">
                {index === 0 ? (
                  <Medal className="h-7 w-7 text-yellow-500 drop-shadow-sm" />
                ) : index === 1 ? (
                  <Medal className="h-7 w-7 text-gray-400 drop-shadow-sm" />
                ) : index === 2 ? (
                  <Medal className="h-7 w-7 text-amber-700 drop-shadow-sm" />
                ) : (
                  <span className="text-muted-foreground">#{index + 1}</span>
                )}
              </div>
              <div className="flex items-center gap-4">
                <Avatar
                  src={entry.userId.avatarUrl}
                  name={entry.userId.name}
                  size="md"
                />
                <div>
                  <div className="font-semibold text-lg">{entry.userId.name}</div>
                  {entry.badges.length > 0 && (
                    <div className="flex items-center gap-2 mt-1">
                      {entry.badges.map((badge) => (
                        <span
                          key={badge}
                          className="inline-flex items-center gap-1 text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-primary/10 text-primary"
                        >
                          <Award className="w-3 h-3" /> {badge}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
                <div className="text-right font-bold text-xl text-primary font-mono tracking-tight">
                  {entry.points.toLocaleString()}
                </div>
                <div className="text-right pr-4">
                  {currentUser?.id !== entry.userId._id && (
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={() => setEndorsingId(endorsingId === entry.userId._id ? null : entry.userId._id)}
                    >
                      <Star className="w-4 h-4 mr-1" /> Endorse
                    </Button>
                  )}
                </div>
              </div>
              
              {/* Endorse Inline Form */}
              {endorsingId === entry.userId._id && (
                <div className="bg-muted/30 p-4 border-t border-border flex items-center justify-end gap-3">
                  <Input 
                    placeholder="Skill (e.g. React, Python)" 
                    value={endorseSkill}
                    onChange={(e) => setEndorseSkill(e.target.value)}
                    className="max-w-[200px]"
                  />
                  <Button 
                    size="sm" 
                    onClick={() => handleEndorse(entry.userId._id)}
                    isLoading={endorseLoading}
                  >
                    Submit
                  </Button>
                </div>
              )}
            </div>
          ))}
          {leaderboard.length === 0 && (
            <div className="p-8 text-center text-muted-foreground">
              No entries found on the leaderboard yet.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
