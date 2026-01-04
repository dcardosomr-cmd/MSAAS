import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  X,
  Mail,
  Calendar,
  FileText,
  ChevronDown,
  Send,
  Sparkles,
  Layout
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/sonner";
import { CampaignType } from "@/types/content";

const clients = [
  "TechCorp Industries",
  "Green Solutions Ltd",
  "Nova Ventures",
  "Atlas Media Group",
  "Urban Development Co",
];

const campaignTypes: { id: CampaignType; label: string; icon: any; color: string; bg: string }[] = [
  { id: "email", label: "Email", icon: Mail, color: "text-blue-500", bg: "bg-blue-500/10" },
  { id: "social", label: "Social Media", icon: Sparkles, color: "text-pink-500", bg: "bg-pink-500/10" },
  { id: "display", label: "Display Ads", icon: Layout, color: "text-purple-500", bg: "bg-purple-500/10" },
  { id: "other", label: "Other", icon: FileText, color: "text-gray-500", bg: "bg-gray-500/10" },
];

const priorities = [
  { id: "urgent", label: "Urgent", color: "text-destructive", bg: "bg-destructive/10", border: "border-destructive" },
  { id: "high", label: "High", color: "text-warning", bg: "bg-warning/10", border: "border-warning" },
  { id: "medium", label: "Medium", color: "text-primary", bg: "bg-primary/10", border: "border-primary" },
  { id: "low", label: "Low", color: "text-muted-foreground", bg: "bg-muted", border: "border-muted-foreground" },
];

const emailTemplates = [
  {
    id: "newsletter",
    name: "Newsletter Template",
    description: "Professional newsletter layout",
    preview: "<div style='font-family: Arial, sans-serif; padding: 20px;'><h2>Newsletter Title</h2><p>Your content here...</p></div>",
  },
  {
    id: "promotional",
    name: "Promotional Email",
    description: "Eye-catching promotional layout",
    preview: "<div style='font-family: Arial, sans-serif; padding: 20px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white;'><h2>Special Offer!</h2><p>Don't miss out on our amazing deal...</p></div>",
  },
  {
    id: "announcement",
    name: "Announcement Template",
    description: "Clean announcement format",
    preview: "<div style='font-family: Arial, sans-serif; padding: 20px;'><h2>Important Announcement</h2><p>We're excited to share...</p></div>",
  },
  {
    id: "welcome",
    name: "Welcome Email",
    description: "Friendly welcome message",
    preview: "<div style='font-family: Arial, sans-serif; padding: 20px;'><h2>Welcome!</h2><p>Thanks for joining us...</p></div>",
  },
  {
    id: "blank",
    name: "Blank Template",
    description: "Start from scratch",
    preview: "",
  },
];

interface CreateCampaignModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddCampaign?: (campaign: any) => void;
}

