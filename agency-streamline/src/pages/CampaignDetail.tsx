import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PerformanceChart } from "@/components/content/PerformanceChart";
import { TimelineActivity } from "@/components/content/TimelineActivity";
import { CommentsSection } from "@/components/content/CommentsSection";
import { Campaign, ContentComment } from "@/types/content";
import { contentService } from "@/services/contentService";
import { CampaignStatusConfig } from "@/lib/lifecycle";
import { ArrowLeft, Edit, Trash2, Download, Pause, Play, FileText, ExternalLink, Copy, Image as ImageIcon, Maximize2 } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { toast } from "@/components/ui/sonner";
import { usePermissions } from "@/hooks/usePermissions";
import { Permission } from "@/types/auth";
import { exportToCSV } from "@/lib/export";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export default function CampaignDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { can } = usePermissions();
  const [campaign, setCampaign] = useState<Campaign | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const campaigns = contentService.getCampaigns();
    const foundCampaign = campaigns.find(c => c.id === parseInt(id || "0"));
    setCampaign(foundCampaign || null);
    setIsLoading(false);
  }, [id]);

  const handleAddComment = (content: string) => {
    if (!campaign) return;
    const newComment: ContentComment = {
      id: `comment-${Date.now()}`,
      author: "Current User",
      authorId: "current-user",
      content,
      timestamp: new Date().toISOString(),
    };
    setCampaign({
      ...campaign,
      comments: [...(campaign.comments || []), newComment],
    });
  };

  const handleExportReport = () => {
    if (!campaign) return;
    try {
      const exportData = [{
        "Campaign Name": campaign.name,
        "Status": CampaignStatusConfig[campaign.status]?.label || campaign.status,
        "Type": campaign.type || "N/A",
        "Client": campaign.client || "N/A",
        "Sent Date": campaign.sentAt ? format(new Date(campaign.sentAt), "MMM d, yyyy") : "N/A",
        "Scheduled Date": campaign.scheduledSendDate ? format(new Date(campaign.scheduledSendDate), "MMM d, yyyy") : "N/A",
        "Due Date": campaign.dueDate ? format(new Date(campaign.dueDate), "MMM d, yyyy") : "N/A",
        "Progress": `${campaign.progress || 0}%`,
        "Budget": campaign.budget ? `$${campaign.budget.toLocaleString()}` : "N/A",
        "Emails Sent": campaign.metrics?.sent || 0,
        "Delivered": campaign.metrics?.delivered || 0,
        "Opened": campaign.metrics?.opened || 0,
        "Open Rate": campaign.metrics?.openRate ? `${campaign.metrics.openRate.toFixed(1)}%` : "0%",
        "Clicked": campaign.metrics?.clicked || 0,
        "Click Rate": campaign.metrics?.clickRate ? `${campaign.metrics.clickRate.toFixed(1)}%` : "0%",
        "Revenue": campaign.metrics?.revenue ? `$${campaign.metrics.revenue.toLocaleString()}` : "$0",
        "Conversion Rate": campaign.metrics?.conversionRate ? `${campaign.metrics.conversionRate.toFixed(1)}%` : "0%",
        "Bounce Rate": campaign.metrics?.bounceRate ? `${campaign.metrics.bounceRate.toFixed(1)}%` : "0%",
        "Unsubscribed": campaign.metrics?.unsubscribed || 0,
        "ROI": campaign.metrics?.roi ? `${campaign.metrics.roi.toFixed(1)}%` : "0%",
      }];

      // Add daily metrics if available
      if (campaign.dailyMetrics && campaign.dailyMetrics.length > 0) {
        campaign.dailyMetrics.forEach((dm, idx) => {
          exportData.push({
            "Campaign Name": idx === 0 ? campaign.name : "",
            "Status": idx === 0 ? (CampaignStatusConfig[campaign.status]?.label || campaign.status) : "",
            "Type": "",
            "Client": "",
            "Sent Date": format(new Date(dm.date), "MMM d, yyyy"),
            "Scheduled Date": "",
            "Due Date": "",
            "Progress": "",
            "Budget": "",
            "Emails Sent": dm.sent?.toString() || "0",
            "Delivered": "",
            "Opened": dm.opened?.toString() || "0",
            "Open Rate": "",
            "Clicked": dm.clicked?.toString() || "0",
            "Click Rate": "",
            "Revenue": dm.revenue ? `$${dm.revenue.toLocaleString()}` : "$0",
            "Conversion Rate": "",
            "Bounce Rate": "",
            "Unsubscribed": "",
            "ROI": "",
          });
        });
      }

      const filename = `campaign-report-${campaign.name.replace(/[^a-z0-9]/gi, "-").toLowerCase()}-${new Date().toISOString().split("T")[0]}.csv`;
      exportToCSV(exportData, filename);
      toast.success("Report exported successfully");
    } catch (error) {
      console.error("Error exporting report:", error);
      toast.error("Failed to export report");
    }
  };

  if (isLoading || !campaign) {
    return (
      <AppLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-muted-foreground">Loading...</div>
        </div>
      </AppLayout>
    );
  }

  const metrics = campaign.metrics;
  const dailyMetrics = campaign.dailyMetrics || [];

  // Prepare chart data
  const chartData = dailyMetrics.map(dm => ({
    date: dm.date,
    opened: dm.opened || 0,
    clicked: dm.clicked || 0,
    revenue: dm.revenue || 0,
  }));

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
              Back to Campaigns
            </Button>
            <div>
              <h1 className="text-2xl font-bold text-foreground">
                {campaign.type === "email" ? "Email Campaign" : campaign.type ? `${campaign.type.charAt(0).toUpperCase() + campaign.type.slice(1)} Campaign` : "Campaign"}: {campaign.name}
              </h1>
              <p className="text-sm text-muted-foreground mt-1">
                Client: {campaign.client} | Status: {CampaignStatusConfig[campaign.status]?.label}
                {campaign.sentAt && ` | Sent: ${format(new Date(campaign.sentAt), "MMM d, yyyy")}`}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {can(Permission.CREATE_CONTENT) && (
              <>
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="gap-2"
                  onClick={() => {
                    toast.info("Edit campaign functionality coming soon");
                  }}
                >
                  <Edit className="w-4 h-4" />
                  Edit
                </Button>
                {campaign.status === "active" && (
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="gap-2"
                    onClick={() => {
                      toast.info("Pause campaign functionality coming soon");
                    }}
                  >
                    <Pause className="w-4 h-4" />
                    Pause
                  </Button>
                )}
                {campaign.status === "scheduled" && (
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="gap-2"
                    onClick={() => {
                      toast.info("Resume campaign functionality coming soon");
                    }}
                  >
                    <Play className="w-4 h-4" />
                    Resume
                  </Button>
                )}
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="gap-2 text-destructive"
                  onClick={() => {
                    toast.info("Delete campaign functionality coming soon");
                  }}
                >
                  <Trash2 className="w-4 h-4" />
                  Delete
                </Button>
              </>
            )}
            <Button 
              variant="outline" 
              size="sm" 
              className="gap-2"
              onClick={handleExportReport}
            >
              <Download className="w-4 h-4" />
              Export Report
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            {/* Campaign Overview */}
            <Card>
              <CardHeader>
                <CardTitle>Campaign Overview</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div>
                    <div className="text-sm text-muted-foreground mb-1">Name</div>
                    <div className="font-medium text-foreground">{campaign.name}</div>
                  </div>
                  <div>
                    <div className="text-sm text-muted-foreground mb-1">Type</div>
                    <div className="font-medium text-foreground capitalize">{campaign.type === "email" ? "Email Campaign" : campaign.type || "N/A"}</div>
                  </div>
                  {campaign.emailDetails && (
                    <>
                      <div>
                        <div className="text-sm text-muted-foreground mb-1">Subject</div>
                        <div className="font-medium text-foreground">"{campaign.emailDetails.subject}"</div>
                      </div>
                      <div>
                        <div className="text-sm text-muted-foreground mb-1">From</div>
                        <div className="font-medium text-foreground">
                          {campaign.emailDetails.fromEmail} ({campaign.emailDetails.fromName})
                        </div>
                      </div>
                      {campaign.emailDetails.replyTo && (
                        <div>
                          <div className="text-sm text-muted-foreground mb-1">Reply-To</div>
                          <div className="font-medium text-foreground">{campaign.emailDetails.replyTo}</div>
                        </div>
                      )}
                    </>
                  )}
                  {campaign.scheduledSendDate && (
                    <div>
                      <div className="text-sm text-muted-foreground mb-1">Scheduled</div>
                      <div className="font-medium text-foreground">
                        {format(new Date(campaign.scheduledSendDate), "MMM d, yyyy 'at' h:mm a")}
                      </div>
                    </div>
                  )}
                  {campaign.sentAt && (
                    <div>
                      <div className="text-sm text-muted-foreground mb-1">Sent</div>
                      <div className="font-medium text-foreground">
                        {format(new Date(campaign.sentAt), "MMM d, yyyy 'at' h:mm a")}
                      </div>
                    </div>
                  )}
                </div>

                {campaign.emailDetails && (
                  <div className="flex gap-2 pt-4 border-t">
                    <Button variant="outline" size="sm" className="gap-2">
                      <FileText className="w-4 h-4" />
                      Preview Email
                    </Button>
                    {campaign.emailDetails.attachments && campaign.emailDetails.attachments.length > 0 && (
                      <Button variant="outline" size="sm" className="gap-2">
                        <Download className="w-4 h-4" />
                        View PDF Attachment
                      </Button>
                    )}
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="gap-2"
                      onClick={() => {
                        if (campaign.emailDetails?.htmlContent) {
                          navigator.clipboard.writeText(campaign.emailDetails.htmlContent);
                          toast.success("Link copied to clipboard");
                        }
                      }}
                    >
                      <Copy className="w-4 h-4" />
                      Copy Link
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Performance Dashboard */}
            {metrics && (
              <>
                <Card>
                  <CardHeader>
                    <CardTitle>Performance Dashboard</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                      <div className="p-3 rounded-lg bg-secondary/30">
                        <div className="text-sm text-muted-foreground mb-1">Sent</div>
                        <div className="text-2xl font-bold">{metrics.sent?.toLocaleString()}</div>
                      </div>
                      <div className="p-3 rounded-lg bg-secondary/30">
                        <div className="text-sm text-muted-foreground mb-1">Opened</div>
                        <div className="text-2xl font-bold">{metrics.opened?.toLocaleString()}</div>
                        <div className="text-xs text-muted-foreground mt-1">
                          {metrics.openRate?.toFixed(1)}% open rate
                        </div>
                      </div>
                      <div className="p-3 rounded-lg bg-secondary/30">
                        <div className="text-sm text-muted-foreground mb-1">Clicked</div>
                        <div className="text-2xl font-bold">{metrics.clicked?.toLocaleString()}</div>
                        <div className="text-xs text-muted-foreground mt-1">
                          {metrics.clickRate?.toFixed(1)}% CTR
                        </div>
                      </div>
                      <div className="p-3 rounded-lg bg-secondary/30">
                        <div className="text-sm text-muted-foreground mb-1">Revenue</div>
                        <div className="text-2xl font-bold">${metrics.revenue?.toLocaleString()}</div>
                        <div className="text-xs text-muted-foreground mt-1">
                          {metrics.conversionRate?.toFixed(1)}% conversion
                        </div>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="p-3 rounded-lg bg-secondary/30">
                        <div className="text-sm text-muted-foreground mb-1">Delivered</div>
                        <div className="text-2xl font-bold">{metrics.delivered?.toLocaleString() || 0}</div>
                      </div>
                      <div className="p-3 rounded-lg bg-secondary/30">
                        <div className="text-sm text-muted-foreground mb-1">Open Rate</div>
                        <div className="text-2xl font-bold">{metrics.openRate?.toFixed(1) || 0}%</div>
                      </div>
                      <div className="p-3 rounded-lg bg-secondary/30">
                        <div className="text-sm text-muted-foreground mb-1">CTR</div>
                        <div className="text-2xl font-bold">{metrics.clickRate?.toFixed(1) || 0}%</div>
                      </div>
                      <div className="p-3 rounded-lg bg-secondary/30">
                        <div className="text-sm text-muted-foreground mb-1">Conv Rate</div>
                        <div className="text-2xl font-bold">{metrics.conversionRate?.toFixed(1) || 0}%</div>
                      </div>
                    </div>
                    <div className="pt-4 border-t mt-4">
                      <div className="flex items-center gap-4 text-sm text-muted-foreground flex-wrap">
                        <span>Bounce Rate: {metrics.bounceRate?.toFixed(1) || 0}%</span>
                        <span>| Unsubscribed: {metrics.unsubscribed || 0}</span>
                        <span>| ROI: {metrics.roi?.toFixed(1) || 0}%</span>
                      </div>
                    </div>
                    <div className="pt-4 border-t">
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" className="gap-2">
                          View Detailed Analytics
                        </Button>
                        <Button variant="outline" size="sm" className="gap-2">
                          Compare with Other Campaigns
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Creative Preview */}
                {campaign.creatives && campaign.creatives.length > 0 && (
                  <Card>
                    <CardHeader>
                      <CardTitle>Creative Preview</CardTitle>
                      <CardDescription>Display creatives used in this campaign</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {campaign.creatives.map((creative) => (
                          <div
                            key={creative.id}
                            className="group relative rounded-lg border border-border bg-secondary/30 overflow-hidden hover:border-primary/50 transition-all"
                          >
                            <div className="aspect-video relative bg-secondary">
                              {creative.type === "image" ? (
                                <img
                                  src={creative.url}
                                  alt={creative.name}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center">
                                  <ImageIcon className="w-12 h-12 text-muted-foreground" />
                                </div>
                              )}
                              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors" />
                              <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                <Button
                                  variant="secondary"
                                  size="icon"
                                  className="h-8 w-8"
                                  onClick={() => window.open(creative.url, '_blank')}
                                >
                                  <Maximize2 className="w-4 h-4" />
                                </Button>
                              </div>
                            </div>
                            <div className="p-3">
                              <div className="font-medium text-sm text-foreground mb-1">
                                {creative.name}
                              </div>
                              {creative.width && creative.height && (
                                <div className="text-xs text-muted-foreground">
                                  {creative.width} × {creative.height}px
                                </div>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* Performance Over Time */}
                {chartData.length > 0 && (
                  <Card>
                    <CardHeader>
                      <CardTitle>Performance Over Time</CardTitle>
                      <CardDescription>Track campaign performance metrics over time</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <PerformanceChart
                        data={chartData}
                        metrics={["opened", "clicked", "revenue"]}
                        title=""
                        description=""
                        chartType="line"
                      />
                    </CardContent>
                  </Card>
                )}

                {/* Daily Metrics Table */}
                {dailyMetrics.length > 0 && (
                  <Card>
                    <CardHeader>
                      <CardTitle>Daily Metrics</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Date</TableHead>
                            <TableHead>Sent</TableHead>
                            <TableHead>Opened</TableHead>
                            <TableHead>Clicked</TableHead>
                            <TableHead>Revenue</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {dailyMetrics.map((dm, idx) => (
                            <TableRow key={idx}>
                              <TableCell>{format(new Date(dm.date), "MMM d, yyyy")}</TableCell>
                              <TableCell>{dm.sent?.toLocaleString() || 0}</TableCell>
                              <TableCell>{dm.opened?.toLocaleString() || 0}</TableCell>
                              <TableCell>{dm.clicked?.toLocaleString() || 0}</TableCell>
                              <TableCell>${dm.revenue?.toLocaleString() || 0}</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </CardContent>
                  </Card>
                )}
              </>
            )}

            {/* Timeline */}
            {campaign.timeline && campaign.timeline.length > 0 && (
              <Card>
                <CardContent className="pt-6">
                  <TimelineActivity timeline={campaign.timeline} />
                </CardContent>
              </Card>
            )}

            {/* Comments */}
            {campaign.comments !== undefined && (
              <Card>
                <CardContent className="pt-6">
                  <CommentsSection
                    comments={campaign.comments}
                    onAddComment={handleAddComment}
                  />
                </CardContent>
              </Card>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Campaign Info</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <div className="text-sm text-muted-foreground mb-1">Client</div>
                  <div className="font-medium text-foreground">{campaign.client}</div>
                </div>
                <div>
                  <div className="text-sm text-muted-foreground mb-1">Progress</div>
                  <div className="font-medium text-foreground">{campaign.progress}%</div>
                </div>
                {campaign.budget && (
                  <div>
                    <div className="text-sm text-muted-foreground mb-1">Budget</div>
                    <div className="font-medium text-foreground">${campaign.budget.toLocaleString()}</div>
                  </div>
                )}
                <div>
                  <div className="text-sm text-muted-foreground mb-1">Due Date</div>
                  <div className="font-medium text-foreground">
                    {format(new Date(campaign.dueDate), "MMM d, yyyy")}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}


