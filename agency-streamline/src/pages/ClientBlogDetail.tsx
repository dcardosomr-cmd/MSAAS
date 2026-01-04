import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PerformanceChart } from "@/components/content/PerformanceChart";
import { BlogPost } from "@/types/content";
import { contentService } from "@/services/contentService";
import { BlogPostStatusConfig } from "@/lib/lifecycle";
import { ArrowLeft, Tag, Folder, Star } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

export default function ClientBlogDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [post, setPost] = useState<BlogPost | null>(null);

  useEffect(() => {
    const posts = contentService.getBlogPosts();
    const found = posts.find(p => p.id === parseInt(id || "0"));
    setPost(found || null);
  }, [id]);

  if (!post) {
    return (
      <AppLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-muted-foreground">Loading...</div>
        </div>
      </AppLayout>
    );
  }

  const chartData = post.metrics ? [
    { date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(), views: Math.floor(post.metrics.views * 0.3), likes: Math.floor(post.metrics.likes * 0.3) },
    { date: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString(), views: Math.floor(post.metrics.views * 0.4), likes: Math.floor(post.metrics.likes * 0.4) },
    { date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(), views: Math.floor(post.metrics.views * 0.5), likes: Math.floor(post.metrics.likes * 0.5) },
    { date: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(), views: Math.floor(post.metrics.views * 0.6), likes: Math.floor(post.metrics.likes * 0.6) },
    { date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(), views: Math.floor(post.metrics.views * 0.7), likes: Math.floor(post.metrics.likes * 0.7) },
    { date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), views: Math.floor(post.metrics.views * 0.85), likes: Math.floor(post.metrics.likes * 0.85) },
    { date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(), views: post.metrics.views, likes: post.metrics.likes },
  ] : [];

  const getSEOStars = (score: number) => {
    const stars = Math.round(score / 20);
    return "⭐".repeat(stars);
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate(-1)}
              className="gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Blogs
            </Button>
            <div>
              <h1 className="text-2xl font-bold text-foreground">{post.title}</h1>
              <p className="text-sm text-muted-foreground mt-1">
                Status: {BlogPostStatusConfig[post.status]?.label} {post.publishedAt && `| Published: ${format(new Date(post.publishedAt), "MMM d, yyyy")}`}
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            {/* Content Preview */}
            <Card>
              <CardHeader>
                <CardTitle>Content Preview</CardTitle>
                {post.excerpt && <CardDescription>{post.excerpt}</CardDescription>}
              </CardHeader>
              <CardContent className="space-y-4">
                {post.featuredImage && (
                  <div className="rounded-lg overflow-hidden bg-secondary">
                    <img src={post.featuredImage} alt={post.title} className="w-full h-auto" />
                  </div>
                )}
                <div className="space-y-2">
                  <div className="text-sm text-muted-foreground">Content:</div>
                  <div className="prose max-w-none text-foreground">
                    {post.content}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Analytics Dashboard */}
            {post.metrics && (
              <Card>
                <CardHeader>
                  <CardTitle>Analytics Dashboard</CardTitle>
                  <CardDescription>Performance metrics and engagement data</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="p-3 rounded-lg bg-secondary/30">
                      <div className="text-sm text-muted-foreground mb-1">Views</div>
                      <div className="text-2xl font-bold">{post.metrics.views.toLocaleString()}</div>
                    </div>
                    <div className="p-3 rounded-lg bg-secondary/30">
                      <div className="text-sm text-muted-foreground mb-1">Likes</div>
                      <div className="text-2xl font-bold">{post.metrics.likes}</div>
                    </div>
                    <div className="p-3 rounded-lg bg-secondary/30">
                      <div className="text-sm text-muted-foreground mb-1">Comments</div>
                      <div className="text-2xl font-bold">{post.metrics.comments}</div>
                    </div>
                    <div className="p-3 rounded-lg bg-secondary/30">
                      <div className="text-sm text-muted-foreground mb-1">Shares</div>
                      <div className="text-2xl font-bold">{post.metrics.shares}</div>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4 mt-4">
                    <div className="p-3 rounded-lg bg-secondary/30">
                      <div className="text-sm text-muted-foreground mb-1">Avg. Time on Page</div>
                      <div className="text-xl font-bold">{Math.floor(post.metrics.averageTimeOnPage / 60)}m {Math.floor(post.metrics.averageTimeOnPage % 60)}s</div>
                    </div>
                    <div className="p-3 rounded-lg bg-secondary/30">
                      <div className="text-sm text-muted-foreground mb-1">Bounce Rate</div>
                      <div className="text-xl font-bold">{post.metrics.bounceRate}%</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Performance Chart */}
            {chartData.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Performance Over Time</CardTitle>
                  <CardDescription>Track blog performance metrics over time</CardDescription>
                </CardHeader>
                <CardContent>
                  <PerformanceChart
                    data={chartData}
                    metrics={["views", "likes"]}
                    title=""
                    description=""
                    chartType="line"
                  />
                </CardContent>
              </Card>
            )}
          </div>

          <div className="space-y-6">
            {/* SEO Information */}
            {post.seo && (
              <Card>
                <CardHeader>
                  <CardTitle>SEO Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div>
                    <div className="text-sm text-muted-foreground mb-1">SEO Score</div>
                    <div className="flex items-center gap-2">
                      <div className="text-2xl font-bold">{post.seo.score}/100</div>
                      <div className="text-lg">{getSEOStars(post.seo.score)}</div>
                    </div>
                  </div>
                  {post.seo.metaDescription && (
                    <div>
                      <div className="text-sm text-muted-foreground mb-1">Meta Description</div>
                      <div className="text-sm text-foreground">{post.seo.metaDescription}</div>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Tags & Categories */}
            <Card>
              <CardHeader>
                <CardTitle>Tags & Categories</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {post.tags && post.tags.length > 0 && (
                  <div>
                    <div className="text-sm text-muted-foreground mb-2">Tags</div>
                    <div className="flex flex-wrap gap-2">
                      {post.tags.map((tag) => (
                        <span key={tag} className="px-2 py-1 rounded bg-secondary text-foreground text-sm flex items-center gap-1">
                          <Tag className="w-3 h-3" />
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                {post.categories && post.categories.length > 0 && (
                  <div>
                    <div className="text-sm text-muted-foreground mb-2">Categories</div>
                    <div className="flex flex-wrap gap-2">
                      {post.categories.map((cat) => (
                        <span key={cat} className="px-2 py-1 rounded bg-secondary text-foreground text-sm flex items-center gap-1">
                          <Folder className="w-3 h-3" />
                          {cat}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Post Information */}
            <Card>
              <CardHeader>
                <CardTitle>Post Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {post.author && (
                  <div>
                    <div className="text-sm text-muted-foreground mb-1">Author</div>
                    <div className="font-medium text-foreground">{post.author}</div>
                  </div>
                )}
                {post.publishedAt && (
                  <div>
                    <div className="text-sm text-muted-foreground mb-1">Published</div>
                    <div className="font-medium text-foreground">
                      {format(new Date(post.publishedAt), "MMM d, yyyy 'at' h:mm a")}
                    </div>
                  </div>
                )}
                {post.readingTime && (
                  <div>
                    <div className="text-sm text-muted-foreground mb-1">Reading Time</div>
                    <div className="font-medium text-foreground">{post.readingTime} min</div>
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