export function CreateCampaignModal({ isOpen, onClose, onAddCampaign }: CreateCampaignModalProps) {
  const [campaignName, setCampaignName] = useState("");
  const [selectedClient, setSelectedClient] = useState(clients[0]);
  const [selectedType, setSelectedType] = useState<CampaignType>("email");
  const [selectedPriority, setSelectedPriority] = useState("medium");
  const [dueDate, setDueDate] = useState("");
  const [description, setDescription] = useState("");
  const [teamMembers, setTeamMembers] = useState<string[]>([]);
  
  // Email-specific fields
  const [subject, setSubject] = useState("");
  const [fromEmail, setFromEmail] = useState("");
  const [fromName, setFromName] = useState("");
  const [replyTo, setReplyTo] = useState("");
  const [previewText, setPreviewText] = useState("");
  const [htmlContent, setHtmlContent] = useState("");
  const [textContent, setTextContent] = useState("");
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);

  const availableTeamMembers = ["JD", "AS", "MK", "LT", "RB"];

  const toggleTeamMember = (member: string) => {
    setTeamMembers(prev => 
      prev.includes(member)
        ? prev.filter(m => m !== member)
        : [...prev, member]
    );
  };

  const handleTemplateSelect = (templateId: string) => {
    setSelectedTemplate(templateId);
    const template = emailTemplates.find(t => t.id === templateId);
    if (template && template.preview) {
      setHtmlContent(template.preview);
      toast.success(`Template "${template.name}" applied`);
    } else if (templateId === "blank") {
      setHtmlContent("");
      toast.success("Blank template selected");
    }
  };

  const handleSubmit = () => {
    if (!campaignName.trim()) {
      toast.error("Please enter a campaign name");
      return;
    }

    if (selectedType === "email") {
      if (!subject.trim() || !fromEmail.trim() || !fromName.trim()) {
        toast.error("Please fill in all required email fields");
        return;
      }
    }
    
    const campaignData = {
      name: campaignName,
      client: selectedClient,
      type: selectedType,
      priority: selectedPriority as "urgent" | "high" | "medium" | "low",
      dueDate: dueDate || new Date().toISOString().split('T')[0],
      description,
      team: teamMembers,
      emailDetails: selectedType === "email" ? {
        subject,
        fromEmail,
        fromName,
        replyTo: replyTo || undefined,
        previewText: previewText || undefined,
        htmlContent: htmlContent || undefined,
        textContent: textContent || undefined,
      } : undefined,
    };
    
    if (onAddCampaign) {
      onAddCampaign(campaignData);
    }
    
    // Reset form
    setCampaignName("");
    setSelectedClient(clients[0]);
    setSelectedType("email");
    setSelectedPriority("medium");
    setDueDate("");
    setDescription("");
    setTeamMembers([]);
    setSubject("");
    setFromEmail("");
    setFromName("");
    setReplyTo("");
    setPreviewText("");
    setHtmlContent("");
    setTextContent("");
    setSelectedTemplate(null);
    
    toast.success("Campaign created successfully!");
    onClose();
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

          {/* Modal Container - Centers the modal */}
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 pointer-events-none">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-4xl max-h-[90vh] bg-card border border-border rounded-xl shadow-2xl overflow-hidden flex flex-col pointer-events-auto"
            >
              {/* Header */}
              <div className="flex items-center justify-between p-4 border-b border-border">
                <h2 className="text-lg font-semibold text-foreground">Create New Campaign</h2>
                <button
                  onClick={onClose}
                  className="p-2 rounded-md hover:bg-secondary transition-colors"
                >
                  <X className="w-5 h-5 text-muted-foreground" />
                </button>
              </div>

              {/* Content */}
              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                {/* Campaign Name */}
                <div>
                  <label className="text-sm font-medium text-foreground mb-2 block">
                    Campaign Name <span className="text-destructive">*</span>
                  </label>
                  <input
                    type="text"
                    value={campaignName}
                    onChange={(e) => setCampaignName(e.target.value)}
                    placeholder="Enter campaign name"
                    className="w-full h-10 px-3 rounded-lg bg-secondary border-0 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                  />
                </div>

                {/* Client Selection */}
                <div>
                  <label className="text-sm font-medium text-foreground mb-2 block">
                    Client <span className="text-destructive">*</span>
                  </label>
                  <div className="relative">
                    <select
                      value={selectedClient}
                      onChange={(e) => setSelectedClient(e.target.value)}
                      className="w-full h-10 px-3 pr-10 rounded-lg bg-secondary border-0 text-sm text-foreground appearance-none focus:outline-none focus:ring-2 focus:ring-primary/50"
                    >
                      {clients.map(client => (
                        <option key={client} value={client}>{client}</option>
                      ))}
                    </select>
                    <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                  </div>
                </div>

                {/* Campaign Type */}
                <div>
                  <label className="text-sm font-medium text-foreground mb-2 block">
                    Campaign Type <span className="text-destructive">*</span>
                  </label>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {campaignTypes.map((type) => {
                      const Icon = type.icon;
                      const isSelected = selectedType === type.id;
                      return (
                        <button
                          key={type.id}
                          onClick={() => setSelectedType(type.id)}
                          className={cn(
                            "flex flex-col items-center gap-2 p-3 rounded-lg border transition-all",
                            isSelected
                              ? "border-primary bg-primary/10"
                              : "border-border bg-secondary hover:border-primary/50"
                          )}
                        >
                          <Icon className={cn("w-5 h-5", isSelected ? type.color : "text-muted-foreground")} />
                          <span className={cn("text-sm font-medium", isSelected ? "text-foreground" : "text-muted-foreground")}>
                            {type.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Email Templates Section - Only show for email campaigns */}
                {selectedType === "email" && (
                  <div>
                    <label className="text-sm font-medium text-foreground mb-2 block">
                      Email Templates
                    </label>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {emailTemplates.map((template) => {
                        const isSelected = selectedTemplate === template.id;
                        return (
                          <button
                            key={template.id}
                            onClick={() => handleTemplateSelect(template.id)}
                            className={cn(
                              "p-4 rounded-lg border text-left transition-all",
                              isSelected
                                ? "border-primary bg-primary/10"
                                : "border-border bg-secondary hover:border-primary/50"
                            )}
                          >
                            <div className="font-medium text-foreground mb-1">{template.name}</div>
                            <div className="text-xs text-muted-foreground">{template.description}</div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Email-Specific Fields - Only show for email campaigns */}
                {selectedType === "email" && (
                  <div className="space-y-4 border-t border-border pt-4">
                    <h3 className="text-sm font-semibold text-foreground">Email Details</h3>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="text-sm font-medium text-foreground mb-2 block">
                          Subject <span className="text-destructive">*</span>
                        </label>
                        <input
                          type="text"
                          value={subject}
                          onChange={(e) => setSubject(e.target.value)}
                          placeholder="Email subject line"
                          className="w-full h-10 px-3 rounded-lg bg-secondary border-0 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                        />
                      </div>

                      <div>
                        <label className="text-sm font-medium text-foreground mb-2 block">
                          From Name <span className="text-destructive">*</span>
                        </label>
                        <input
                          type="text"
                          value={fromName}
                          onChange={(e) => setFromName(e.target.value)}
                          placeholder="Sender name"
                          className="w-full h-10 px-3 rounded-lg bg-secondary border-0 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                        />
                      </div>

                      <div>
                        <label className="text-sm font-medium text-foreground mb-2 block">
                          From Email <span className="text-destructive">*</span>
                        </label>
                        <input
                          type="email"
                          value={fromEmail}
                          onChange={(e) => setFromEmail(e.target.value)}
                          placeholder="sender@example.com"
                          className="w-full h-10 px-3 rounded-lg bg-secondary border-0 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                        />
                      </div>

                      <div>
                        <label className="text-sm font-medium text-foreground mb-2 block">
                          Reply To
                        </label>
                        <input
                          type="email"
                          value={replyTo}
                          onChange={(e) => setReplyTo(e.target.value)}
                          placeholder="reply@example.com"
                          className="w-full h-10 px-3 rounded-lg bg-secondary border-0 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                        />
                      </div>

                      <div className="md:col-span-2">
                        <label className="text-sm font-medium text-foreground mb-2 block">
                          Preview Text
                        </label>
                        <input
                          type="text"
                          value={previewText}
                          onChange={(e) => setPreviewText(e.target.value)}
                          placeholder="Preview text shown in email clients"
                          className="w-full h-10 px-3 rounded-lg bg-secondary border-0 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-sm font-medium text-foreground mb-2 block">
                        HTML Content
                      </label>
                      <Textarea
                        value={htmlContent}
                        onChange={(e) => setHtmlContent(e.target.value)}
                        placeholder="Enter HTML email content..."
                        className="min-h-[200px] font-mono text-sm"
                      />
                    </div>

                    <div>
                      <label className="text-sm font-medium text-foreground mb-2 block">
                        Plain Text Content
                      </label>
                      <Textarea
                        value={textContent}
                        onChange={(e) => setTextContent(e.target.value)}
                        placeholder="Enter plain text email content..."
                        className="min-h-[150px]"
                      />
                    </div>
                  </div>
                )}

                {/* Priority */}
                <div>
                  <label className="text-sm font-medium text-foreground mb-2 block">
                    Priority
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {priorities.map((priority) => {
                      const isSelected = selectedPriority === priority.id;
                      return (
                        <button
                          key={priority.id}
                          onClick={() => setSelectedPriority(priority.id)}
                          className={cn(
                            "px-4 py-2 rounded-lg border text-sm font-medium transition-all",
                            isSelected
                              ? `${priority.bg} ${priority.color} ${priority.border} border-2`
                              : "border-border bg-secondary hover:border-primary/50 text-muted-foreground"
                          )}
                        >
                          {priority.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Due Date */}
                <div>
                  <label className="text-sm font-medium text-foreground mb-2 block">
                    Due Date
                  </label>
                  <div className="relative">
                    <input
                      type="date"
                      value={dueDate}
                      onChange={(e) => setDueDate(e.target.value)}
                      className="w-full h-10 px-3 pr-10 rounded-lg bg-secondary border-0 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                    />
                    <Calendar className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                  </div>
                </div>

                {/* Description */}
                <div>
                  <label className="text-sm font-medium text-foreground mb-2 block">
                    Description
                  </label>
                  <Textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Enter campaign description..."
                    className="min-h-[100px]"
                  />
                </div>

                {/* Team Members */}
                <div>
                  <label className="text-sm font-medium text-foreground mb-2 block">
                    Team Members
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {availableTeamMembers.map((member) => {
                      const isSelected = teamMembers.includes(member);
                      return (
                        <button
                          key={member}
                          onClick={() => toggleTeamMember(member)}
                          className={cn(
                            "px-3 py-1.5 rounded-lg border text-sm font-medium transition-all",
                            isSelected
                              ? "border-primary bg-primary/10 text-primary"
                              : "border-border bg-secondary hover:border-primary/50 text-muted-foreground"
                          )}
                        >
                          {member}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="flex items-center justify-end gap-3 p-4 border-t border-border">
                <Button
                  variant="outline"
                  onClick={onClose}
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleSubmit}
                  className="gap-2"
                >
                  <Send className="w-4 h-4" />
                  Create Campaign
                </Button>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}

