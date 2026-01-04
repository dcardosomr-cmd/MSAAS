import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Campaign } from "@/types/content";
import { contentService } from "@/services/contentService";
import { CampaignStatusConfig } from "@/lib/lifecycle";
import { Eye, Download, Mail, FileText } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";
import { StatusTabs } from "@/components/content/StatusTabs";
import { format } from "date-fns";
import { toast } from "@/components/ui/sonner";
import { exportToCSV } from "@/lib/export";

export default function ClientCampaigns() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [activeStatusTab, setActiveStatusTab] = useState<string>("all");

  const allCampaigns = useMemo(() => {
    const all = contentService.getCampaigns();
    if (user?.role === "CLIENT_ADMIN" && user.clientId) {
      return all.filter(c => c.clientId === user.clientId);
    }
    return all;
  }, [user]);

  const filteredCampaigns = useMemo(() => {
    if (activeStatusTab === "all") return allCampaigns;
    return allCampaigns.filter(c => c.status === activeStatusTab);
  }, [allCampaigns, activeStatusTab]);

  const statusCounts = useMemo(() => {
    const counts: Record<string, number> = {
      all: allCampaigns.length,
      review: 0,
      active: 0,
      completed: 0,
    };
    
    allCampaigns.forEach(campaign => {
      if (campaign.status in counts) {
        counts[campaign.status]++;
      }
    });
    
    return counts;
  }, [allCampaigns]);

  const statusTabs = [
    { id: "all", label: "All", count: statusCounts.all },
    { id: "review", label: "Review", count: statusCounts.review },
    { id: "active", label: "Active", count: statusCounts.active },
    { id: "completed", label: "Completed", count: statusCounts.completed },
  ];

  const handleReview = (campaignId: number, action: "approve" | "reject") => {
    if (action === "approve") {
      toast.success("Campaign approved");
    } else {
      toast.error("Campaign rejected");
    }
  };

  const handleExportReport = (campaign: Campaign) => {
    try {
      const exportData = [{
        "Campaign Name": campaign.name,
        "Status": CampaignStatusConfig[campaign.status]?.label || campaign.status,
        "Type": campaign.type || "N/A",
        "Client": campaign.client || "N/A",
        "Sent Date": campaign.sentAt ? format(new Date(campaign.sentAt), "MMM d, yyyy") : "N/A",
        "Emails Sent": campaign.metrics?.sent || 0,
        "Opened": campaign.metrics?.opened || 0,
        "Open Rate": campaign.metrics?.openRate ? `${campaign.metrics.openRate.toFixed(1)}%` : "0%",
        "Clicked": campaign.metrics?.clicked || 0,
        "Click Rate": campaign.metrics?.clickRate ? `${campaign.metrics.clickRate.toFixed(1)}%` : "0%",
        "Revenue": campaign.metrics?.revenue ? `$${campaign.metrics.revenue.toLocaleString()}` : "$0",
      }];

      const filename = `campaign-report-${campaign.name.replace(/[^a-z0-9]/gi, "-").toLowerCase()}-${new Date().toISOString().split("T")[0]}.csv`;
      exportToCSV(exportData, filename);
      toast.success("Report exported successfully");
    } catch (error) {
      console.error("Error exporting report:", error);
      toast.error("Failed to export report");
    }
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Campaigns</h1>
          <p className="text-sm text-muted-foreground mt-1">View your company's marketing campaigns</p>
        </div>

        <StatusTabs
          tabs={statusTabs}
          activeTab={activeStatusTab}
          onTabChange={setActiveStatusTab}
        />

        <div className="space-y-4">
          {filteredCampaigns.map((campaign) => (
            <Card key={campaign.id} className="hover:border-primary/30 transition-all">
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-2">
                      {campaign.type === "email" && (
                        <span className="px-2 py-0.5 rounded text-xs font-medium bg-secondary text-foreground flex items-center gap-1">
                          <Mail className="w-3 h-3" />
                          Email Campaign: {campaign.name}
                        </span>
                      )}
                      <span className={cn(
                        "px-2 py-0.5 rounded text-xs font-medium",
                        CampaignStatusConfig[campaign.status]?.bg,
                        CampaignStatusConfig[campaign.status]?.color
                      )}>
                        Status: {CampaignStatusConfig[campaign.status]?.label}
                      </span>
                      {campaign.sentAt && (
                        <span className="text-xs text-muted-foreground">
                          Sent: {format(new Date(campaign.sentAt), "MMM d, yyyy")}
                        </span>
                      )}
                    </div>
                    {campaign.metrics && (
                      <div className="space-y-2 mb-3">
                        <div className="text-sm font-medium text-foreground">Performance:</div>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground flex-wrap">
                          <span>{campaign.metrics.sent?.toLocaleString() || 0} sent</span>
                          {campaign.metrics.opened !== undefined && (
                            <span>| {campaign.metrics.opened.toLocaleString()} opened ({campaign.metrics.openRate?.toFixed(1)}%)</span>
                          )}
                          {campaign.metrics.clicked !== undefined && (
                            <span>| {campaign.metrics.clicked.toLocaleString()} clicked ({campaign.metrics.clickRate?.toFixed(1)}%)</span>
                          )}
                          {campaign.metrics.revenue !== undefined && (
                            <span>| ${campaign.metrics.revenue.toLocaleString()} revenue</span>
                          )}
                        </div>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <span>Open Rate: {campaign.metrics.openRate?.toFixed(1) || 0}%</span>
                          <span>| Click Rate: {campaign.metrics.clickRate?.toFixed(1) || 0}%</span>
                        </div>
                      </div>
                    )}
                    {campaign.emailDetails?.subject && (
                      <p className="text-sm font-medium text-foreground mb-2">
                        Subject: "{campaign.emailDetails.subject}"
                      </p>
                    )}
                    {campaign.status === "review" && (
                      <div className="mt-3 pt-3 border-t">
                        <div className="text-sm text-muted-foreground mb-2">⏳ Awaiting your review</div>
                      </div>
                    )}
                    <div className="flex items-center gap-2 mt-2 flex-wrap">
                      {campaign.status === "review" && (
                        <>
                          <Button
                            size="sm"
                            onClick={() => handleReview(campaign.id, "approve")}
                            className="gap-2"
                          >
                            Review
                          </Button>
                        </>
                      )}
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/campaigns/campaign/${campaign.id}/client`);
                        }}
                        className="gap-2"
                      >
                        <Eye className="w-4 h-4" />
                        View Details
                      </Button>
                      {campaign.emailDetails && (
                        <Button
                          variant="outline"
                          size="sm"
                          className="gap-2"
                          onClick={(e) => {
                            e.stopPropagation();
                            toast.info("Email preview coming soon");
                          }}
                        >
                          <FileText className="w-4 h-4" />
                          Preview Email
                        </Button>
                      )}
                      <Button
                        variant="outline"
                        size="sm"
                        className="gap-2"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleExportReport(campaign);
                        }}
                      >
                        <Download className="w-4 h-4" />
                        Export Report
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {filteredCampaigns.length === 0 && (
          <div className="text-center py-12">
            <p className="text-muted-foreground">No campaigns found.</p>
          </div>
        )}
      </div>
    </AppLayout>
  );
}

