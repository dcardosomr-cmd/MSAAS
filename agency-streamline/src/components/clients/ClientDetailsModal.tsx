import { motion, AnimatePresence } from "framer-motion";
import { useMemo } from "react";
import { 
  X,
  Building2,
  Mail,
  Phone,
  MapPin,
  Briefcase,
  DollarSign,
  Calendar,
  CheckCircle2,
  Clock,
  XCircle,
  TrendingUp
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { contentService } from "@/services/contentService";

interface Client {
  id: number;
  name: string;
  email: string;
  phone: string;
  status: "active" | "pending" | "inactive";
  projects: number;
  revenue: string;
  lastActivity: string;
  industry: string;
}

interface ClientDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  client: Client | null;
}

const statusConfig = {
  active: {
    label: "Active",
    icon: CheckCircle2,
    className: "bg-success/10 text-success",
  },
  pending: {
    label: "Pending",
    icon: Clock,
    className: "bg-warning/10 text-warning",
  },
  inactive: {
    label: "Inactive",
    icon: XCircle,
    className: "bg-muted text-muted-foreground",
  },
};

export function ClientDetailsModal({ isOpen, onClose, client }: ClientDetailsModalProps) {
  if (!client) return null;

  const status = statusConfig[client.status];

  // Get projects for this client
  const projects = useMemo(() => {
    return contentService.getProjects({ client: client.name });
  }, [client.name]);

  // Calculate revenue metrics
  const revenueMetrics = useMemo(() => {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    let totalOneTimeRevenue = 0;
    let totalRecurringMonthlyRevenue = 0;
    let monthlyOneTimeRevenue = 0;

    // Separate one-time and recurring payments
    projects.forEach((project) => {
      const revenue = project.status === "completed" && project.spent !== undefined
        ? project.spent
        : (project.budget || 0);
      
      const paymentType = project.paymentType || "one-time";

      if (paymentType === "recurring") {
        // Recurring payments: count monthly amount
        totalRecurringMonthlyRevenue += revenue;
      } else {
        // One-time payments
        totalOneTimeRevenue += revenue;
        
        // Check if one-time payment is from current month
        const projectDate = project.startDate ? new Date(project.startDate) : 
                           (project.completedAt ? new Date(project.completedAt) : new Date(project.dueDate));
        const isCurrentMonth = projectDate.getMonth() === currentMonth && 
                              projectDate.getFullYear() === currentYear;
        
        if (isCurrentMonth) {
          monthlyOneTimeRevenue += revenue;
        }
      }
    });

    // Total revenue = one-time + recurring (recurring counted once for total)
    const totalRevenue = totalOneTimeRevenue + totalRecurringMonthlyRevenue;
    
    // Monthly revenue = one-time this month + all recurring monthly payments
    const monthlyRevenue = monthlyOneTimeRevenue + totalRecurringMonthlyRevenue;

    // Revenue by project type (grouped by project name/type) with payment type info
    const revenueByType = projects.reduce((acc, project) => {
      const type = project.name;
      const revenue = project.status === "completed" && project.spent !== undefined
        ? project.spent
        : (project.budget || 0);
      const paymentType = project.paymentType || "one-time";
      
      if (!acc[type]) {
        acc[type] = { 
          type, 
          oneTimeRevenue: 0, 
          recurringRevenue: 0,
          oneTimeCount: 0,
          recurringCount: 0,
        };
      }
      
      if (paymentType === "recurring") {
        acc[type].recurringRevenue += revenue;
        acc[type].recurringCount += 1;
      } else {
        acc[type].oneTimeRevenue += revenue;
        acc[type].oneTimeCount += 1;
      }
      
      return acc;
    }, {} as Record<string, { 
      type: string; 
      oneTimeRevenue: number; 
      recurringRevenue: number;
      oneTimeCount: number;
      recurringCount: number;
    }>);

    const revenueByTypeArray = Object.values(revenueByType).sort(
      (a, b) => (b.oneTimeRevenue + b.recurringRevenue) - (a.oneTimeRevenue + a.recurringRevenue)
    );

    return {
      totalRevenue,
      totalOneTimeRevenue,
      totalRecurringMonthlyRevenue,
      monthlyRevenue,
      monthlyOneTimeRevenue,
      revenueByType: revenueByTypeArray,
    };
  }, [projects]);

  // Format currency
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50"
          />

          {/* Modal Container */}
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 pointer-events-none">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-3xl max-h-[90vh] bg-card border border-border rounded-xl shadow-2xl overflow-hidden flex flex-col pointer-events-auto"
            >
              {/* Header */}
              <div className="flex items-center justify-between p-6 border-b border-border">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Building2 className="w-7 h-7 text-primary" />
                  </div>
                  <div>
                    <h2 className="text-xl font-semibold text-foreground">{client.name}</h2>
                    <p className="text-sm text-muted-foreground mt-1">{client.industry}</p>
                  </div>
                </div>
                <button
                  onClick={onClose}
                  className="p-2 rounded-md hover:bg-secondary transition-colors"
                >
                  <X className="w-5 h-5 text-muted-foreground" />
                </button>
              </div>

              {/* Content */}
              <div className="flex-1 overflow-y-auto p-6">
                <div className="space-y-6">
                  {/* Status Badge */}
                  <div className="flex items-center gap-2">
                    <status.icon className="w-4 h-4" />
                    <span className={cn(
                      "px-3 py-1 rounded-full text-sm font-medium",
                      status.className
                    )}>
                      {status.label}
                    </span>
                  </div>

                  {/* Contact Information */}
                  <div>
                    <h3 className="text-sm font-semibold text-foreground mb-4 uppercase tracking-wide">
                      Contact Information
                    </h3>
                    <div className="space-y-3">
                      <div className="flex items-center gap-3 p-3 rounded-lg bg-secondary/50">
                        <Mail className="w-5 h-5 text-muted-foreground" />
                        <div>
                          <p className="text-xs text-muted-foreground">Email</p>
                          <p className="text-sm font-medium text-foreground">{client.email}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 p-3 rounded-lg bg-secondary/50">
                        <Phone className="w-5 h-5 text-muted-foreground" />
                        <div>
                          <p className="text-xs text-muted-foreground">Phone</p>
                          <p className="text-sm font-medium text-foreground">{client.phone}</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Business Metrics */}
                  <div>
                    <h3 className="text-sm font-semibold text-foreground mb-4 uppercase tracking-wide">
                      Business Metrics
                    </h3>
                    <div className="space-y-4">
                      {/* Projects Count */}
                      <div className="p-4 rounded-lg bg-secondary/50 border border-border">
                        <div className="flex items-center gap-2 mb-2">
                          <Briefcase className="w-4 h-4 text-muted-foreground" />
                          <p className="text-xs text-muted-foreground">Projects</p>
                        </div>
                        <p className="text-2xl font-bold text-foreground">{projects.length}</p>
                      </div>

                      {/* Total Revenue */}
                      <div className="p-4 rounded-lg bg-secondary/50 border border-border">
                        <div className="flex items-center gap-2 mb-3">
                          <DollarSign className="w-4 h-4 text-muted-foreground" />
                          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Total Revenue</p>
                        </div>
                        <p className="text-2xl font-bold text-foreground mb-3">
                          {formatCurrency(revenueMetrics.totalRevenue)}
                        </p>
                        <div className="space-y-2 pt-2 border-t border-border/50">
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-muted-foreground">One-time payments</span>
                            <span className="font-medium text-foreground">
                              {formatCurrency(revenueMetrics.totalOneTimeRevenue)}
                            </span>
                          </div>
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-muted-foreground">Recurring (monthly)</span>
                            <span className="font-medium text-foreground">
                              {formatCurrency(revenueMetrics.totalRecurringMonthlyRevenue)}/mo
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Monthly Revenue */}
                      <div className="p-4 rounded-lg bg-secondary/50 border border-border">
                        <div className="flex items-center gap-2 mb-3">
                          <TrendingUp className="w-4 h-4 text-muted-foreground" />
                          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Monthly Revenue</p>
                        </div>
                        <p className="text-2xl font-bold text-foreground mb-3">
                          {formatCurrency(revenueMetrics.monthlyRevenue)}
                        </p>
                        <div className="space-y-2 pt-2 border-t border-border/50">
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-muted-foreground">One-time this month</span>
                            <span className="font-medium text-foreground">
                              {formatCurrency(revenueMetrics.monthlyOneTimeRevenue)}
                            </span>
                          </div>
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-muted-foreground">Recurring monthly</span>
                            <span className="font-medium text-foreground">
                              {formatCurrency(revenueMetrics.totalRecurringMonthlyRevenue)}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Revenue by Project Type */}
                      {revenueMetrics.revenueByType.length > 0 && (
                        <div>
                          <h4 className="text-xs font-semibold text-muted-foreground mb-3 uppercase tracking-wide">
                            Revenue by Project Type
                          </h4>
                          <div className="space-y-2">
                            {revenueMetrics.revenueByType.map((item) => (
                              <div
                                key={item.type}
                                className="p-3 rounded-lg bg-secondary/50 border border-border"
                              >
                                <div className="flex items-center justify-between mb-2">
                                  <p className="text-sm font-medium text-foreground">{item.type}</p>
                                  <p className="text-sm font-bold text-foreground">
                                    {formatCurrency(item.oneTimeRevenue + item.recurringRevenue)}
                                  </p>
                                </div>
                                <div className="space-y-1 text-xs">
                                  {item.oneTimeRevenue > 0 && (
                                    <div className="flex items-center justify-between text-muted-foreground">
                                      <span>One-time ({item.oneTimeCount} {item.oneTimeCount === 1 ? 'project' : 'projects'})</span>
                                      <span className="font-medium">{formatCurrency(item.oneTimeRevenue)}</span>
                                    </div>
                                  )}
                                  {item.recurringRevenue > 0 && (
                                    <div className="flex items-center justify-between text-muted-foreground">
                                      <span>Recurring ({item.recurringCount} {item.recurringCount === 1 ? 'project' : 'projects'})</span>
                                      <span className="font-medium">{formatCurrency(item.recurringRevenue)}/mo</span>
                                    </div>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Activity Information */}
                  <div>
                    <h3 className="text-sm font-semibold text-foreground mb-4 uppercase tracking-wide">
                      Activity
                    </h3>
                    <div className="flex items-center gap-3 p-3 rounded-lg bg-secondary/50">
                      <Calendar className="w-5 h-5 text-muted-foreground" />
                      <div>
                        <p className="text-xs text-muted-foreground">Last Activity</p>
                        <p className="text-sm font-medium text-foreground">{client.lastActivity}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="flex items-center justify-end gap-3 p-6 border-t border-border bg-secondary/50">
                <Button variant="outline" onClick={onClose}>
                  Close
                </Button>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}

