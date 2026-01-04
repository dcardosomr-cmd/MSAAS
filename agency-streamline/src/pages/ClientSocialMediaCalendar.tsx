import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SocialMediaPost } from "@/types/content";
import { contentService } from "@/services/contentService";
import { SocialMediaPostStatusConfig } from "@/lib/lifecycle";
import { format, startOfWeek, endOfWeek, eachDayOfInterval, isSameDay, addWeeks, subWeeks, startOfMonth, endOfMonth, eachWeekOfInterval } from "date-fns";
import { cn } from "@/lib/utils";
import { Calendar, ChevronLeft, ChevronRight, CheckCircle2, XCircle, Eye, Heart, MessageCircle, Share2, Users, TrendingUp } from "lucide-react";
import { toast } from "@/components/ui/sonner";
import { useAuth } from "@/contexts/AuthContext";
import { EngagementMetrics } from "@/components/content/EngagementMetrics";

const platformConfig = {
  instagram: { icon: "📷", color: "bg-pink-500" },
  facebook: { icon: "📘", color: "bg-blue-500" },
  linkedin: { icon: "💼", color: "bg-blue-600" },
  twitter: { icon: "🐦", color: "bg-sky-400" },
  tiktok: { icon: "🎵", color: "bg-foreground" },
};

export default function ClientSocialMediaCalendar() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [viewMode, setViewMode] = useState<"week" | "month">("week");
  const [currentDate, setCurrentDate] = useState(new Date());

  // Filter posts for current client
  const allPosts = useMemo(() => {
    const posts = contentService.getSocialMediaPosts();
    // Filter by client if user is CLIENT_ADMIN
    if (user?.role === "CLIENT_ADMIN" && user.clientId) {
      return posts.filter(p => p.clientId === user.clientId);
    }
    return posts;
  }, [user]);

  const handleApprove = (postId: number) => {
    toast.success("Post approved");
  };

  const handleReject = (postId: number) => {
    toast.error("Post rejected");
  };

  const weekStart = startOfWeek(currentDate);
  const weekEnd = endOfWeek(currentDate);
  const weekDays = eachDayOfInterval({ start: weekStart, end: weekEnd });

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const monthWeeks = eachWeekOfInterval({ start: monthStart, end: monthEnd }, { weekStartsOn: 0 });
  const monthDays = eachDayOfInterval({ start: monthStart, end: monthEnd });

  const getPostsForDate = (date: Date) => {
    return allPosts.filter(post => {
      if (!post.scheduledDate) return false;
      const postDate = new Date(post.scheduledDate);
      return isSameDay(postDate, date);
    });
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Social Media Calendar</h1>
            <p className="text-sm text-muted-foreground mt-1">Review and approve scheduled posts</p>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-2 border rounded-lg p-1">
              <Button
                variant={viewMode === "week" ? "default" : "ghost"}
                size="sm"
                onClick={() => setViewMode("week")}
              >
                Week View
              </Button>
              <Button
                variant={viewMode === "month" ? "default" : "ghost"}
                size="sm"
                onClick={() => setViewMode("month")}
              >
                Month View
              </Button>
            </div>
          </div>
        </div>

        {/* Calendar Navigation */}
        <div className="flex items-center justify-between">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentDate(viewMode === "week" ? subWeeks(currentDate, 1) : subWeeks(currentDate, 4))}
          >
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <div className="text-lg font-semibold text-foreground">
            {viewMode === "week" 
              ? `Week of ${format(weekStart, "MMM d")} - ${format(weekEnd, "MMM d, yyyy")}`
              : format(currentDate, "MMMM yyyy")
            }
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentDate(viewMode === "week" ? addWeeks(currentDate, 1) : addWeeks(currentDate, 4))}
          >
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>

        {/* Legend */}
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-4 flex-wrap text-sm">
              <span className="font-medium text-foreground">Legend:</span>
              <div className="flex items-center gap-2">
                <span>📷</span>
                <span className="text-muted-foreground">Instagram</span>
              </div>
              <div className="flex items-center gap-2">
                <span>📘</span>
                <span className="text-muted-foreground">Facebook</span>
              </div>
              <div className="flex items-center gap-2">
                <span>🐦</span>
                <span className="text-muted-foreground">Twitter</span>
              </div>
              <div className="flex items-center gap-2">
                <span>⏳</span>
                <span className="text-muted-foreground">Pending</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-success"></span>
                <span className="text-muted-foreground">Approved</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-primary"></span>
                <span className="text-muted-foreground">Published</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Calendar Grid */}
        {viewMode === "week" ? (
          <div className="grid grid-cols-7 gap-2">
            {weekDays.map((day) => {
              const dayPosts = getPostsForDate(day);
              return (
                <Card key={day.toISOString()} className="min-h-[200px]">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm">
                      {format(day, "EEE")}
                      <span className="text-muted-foreground ml-1">{format(day, "d")}</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    {dayPosts.map((post) => (
                      <div
                        key={post.id}
                        className={cn(
                          "p-2 rounded-lg text-xs cursor-pointer hover:ring-2 hover:ring-primary/50 transition-all",
                          SocialMediaPostStatusConfig[post.status].bg,
                          "border border-border"
                        )}
                        onClick={() => navigate(`/campaigns/post/${post.id}/client`)}
                      >
                        <div className="flex items-center gap-1 mb-1">
                          {post.platforms.slice(0, 2).map((platform) => (
                            <span key={platform} className="text-xs">
                              {platformConfig[platform as keyof typeof platformConfig]?.icon}
                            </span>
                          ))}
                        </div>
                        <p className="line-clamp-2 text-foreground mb-2">{post.content}</p>
                        {post.status === "pending_review" && (
                          <div className="flex gap-1">
                            <Button
                              size="sm"
                              variant="ghost"
                              className="h-6 px-2 text-xs"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleApprove(post.id);
                              }}
                            >
                              <CheckCircle2 className="w-3 h-3 mr-1" />
                              Approve
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              className="h-6 px-2 text-xs text-destructive"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleReject(post.id);
                              }}
                            >
                              <XCircle className="w-3 h-3 mr-1" />
                              Reject
                            </Button>
                          </div>
                        )}
                      </div>
                    ))}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        ) : (
          <div className="space-y-2">
            <div className="grid grid-cols-7 gap-1 mb-2">
              {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
                <div key={day} className="text-center text-sm font-medium text-muted-foreground py-2">
                  {day}
                </div>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-1">
              {monthDays.map((day) => {
                const dayPosts = getPostsForDate(day);
                const isCurrentMonth = format(day, "M") === format(currentDate, "M");
                return (
                  <Card
                    key={day.toISOString()}
                    className={cn(
                      "min-h-[120px]",
                      !isCurrentMonth && "opacity-50"
                    )}
                  >
                    <CardContent className="p-2">
                      <div className="text-sm font-medium mb-1">{format(day, "d")}</div>
                      <div className="space-y-1">
                        {dayPosts.slice(0, 2).map((post) => (
                          <div
                            key={post.id}
                            className={cn(
                              "p-1 rounded text-xs cursor-pointer hover:ring-1 hover:ring-primary/50",
                              SocialMediaPostStatusConfig[post.status].bg
                            )}
                            onClick={() => navigate(`/campaigns/post/${post.id}/client`)}
                          >
                            <div className="flex items-center gap-1">
                              {post.platforms[0] && (
                                <span className="text-xs">
                                  {platformConfig[post.platforms[0] as keyof typeof platformConfig]?.icon}
                                </span>
                              )}
                              <span className={cn("text-xs", SocialMediaPostStatusConfig[post.status].color)}>
                                {SocialMediaPostStatusConfig[post.status].label}
                              </span>
                            </div>
                          </div>
                        ))}
                        {dayPosts.length > 2 && (
                          <div className="text-xs text-muted-foreground">+{dayPosts.length - 2} more</div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        )}

        {/* Scheduled Posts This Week */}
        <Card>
          <CardHeader>
            <CardTitle>Scheduled Posts This Week</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {allPosts
                .filter(p => (p.status === "pending_review" || p.status === "approved") && p.scheduledDate)
                .slice(0, 10)
                .map((post) => (
                  <div
                    key={post.id}
                    className="p-4 rounded-lg bg-secondary/30 hover:bg-secondary/50 transition-colors border border-border"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          {post.platforms.map((platform) => (
                            <span key={platform} className="text-lg">
                              {platformConfig[platform as keyof typeof platformConfig]?.icon}
                            </span>
                          ))}
                          <span className="text-sm text-muted-foreground">
                            {format(new Date(post.scheduledDate!), "MMM d, h:mm a")}
                          </span>
                        </div>
                        <p className="text-sm font-medium text-foreground mb-1 line-clamp-2">
                          {post.title || post.content.substring(0, 50)}
                        </p>
                        <p className="text-xs text-muted-foreground mb-2">
                          Status: {SocialMediaPostStatusConfig[post.status].label}
                        </p>
                        {post.scheduledDate && (
                          <p className="text-xs text-muted-foreground">
                            Scheduled: {post.scheduledDate} {post.scheduledTime}
                          </p>
                        )}
                      </div>
                      {post.status === "pending_review" && (
                        <div className="flex gap-2 shrink-0">
                          <Button
                            size="sm"
                            onClick={() => handleApprove(post.id)}
                            className="gap-1"
                          >
                            <CheckCircle2 className="w-4 h-4" />
                            Approve
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleReject(post.id)}
                            className="gap-1 text-destructive"
                          >
                            <XCircle className="w-4 h-4" />
                            Reject
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => navigate(`/campaigns/post/${post.id}/client`)}
                            className="gap-1"
                          >
                            View Details
                          </Button>
                        </div>
                      )}
                      {post.status === "approved" && (
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => navigate(`/campaigns/post/${post.id}/client`)}
                          className="gap-1"
                        >
                          View Details
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
            </div>
          </CardContent>
        </Card>

        {/* Published Posts Performance */}
        {allPosts.filter(p => p.status === "published" && p.engagement).length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Published Posts Performance</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {allPosts
                  .filter(p => p.status === "published" && p.engagement)
                  .slice(0, 5)
                  .map((post) => (
                    <div
                      key={post.id}
                      className="p-4 rounded-lg bg-secondary/30 border border-border"
                    >
                      <div className="flex items-start justify-between gap-4 mb-3">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            {post.platforms.map((platform) => (
                              <span key={platform} className="text-lg">
                                {platformConfig[platform as keyof typeof platformConfig]?.icon}
                              </span>
                            ))}
                            <span className="text-sm font-medium text-foreground">
                              {format(new Date(post.publishedAt!), "MMM d")}
                            </span>
                          </div>
                          <p className="text-sm text-foreground line-clamp-1 mb-2">
                            {post.title || post.content.substring(0, 50)}
                          </p>
                          {post.engagement && (
                            <div className="flex items-center gap-4 text-xs text-muted-foreground flex-wrap">
                              <div className="flex items-center gap-1">
                                <Heart className="w-3 h-3 text-pink-500" />
                                <span>{post.engagement.likes.toLocaleString()}</span>
                              </div>
                              <div className="flex items-center gap-1">
                                <MessageCircle className="w-3 h-3 text-blue-500" />
                                <span>{post.engagement.comments}</span>
                              </div>
                              <div className="flex items-center gap-1">
                                <Share2 className="w-3 h-3 text-green-500" />
                                <span>{post.engagement.shares}</span>
                              </div>
                              <div className="flex items-center gap-1">
                                <Users className="w-3 h-3 text-primary" />
                                <span>Reach: {post.engagement.reach.toLocaleString()}</span>
                              </div>
                              <div className="flex items-center gap-1">
                                <TrendingUp className="w-3 h-3 text-success" />
                                <span>Engagement Rate: {post.engagement.engagementRate}%</span>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </AppLayout>
  );
}

