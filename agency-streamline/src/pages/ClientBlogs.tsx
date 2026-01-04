import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BlogPost } from "@/types/content";
import { contentService } from "@/services/contentService";
import { BlogPostStatusConfig } from "@/lib/lifecycle";
import { Eye, Tag, CheckCircle2, XCircle, Star } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";
import { StatusTabs } from "@/components/content/StatusTabs";
import { toast } from "@/components/ui/sonner";
import { format } from "date-fns";

export default function ClientBlogs() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [activeStatusTab, setActiveStatusTab] = useState<string>("all");

  const allPosts = useMemo(() => {
    const all = contentService.getBlogPosts();
    if (user?.role === "CLIENT_ADMIN" && user.clientId) {
      return all.filter(p => p.clientId === user.clientId);
    }
    return all;
  }, [user]);

  const filteredPosts = useMemo(() => {
    if (activeStatusTab === "all") return allPosts;
    return allPosts.filter(p => p.status === activeStatusTab);
  }, [allPosts, activeStatusTab]);

  const statusCounts = useMemo(() => {
    const counts: Record<string, number> = {
      all: allPosts.length,
      pending_review: 0,
      published: 0,
    };
    
    allPosts.forEach(post => {
      if (post.status in counts) {
        counts[post.status]++;
      }
    });
    
    return counts;
  }, [allPosts]);

  const statusTabs = [
    { id: "all", label: "All", count: statusCounts.all },
    { id: "pending_review", label: "Pending", count: statusCounts.pending_review },
    { id: "published", label: "Published", count: statusCounts.published },
  ];

  const handleReview = (postId: number, action: "approve" | "reject") => {
    if (action === "approve") {
      toast.success("Blog post approved");
    } else {
      toast.error("Blog post rejected");
    }
  };

  const getSEOStars = (score: number) => {
    const stars = Math.round(score / 20);
    return "⭐".repeat(stars);
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Blog Posts</h1>
          <p className="text-sm text-muted-foreground mt-1">View your company's blog content</p>
        </div>

        <StatusTabs
          tabs={statusTabs}
          activeTab={activeStatusTab}
          onTabChange={setActiveStatusTab}
        />

        <div className="space-y-4">
          {filteredPosts.map((post) => (
            <Card key={post.id} className="hover:border-primary/30 transition-all">
              <CardContent className="p-4">
                <div className="flex items-start gap-4">
                  {post.featuredImage && (
                    <div className="w-24 h-24 rounded-lg bg-secondary overflow-hidden shrink-0">
                      <img src={post.featuredImage} alt={post.title} className="w-full h-full object-cover" />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-4 mb-2">
                      <div className="flex-1 min-w-0">
                        <h3 className="text-lg font-semibold text-foreground mb-1">{post.title}</h3>
                        {post.excerpt && (
                          <p className="text-sm text-muted-foreground line-clamp-2 mb-2">{post.excerpt}</p>
                        )}
                      </div>
                      <span className={cn(
                        "px-2 py-1 rounded text-xs font-medium shrink-0",
                        BlogPostStatusConfig[post.status]?.bg,
                        BlogPostStatusConfig[post.status]?.color
                      )}>
                        {BlogPostStatusConfig[post.status]?.label}
                      </span>
                    </div>
                    {post.metrics && (
                      <div className="flex items-center gap-4 text-sm text-muted-foreground mb-3 flex-wrap">
                        <span>Views: {post.metrics.views.toLocaleString()}</span>
                        <span>| Likes: {post.metrics.likes}</span>
                        <span>| Comments: {post.metrics.comments}</span>
                        <span>| Shares: {post.metrics.shares}</span>
                        <span>| Avg Time: {Math.floor(post.metrics.averageTimeOnPage / 60)}m</span>
                        <span>| Bounce Rate: {post.metrics.bounceRate}%</span>
                      </div>
                    )}
                    {post.seo && (
                      <div className="flex items-center gap-2 mb-3">
                        <span className="px-2 py-0.5 rounded text-xs bg-success/10 text-success flex items-center gap-1">
                          SEO Score: {post.seo.score}/100 {getSEOStars(post.seo.score)}
                        </span>
                      </div>
                    )}
                    {post.tags && post.tags.length > 0 && (
                      <div className="flex items-center gap-2 mb-3 flex-wrap">
                        {post.tags.map((tag) => (
                          <span
                            key={tag}
                            className="px-2 py-0.5 rounded text-xs bg-secondary text-foreground flex items-center gap-1"
                          >
                            <Tag className="w-3 h-3" />
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                    {post.publishedAt && (
                      <div className="text-xs text-muted-foreground mb-3">
                        Published: {format(new Date(post.publishedAt), "MMM d, yyyy")}
                      </div>
                    )}
                    <div className="flex items-center gap-2 flex-wrap">
                      {post.status === "pending_review" && (
                        <>
                          <Button
                            size="sm"
                            onClick={() => handleReview(post.id, "approve")}
                            className="gap-2"
                          >
                            <CheckCircle2 className="w-4 h-4" />
                            Review
                          </Button>
                        </>
                      )}
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => navigate(`/blogs/${post.id}/client`)}
                        className="gap-2"
                      >
                        <Eye className="w-4 h-4" />
                        View Details
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {filteredPosts.length === 0 && (
          <div className="text-center py-12">
            <p className="text-muted-foreground">No blog posts found.</p>
          </div>
        )}
      </div>
    </AppLayout>
  );
}

