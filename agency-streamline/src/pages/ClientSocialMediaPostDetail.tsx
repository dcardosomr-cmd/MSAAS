import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { SocialMediaPost } from "@/types/content";
import { contentService } from "@/services/contentService";
import { SocialMediaPostStatusConfig } from "@/lib/lifecycle";
import { ArrowLeft, CheckCircle2, XCircle, BarChart3, MessageSquare, Clock, Globe } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { toast } from "@/components/ui/sonner";
import { EngagementMetrics } from "@/components/content/EngagementMetrics";
import { CommentsSection } from "@/components/content/CommentsSection";
import { ContentComment } from "@/types/content";

export default function ClientSocialMediaPostDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [post, setPost] = useState<SocialMediaPost | null>(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [commentText, setCommentText] = useState("");

  useEffect(() => {
    const posts = contentService.getSocialMediaPosts();
    const foundPost = posts.find(p => p.id === parseInt(id || "0"));
    setPost(foundPost || null);
    setIsLoading(false);
  }, [id]);

  const handleApprove = () => {
    if (!post) return;
    toast.success("Post approved successfully");
    navigate("/campaigns/calendar");
  };

  const handleReject = () => {
    if (!post || !rejectionReason.trim()) {
      toast.error("Please provide a rejection reason");
      return;
    }
    toast.error("Post rejected");
    navigate("/campaigns/calendar");
  };

  const handleAddComment = (content: string) => {
    if (!post) return;
    const newComment: ContentComment = {
      id: `comment-${Date.now()}`,
      author: "Current User",
      authorId: "current-user",
      content,
      timestamp: new Date().toISOString(),
    };
    setPost({
      ...post,
      comments: [...(post.comments || []), newComment],
    });
    setCommentText("");
  };

  if (isLoading || !post) {
    return (
      <AppLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-muted-foreground">Loading...</div>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate("/campaigns/calendar")}
              className="gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Social Media
            </Button>
            <div>
              <h1 className="text-2xl font-bold text-foreground">
                {post.platforms[0] === "instagram" ? "Instagram" : post.platforms[0] === "facebook" ? "Facebook" : "Social Media"} {post.contentType ? post.contentType.charAt(0).toUpperCase() + post.contentType.slice(1) : "Post"} - {post.title || "Untitled"}
              </h1>
              <p className="text-sm text-muted-foreground mt-1">
                Status: {SocialMediaPostStatusConfig[post.status].label} {post.scheduledDate && `| Scheduled: ${post.scheduledDate} ${post.scheduledTime}`}
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Post Preview</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {post.imageUrl && (
                  <div className="rounded-lg overflow-hidden bg-secondary">
                    <img src={post.imageUrl} alt="Post" className="w-full h-auto" />
                  </div>
                )}
                <div className="space-y-2">
                  <div className="text-sm text-muted-foreground">Platform:</div>
                  <div className="flex items-center gap-2 flex-wrap">
                    {post.platforms.map((platform) => (
                      <span key={platform} className="px-3 py-1 rounded-lg text-sm font-medium bg-secondary text-foreground capitalize">
                        {platform}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="text-sm text-muted-foreground">Content:</div>
                  <p className="text-foreground whitespace-pre-wrap">{post.content}</p>
                </div>
                {post.scheduledDate && (
                  <div className="flex items-center gap-4 text-sm text-muted-foreground pt-4 border-t">
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4" />
                      <span>Scheduled: {post.scheduledDate} {post.scheduledTime}</span>
                    </div>
                    {post.timezone && (
                      <div className="flex items-center gap-2">
                        <Globe className="w-4 h-4" />
                        <span>{post.timezone}</span>
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Review Actions */}
            {post.status === "pending_review" && (
              <Card>
                <CardHeader>
                  <CardTitle>Review Actions</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex gap-2">
                    <Button
                      className="flex-1 gap-2"
                      onClick={handleApprove}
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      Approve
                    </Button>
                    <Button
                      variant="destructive"
                      className="flex-1 gap-2"
                      onClick={handleReject}
                      disabled={!rejectionReason.trim()}
                    >
                      <XCircle className="w-4 h-4" />
                      Reject
                    </Button>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground">If rejecting, please provide a reason:</label>
                    <Textarea
                      placeholder="Reason text area..."
                      value={rejectionReason}
                      onChange={(e) => setRejectionReason(e.target.value)}
                      className="min-h-[100px]"
                    />
                  </div>
                  <Button
                    variant="outline"
                    className="w-full gap-2"
                  >
                    <MessageSquare className="w-4 h-4" />
                    Add Comment
                  </Button>
                </CardContent>
              </Card>
            )}

            {/* Performance (if published) */}
            {post.status === "published" && post.engagement && (
              <Card>
                <CardHeader>
                  <CardTitle>Performance</CardTitle>
                </CardHeader>
                <CardContent>
                  <EngagementMetrics engagement={post.engagement} />
                  <Button
                    variant="outline"
                    className="mt-4 gap-2"
                    onClick={() => navigate(`/analytics?post=${post.id}`)}
                  >
                    <BarChart3 className="w-4 h-4" />
                    View Performance Chart
                  </Button>
                </CardContent>
              </Card>
            )}

            {/* Comments */}
            {post.comments !== undefined && (
              <Card>
                <CardHeader>
                  <CardTitle>Comments ({post.comments.length})</CardTitle>
                </CardHeader>
                <CardContent>
                  <CommentsSection
                    comments={post.comments}
                    onAddComment={handleAddComment}
                  />
                </CardContent>
              </Card>
            )}
          </div>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Post Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <div className="text-sm text-muted-foreground mb-1">Platform</div>
                  <div className="font-medium text-foreground capitalize">
                    {post.platforms.join(", ")}
                  </div>
                </div>
                {post.scheduledDate && (
                  <div>
                    <div className="text-sm text-muted-foreground mb-1">Scheduled</div>
                    <div className="font-medium text-foreground">
                      {post.scheduledDate} {post.scheduledTime}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}

