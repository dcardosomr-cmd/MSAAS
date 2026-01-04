import { useState, useMemo, useEffect, useCallback } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Conversation, Message } from "@/types/content";
import { contentService } from "@/services/contentService";
import { Paperclip, Send, Check, CheckCheck, File, Download, Building2 } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "@/components/ui/sonner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function Messages() {
  const { user } = useAuth();
  const [selectedConversation, setSelectedConversation] = useState<string | null>(null);
  const [selectedClient, setSelectedClient] = useState<string>("all");
  const [messageText, setMessageText] = useState("");
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);

  // Load conversations with current user ID
  const loadConversations = useCallback(() => {
    const loaded = contentService.getConversations(user?.id);
    setConversations(loaded);
  }, [user?.id]);

  // Load messages for selected conversation
  const loadMessages = useCallback(() => {
    if (!selectedConversation) {
      setMessages([]);
      return;
    }
    const loaded = contentService.getMessages(selectedConversation);
    setMessages(loaded);
  }, [selectedConversation]);

  // Initial load
  useEffect(() => {
    loadConversations();
  }, [loadConversations]);

  // Load messages when conversation changes
  useEffect(() => {
    loadMessages();
  }, [loadMessages]);

  // Poll for new messages and update unread counts every 3 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      loadConversations();
      if (selectedConversation) {
        loadMessages();
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [loadConversations, loadMessages, selectedConversation]);

  // Filter conversations by selected client
  const filteredConversations = useMemo(() => {
    if (selectedClient === "all") return conversations;
    return conversations.filter(c => c.clientName === selectedClient);
  }, [conversations, selectedClient]);

  // Handle conversation selection
  const handleConversationSelect = useCallback((conversationId: string) => {
    setSelectedConversation(conversationId);
    
    // Mark conversation as read when opened
    if (user?.id) {
      contentService.markConversationAsRead(conversationId, user.id);
      // Refresh conversations to update unread count
      loadConversations();
    }
  }, [user?.id, loadConversations]);

  const uniqueClients = useMemo(() => {
    return Array.from(new Set(conversations.map(c => c.clientName))).sort();
  }, [conversations]);

  const handleSendMessage = () => {
    if (!messageText.trim() || !selectedConversation) return;
    toast.success("Message sent");
    setMessageText("");
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Header with Client Selector */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Messages</h1>
            <p className="text-sm text-muted-foreground mt-1">Communicate with clients</p>
          </div>
          <div className="flex items-center gap-2">
            <Building2 className="w-4 h-4 text-muted-foreground" />
            <Select value={selectedClient} onValueChange={setSelectedClient}>
              <SelectTrigger className="w-[200px]">
                <SelectValue placeholder="Select Client" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Clients</SelectItem>
                {uniqueClients.map((client) => (
                  <SelectItem key={client} value={client}>
                    {client}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-280px)]">
          {/* Conversations List / Client List Sidebar */}
          <Card className="lg:col-span-1">
            <CardContent className="p-0 h-full flex flex-col">
              <div className="p-4 border-b">
                <h2 className="font-semibold text-foreground">Client List</h2>
              </div>
              <div className="flex-1 overflow-y-auto">
              {filteredConversations.map((conv) => (
                <div
                  key={conv.id}
                  onClick={() => handleConversationSelect(conv.id)}
                  className={cn(
                    "p-4 border-b cursor-pointer hover:bg-secondary/50 transition-colors",
                    selectedConversation === conv.id && "bg-secondary"
                  )}
                >
                  <div className="flex items-center justify-between mb-1">
                    <div className="font-medium text-foreground">{conv.clientName}</div>
                    {conv.unreadCount && conv.unreadCount > 0 && (
                      <span className="px-2 py-0.5 rounded-full bg-primary text-primary-foreground text-xs font-medium">
                        {conv.unreadCount}
                      </span>
                    )}
                  </div>
                  {conv.lastMessageAt && (
                    <div className="text-xs text-muted-foreground">
                      Last message: {format(new Date(conv.lastMessageAt), "MMM d, h:mm a")}
                    </div>
                  )}
                  {conv.agencyUserName && (
                    <div className="text-xs text-muted-foreground mt-1">
                      Contact: {conv.agencyUserName}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Messages */}
        <Card className="lg:col-span-2 flex flex-col">
          {selectedConversation ? (
            <>
              <CardContent className="p-0 flex-1 flex flex-col">
                <div className="p-4 border-b flex items-center justify-between">
                  <h2 className="font-semibold text-foreground">
                    {filteredConversations.find(c => c.id === selectedConversation)?.clientName}
                  </h2>
                  <span className="text-xs text-muted-foreground">
                    Conversation Thread
                  </span>
                </div>
                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                  {messages.map((msg) => {
                    const isOwn = msg.senderId === user?.id;
                    return (
                      <div
                        key={msg.id}
                        className={cn(
                          "flex gap-3",
                          isOwn && "flex-row-reverse"
                        )}
                      >
                        <div className={cn(
                          "max-w-[70%] rounded-lg p-3",
                          isOwn ? "bg-primary text-primary-foreground" : "bg-secondary text-foreground"
                        )}>
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-xs font-medium opacity-80">
                              [{msg.senderRole === "agency" ? "Agency" : "Client"}]
                            </span>
                            <span className="text-xs opacity-70">{msg.sender}</span>
                          </div>
                          <div className="text-sm mb-2">{msg.content}</div>
                          {msg.attachments && msg.attachments.length > 0 && (
                            <div className="mt-2 mb-2 space-y-2 border-t border-current/20 pt-2">
                              {msg.attachments.map((att) => (
                                <a
                                  key={att.id}
                                  href={att.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="flex items-center gap-2 text-xs underline hover:no-underline p-2 rounded bg-current/10 hover:bg-current/20 transition-colors"
                                >
                                  <File className="w-4 h-4" />
                                  <span className="flex-1">{att.name}</span>
                                  <Download className="w-3 h-3" />
                                </a>
                              ))}
                            </div>
                          )}
                          <div className="flex items-center gap-3 text-xs opacity-70 mt-2">
                            <span>{format(new Date(msg.sentAt || new Date()), "MMM d, h:mm a")}</span>
                            {isOwn && (
                              <span className="flex items-center gap-1">
                                {msg.readAt ? (
                                  <>
                                    <CheckCheck className="w-3 h-3" />
                                    <span>Read {format(new Date(msg.readAt), "h:mm a")}</span>
                                  </>
                                ) : msg.deliveredAt ? (
                                  <>
                                    <Check className="w-3 h-3" />
                                    <span>Delivered {format(new Date(msg.deliveredAt), "h:mm a")}</span>
                                  </>
                                ) : (
                                  <>
                                    <Check className="w-3 h-3 opacity-50" />
                                    <span>Sent</span>
                                  </>
                                )}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
                <div className="p-4 border-t">
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm">
                      <Paperclip className="w-4 h-4" />
                    </Button>
                    <Textarea
                      value={messageText}
                      onChange={(e) => setMessageText(e.target.value)}
                      placeholder="Type a message..."
                      className="min-h-[60px] resize-none"
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && !e.shiftKey) {
                          e.preventDefault();
                          handleSendMessage();
                        }
                      }}
                    />
                    <Button onClick={handleSendMessage} size="sm">
                      <Send className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </>
          ) : (
            <CardContent className="flex items-center justify-center h-full">
              <div className="text-center text-muted-foreground">
                <p>Select a conversation to start messaging</p>
              </div>
            </CardContent>
          )}
        </Card>
        </div>
      </div>
    </AppLayout>
  );
}

