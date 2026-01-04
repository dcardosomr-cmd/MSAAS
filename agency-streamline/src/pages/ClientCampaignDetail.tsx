import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PerformanceChart } from "@/components/content/PerformanceChart";
import { Campaign } from "@/types/content";
import { contentService } from "@/services/contentService";
import { CampaignStatusConfig } from "@/lib/lifecycle";
import { ArrowLeft, Download, FileText, Mail } from "lucide-react";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { toast } from "@/components/ui/sonner";

export default function ClientCampaignDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [campaign, setCampaign] = useState<Campaign | null>(null);

  useEffect(() => {
    const campaigns = contentService.getCampaigns();
    const found = campaigns.find(c => c.id === parseInt(id || "0"));
    setCampaign(found || null);
  }, [id]);

  if (!campaign) {
    return (
      <AppLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-muted-foreground">Loading...</div>
        </div>
      </AppLayout>
    );
  }

  const chartData = campaign.dailyMetrics || [];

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
                Status: {CampaignStatusConfig[campaign.status]?.label} {campaign.sentAt && `| Sent: ${format(new Date(campaign.sentAt), "MMM d, yyyy")}`}
              </p>
            </div>
          </div>
          <Button 
            variant="outline" 
            size="sm" 
            className="gap-2"
            onClick={() => {
              toast.success("Downloading full report...");
            }}
          >
            <Download className="w-4 h-4" />
            Download Full Report
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            {/* Campaign Overview */}
            <Card>
              <CardHeader>
                <CardTitle>Campaign Overview</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {campaign.emailDetails && (
                  <>
                    <div className="space-y-2">
                      <div className="text-sm text-muted-foreground">Subject:</div>
                      <div className="font-medium text-foreground">"{campaign.emailDetails.subject}"</div>
                    </div>
                    <div className="space-y-2">
                      <div className="text-sm text-muted-foreground">From:</div>
                      <div className="font-medium text-foreground">{campaign.emailDetails.fromEmail}</div>
                    </div>
                    {campaign.sentAt && (
                      <div className="space-y-2">
                        <div className="text-sm text-muted-foreground">Sent:</div>
                        <div className="font-medium text-foreground">
                          {format(new Date(campaign.sentAt), "MMM d, yyyy 'at' h:mm a")}
                        </div>
                      </div>
                    )}
                  </>
                )}
                <div className="flex gap-2 pt-4 border-t">
                  {campaign.emailDetails && (
                    <>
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
                    </>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Performance Summary */}
            {campaign.metrics && (
              <Card>
                <CardHeader>
                  <CardTitle>Performance Summary</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                    <div className="p-3 rounded-lg bg-secondary/30">
                      <div className="text-sm text-muted-foreground mb-1">Sent</div>
                      <div className="text-2xl font-bold">{campaign.metrics.sent?.toLocaleString() || 0}</div>
                    </div>
                    <div className="p-3 rounded-lg bg-secondary/30">
                      <div className="text-sm text-muted-foreground mb-1">Opened</div>
                      <div className="text-2xl font-bold">{campaign.metrics.opened?.toLocaleString() || 0}</div>
                    </div>
                    <div className="p-3 rounded-lg bg-secondary/30">
                      <div className="text-sm text-muted-foreground mb-1">Clicked</div>
                      <div className="text-2xl font-bold">{campaign.metrics.clicked?.toLocaleString() || 0}</div>
                    </div>
                    <div className="p-3 rounded-lg bg-secondary/30">
                      <div className="text-sm text-muted-foreground mb-1">Revenue</div>
                      <div className="text-2xl font-bold">${campaign.metrics.revenue?.toLocaleString() || 0}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground pt-4 border-t">
                    <span>Open Rate: {campaign.metrics.openRate?.toFixed(1) || 0}%</span>
                    <span>| Click Rate: {campaign.metrics.clickRate?.toFixed(1) || 0}%</span>
                    <span>| Conversion Rate: {campaign.metrics.conversionRate?.toFixed(1) || 0}%</span>
                    {campaign.metrics.bounceRate !== undefined && (
                      <span>| Bounce Rate: {campaign.metrics.bounceRate.toFixed(1)}%</span>
                    )}
                  </div>
                  <div className="pt-4">
                    <Button variant="outline" size="sm" className="gap-2">
                      View Performance Chart
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Daily Performance */}
            {chartData.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Daily Performance</CardTitle>
                  <CardDescription>Campaign performance metrics over time</CardDescription>
                </CardHeader>
                <CardContent>
                  <PerformanceChart
                    data={chartData.map(dm => ({
                      date: dm.date,
                      opened: dm.opened || 0,
                      clicked: dm.clicked || 0,
                      revenue: dm.revenue || 0,
                    }))}
                    metrics={["opened", "clicked", "revenue"]}
                    title=""
                    description=""
                    chartType="line"
                  />
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}

