import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Campaign, CampaignType } from "@/types/content";
import { contentService } from "@/services/contentService";
import { CampaignStatusConfig } from "@/lib/lifecycle";
import { CampaignStatus } from "@/lib/lifecycle";
import { StatusTabs } from "@/components/content/StatusTabs";
import { BulkActionsToolbar } from "@/components/content/BulkActionsToolbar";
import { CreateCampaignModal } from "@/components/campaigns/CreateCampaignModal";
import { Plus, Eye, Edit, Download, MoreHorizontal, Search, Mail, Pause, Send, Filter, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { toast } from "@/components/ui/sonner";
import { usePermissions } from "@/hooks/usePermissions";
import { Permission } from "@/types/auth";
import { PermissionGuard } from "@/components/PermissionGuard";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

const clients = [
  "TechCorp Industries",
  "Green Solutions Ltd",
  "Atlas Media Group",
  "Nova Ventures",
  "Urban Development Co",
];

const campaignTypes: CampaignType[] = ["email", "social", "display", "other"];

export default function EmailCampaigns() {
  const navigate = useNavigate();
  const { can } = usePermissions();
  const [selectedCampaigns, setSelectedCampaigns] = useState<Set<number>>(new Set());
  const [activeStatusTab, setActiveStatusTab] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [filterTypes, setFilterTypes] = useState<Set<CampaignType>>(new Set());
  const [filterClients, setFilterClients] = useState<Set<string>>(new Set());
  const [currentPage, setCurrentPage] = useState(1);
  const campaignsPerPage = 10;
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  const allCampaigns = useMemo(() => {
    return contentService.getCampaigns();
  }, []);

  const filteredCampaigns = useMemo(() => {
    let filtered = allCampaigns;
    
    if (activeStatusTab !== "all") {
      filtered = filtered.filter(c => c.status === activeStatusTab);
    }
    
    if (filterTypes.size > 0) {
      filtered = filtered.filter(c => c.type && filterTypes.has(c.type));
    }
    
    if (filterClients.size > 0) {
      filtered = filtered.filter(c => filterClients.has(c.client));
    }
    
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(c => 
        c.name.toLowerCase().includes(query) ||
        c.description?.toLowerCase().includes(query) ||
        c.emailDetails?.subject.toLowerCase().includes(query)
      );
    }
    
    return filtered;
  }, [allCampaigns, activeStatusTab, filterTypes, filterClients, searchQuery]);

  const statusCounts = useMemo(() => {
    const counts: Record<string, number> = {
      all: allCampaigns.length,
      draft: 0,
      review: 0,
      active: 0,
      completed: 0,
      rejected: 0,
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
    { id: "draft", label: "Draft", count: statusCounts.draft },
    { id: "review", label: "Review", count: statusCounts.review },
    { id: "active", label: "Active", count: statusCounts.active },
    { id: "completed", label: "Completed", count: statusCounts.completed },
    { id: "rejected", label: "Rejected", count: statusCounts.rejected },
  ];

  const totalPages = Math.ceil(filteredCampaigns.length / campaignsPerPage);
  const paginatedCampaigns = useMemo(() => {
    const start = (currentPage - 1) * campaignsPerPage;
    return filteredCampaigns.slice(start, start + campaignsPerPage);
  }, [filteredCampaigns, currentPage]);

  const toggleCampaignSelection = (campaignId: number) => {
    const newSet = new Set(selectedCampaigns);
    if (newSet.has(campaignId)) {
      newSet.delete(campaignId);
    } else {
      newSet.add(campaignId);
    }
    setSelectedCampaigns(newSet);
  };

  const toggleSelectAll = () => {
    if (selectedCampaigns.size === paginatedCampaigns.length) {
      setSelectedCampaigns(new Set());
    } else {
      setSelectedCampaigns(new Set(paginatedCampaigns.map(c => c.id)));
    }
  };

  const handleBulkApprove = () => {
    toast.success(`Approved ${selectedCampaigns.size} campaign(s)`);
    setSelectedCampaigns(new Set());
  };

  const handleBulkReject = () => {
    toast.success(`Rejected ${selectedCampaigns.size} campaign(s)`);
    setSelectedCampaigns(new Set());
  };

  const handleBulkDelete = () => {
    toast.success(`Deleted ${selectedCampaigns.size} campaign(s)`);
    setSelectedCampaigns(new Set());
  };

  const handleBulkExport = () => {
    toast.success(`Exporting ${selectedCampaigns.size} campaign(s)`);
  };

  const activeFilterCount = filterTypes.size + filterClients.size;

  const toggleType = (type: CampaignType) => {
    const newSet = new Set(filterTypes);
    if (newSet.has(type)) {
      newSet.delete(type);
    } else {
      newSet.add(type);
    }
    setFilterTypes(newSet);
  };

  const toggleClient = (client: string) => {
    const newSet = new Set(filterClients);
    if (newSet.has(client)) {
      newSet.delete(client);
    } else {
      newSet.add(client);
    }
    setFilterClients(newSet);
  };

  const clearAllFilters = () => {
    setFilterTypes(new Set());
    setFilterClients(new Set());
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Campaigns</h1>
            <p className="text-muted-foreground mt-1">Manage your marketing campaigns</p>
          </div>
          <div className="flex items-center gap-3">
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" className="gap-2">
                  <Filter className="w-4 h-4" />
                  Filter
                  {activeFilterCount > 0 && (
                    <span className="ml-1 px-1.5 py-0.5 text-xs bg-primary text-primary-foreground rounded-full">
                      {activeFilterCount}
                    </span>
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-80" align="end">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="font-semibold text-foreground">Filters</h4>
                    {activeFilterCount > 0 && (
                      <button
                        onClick={clearAllFilters}
                        className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1"
                      >
                        <X className="w-3 h-3" />
                        Clear all
                      </button>
                    )}
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground">Type</label>
                    <div className="space-y-2">
                      {campaignTypes.map((type) => (
                        <div key={type} className="flex items-center space-x-2">
                          <Checkbox
                            id={`type-${type}`}
                            checked={filterTypes.has(type)}
                            onCheckedChange={() => toggleType(type)}
                          />
                          <label
                            htmlFor={`type-${type}`}
                            className="text-sm text-foreground cursor-pointer capitalize"
                          >
                            {type}
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground">Client</label>
                    <div className="space-y-2 max-h-32 overflow-y-auto">
                      {clients.map((client) => (
                        <div key={client} className="flex items-center space-x-2">
                          <Checkbox
                            id={`client-${client}`}
                            checked={filterClients.has(client)}
                            onCheckedChange={() => toggleClient(client)}
                          />
                          <label
                            htmlFor={`client-${client}`}
                            className="text-sm text-foreground cursor-pointer"
                          >
                            {client}
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </PopoverContent>
            </Popover>
            <PermissionGuard permission={Permission.CREATE_CONTENT}>
              <Button 
                onClick={() => setIsCreateModalOpen(true)}
                className="gap-2"
              >
                <Plus className="w-4 h-4" />
                New Campaign
              </Button>
            </PermissionGuard>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
          <div className="relative flex-1 max-w-md w-full">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Search..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        <StatusTabs
          tabs={statusTabs}
          activeTab={activeStatusTab}
          onTabChange={setActiveStatusTab}
        />

        <BulkActionsToolbar
          selectedCount={selectedCampaigns.size}
          onSelectAll={toggleSelectAll}
          onApprove={can(Permission.APPROVE_CONTENT) ? handleBulkApprove : undefined}
          onReject={can(Permission.APPROVE_CONTENT) ? handleBulkReject : undefined}
          onDelete={can(Permission.CREATE_CONTENT) ? handleBulkDelete : undefined}
          onExport={handleBulkExport}
        />

        <div className="space-y-2">
          {paginatedCampaigns.map((campaign) => (
            <Card key={campaign.id} className="hover:border-primary/30 transition-all">
              <CardContent className="p-4">
                <div className="flex items-start gap-4">
                  <Checkbox
                    checked={selectedCampaigns.has(campaign.id)}
                    onCheckedChange={() => toggleCampaignSelection(campaign.id)}
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-4 mb-2">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                          {campaign.type && (
                            <span className="px-2 py-0.5 rounded text-xs font-medium bg-secondary text-foreground capitalize flex items-center gap-1">
                              <Mail className="w-3 h-3" />
                              {campaign.type === "email" ? "Email Campaign" : `${campaign.type} Campaign`}: {campaign.name}
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground mb-2">
                          Client: {campaign.client} | Status: {CampaignStatusConfig[campaign.status]?.label}
                          {campaign.sentAt && ` | Sent: ${format(new Date(campaign.sentAt), "MMM d, yyyy")}`}
                        </p>
                        {campaign.metrics && (
                          <div className="flex items-center gap-4 text-sm text-muted-foreground mb-2 flex-wrap">
                            <span>Metrics: {campaign.metrics.sent?.toLocaleString()} sent</span>
                            {campaign.metrics.opened !== undefined && (
                              <span>| {campaign.metrics.opened.toLocaleString()} opened ({campaign.metrics.openRate?.toFixed(1)}%)</span>
                            )}
                            {campaign.metrics.clicked !== undefined && (
                              <span>| {campaign.metrics.clicked.toLocaleString()} clicked</span>
                            )}
                            {campaign.metrics.revenue !== undefined && (
                              <span>| ${campaign.metrics.revenue.toLocaleString()} revenue</span>
                            )}
                            {campaign.metrics.clickRate !== undefined && (
                              <span>| CTR: {campaign.metrics.clickRate.toFixed(1)}%</span>
                            )}
                            {campaign.metrics.bounceRate !== undefined && (
                              <span>| Bounce: {campaign.metrics.bounceRate.toFixed(1)}%</span>
                            )}
                          </div>
                        )}
                        {campaign.emailDetails?.subject && (
                          <p className="text-sm font-medium text-foreground">
                            Subject: "{campaign.emailDetails.subject}"
                          </p>
                        )}
                      </div>
                      <span
                        className={cn(
                          "px-2 py-1 rounded text-xs font-medium shrink-0",
                          CampaignStatusConfig[campaign.status]?.bg,
                          CampaignStatusConfig[campaign.status]?.color
                        )}
                      >
                        {CampaignStatusConfig[campaign.status]?.label}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 mt-2 flex-wrap">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => navigate(`/campaigns/campaign/${campaign.id}`)}
                        className="gap-1.5"
                      >
                        <Eye className="w-4 h-4" />
                        View Details
                      </Button>
                      {can(Permission.CREATE_CONTENT) && (
                        <>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="gap-1.5"
                          >
                            <Edit className="w-4 h-4" />
                            Edit
                          </Button>
                          {campaign.status === "draft" && (
                            <Button
                              variant="ghost"
                              size="sm"
                              className="gap-1.5"
                            >
                              <Send className="w-4 h-4" />
                              Submit for Review
                            </Button>
                          )}
                          {campaign.status === "active" && (
                            <Button
                              variant="ghost"
                              size="sm"
                              className="gap-1.5"
                            >
                              <Pause className="w-4 h-4" />
                              Pause
                            </Button>
                          )}
                        </>
                      )}
                      <Button
                        variant="ghost"
                        size="sm"
                        className="gap-1.5"
                      >
                        <Download className="w-4 h-4" />
                        Export Report
                      </Button>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm">
                            <MoreHorizontal className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => navigate(`/campaigns/campaign/${campaign.id}`)}>
                            <Eye className="w-4 h-4 mr-2" />
                            View Details
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <Download className="w-4 h-4 mr-2" />
                            Export
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {totalPages > 1 && (
          <Pagination>
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious
                  href="#"
                  onClick={(e) => {
                    e.preventDefault();
                    setCurrentPage(p => Math.max(1, p - 1));
                  }}
                  className={currentPage === 1 ? "pointer-events-none opacity-50" : "cursor-pointer"}
                />
              </PaginationItem>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                <PaginationItem key={page}>
                  <PaginationLink
                    href="#"
                    onClick={(e) => {
                      e.preventDefault();
                      setCurrentPage(page);
                    }}
                    isActive={currentPage === page}
                    className="cursor-pointer"
                  >
                    {page}
                  </PaginationLink>
                </PaginationItem>
              ))}
              <PaginationItem>
                <PaginationNext
                  href="#"
                  onClick={(e) => {
                    e.preventDefault();
                    setCurrentPage(p => Math.min(totalPages, p + 1));
                  }}
                  className={currentPage === totalPages ? "pointer-events-none opacity-50" : "cursor-pointer"}
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        )}

        {paginatedCampaigns.length === 0 && (
          <div className="text-center py-12">
            <p className="text-muted-foreground">No campaigns found matching your filters.</p>
          </div>
        )}
      </div>

      {/* Create Campaign Modal */}
      <CreateCampaignModal 
        isOpen={isCreateModalOpen} 
        onClose={() => setIsCreateModalOpen(false)}
        onAddCampaign={(campaignData) => {
          // Handle campaign creation here
          toast.success("Campaign created successfully!");
        }}
      />
    </AppLayout>
  );
}

