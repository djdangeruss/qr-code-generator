import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Link } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { QRCode } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { 
  QrCode, 
  Plus, 
  LogOut, 
  Eye, 
  Trash2, 
  Link as LinkIcon, 
  FileText,
  Download,
  Loader2,
  AlertTriangle
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import QRCodeLib from "qrcode";

function QRCodeImage({ 
  content, 
  fgColor, 
  bgColor, 
  size 
}: { 
  content: string; 
  fgColor: string; 
  bgColor: string; 
  size: number;
}) {
  const [dataUrl, setDataUrl] = useState<string>("");

  useState(() => {
    QRCodeLib.toDataURL(content || "https://example.com", {
      width: size,
      margin: 2,
      color: {
        dark: fgColor,
        light: bgColor,
      },
    }).then(setDataUrl);
  });

  if (!dataUrl) {
    return <Skeleton className="w-full h-full" />;
  }

  return <img src={dataUrl} alt="QR Code" className="w-full h-full object-contain" />;
}

export default function Dashboard() {
  const { user, logoutMutation } = useAuth();
  const { toast } = useToast();
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [viewQR, setViewQR] = useState<QRCode | null>(null);
  const [downloadingId, setDownloadingId] = useState<number | null>(null);

  const { data: qrCodes, isLoading } = useQuery<QRCode[]>({
    queryKey: ["/api/qrcodes"],
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/qrcodes/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/qrcodes"] });
      toast({ title: "QR code deleted successfully" });
      setDeleteId(null);
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to delete QR code",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleDownload = async (qr: QRCode) => {
    setDownloadingId(qr.id);
    try {
      const sizeMap = { Small: 128, Medium: 256, Large: 512 };
      const size = sizeMap[qr.size as keyof typeof sizeMap] || 256;
      
      const dataUrl = await QRCodeLib.toDataURL(qr.content, {
        width: size,
        margin: 2,
        color: {
          dark: qr.foregroundColor,
          light: qr.backgroundColor,
        },
      });

      const link = document.createElement("a");
      link.href = dataUrl;
      link.download = `${qr.title.replace(/[^a-zA-Z0-9]/g, "_")}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      toast({
        title: "Download failed",
        description: "Could not generate QR code image",
        variant: "destructive",
      });
    } finally {
      setDownloadingId(null);
    }
  };

  const firstName = user?.fullName?.split(" ")[0] || "User";

  const getSizeInPx = (size: string) => {
    const sizeMap = { Small: 128, Medium: 256, Large: 512 };
    return sizeMap[size as keyof typeof sizeMap] || 256;
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 bg-background border-b">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-primary rounded-md">
              <QrCode className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="text-xl font-semibold">EasyQR Accounts</span>
          </div>
          <div className="flex items-center gap-4 flex-wrap">
            <span className="text-sm text-muted-foreground" data-testid="text-greeting">
              Hello, {firstName}
            </span>
            <Link href="/create">
              <Button data-testid="button-new-qr">
                <Plus className="h-4 w-4 mr-2" />
                New QR Code
              </Button>
            </Link>
            <Button 
              variant="ghost" 
              onClick={() => logoutMutation.mutate()}
              disabled={logoutMutation.isPending}
              data-testid="button-logout"
            >
              {logoutMutation.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
              ) : (
                <LogOut className="h-4 w-4 mr-2" />
              )}
              Log Out
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-semibold" data-testid="text-page-title">My QR Codes</h1>
          <p className="text-muted-foreground mt-1">
            Manage and download your QR codes
          </p>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(3)].map((_, i) => (
              <Card key={i} className="border-card-border">
                <CardContent className="p-6">
                  <Skeleton className="h-32 w-32 mx-auto mb-4" />
                  <Skeleton className="h-6 w-3/4 mb-2" />
                  <Skeleton className="h-4 w-1/2 mb-4" />
                  <div className="flex gap-2">
                    <Skeleton className="h-9 flex-1" />
                    <Skeleton className="h-9 w-9" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : !qrCodes || qrCodes.length === 0 ? (
          <Card className="border-card-border">
            <CardContent className="py-16 text-center">
              <div className="mx-auto w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-6">
                <QrCode className="h-8 w-8 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-medium mb-2" data-testid="text-empty-state">
                You don't have any QR codes yet
              </h3>
              <p className="text-muted-foreground mb-6">
                Click "New QR Code" to create your first one.
              </p>
              <Link href="/create">
                <Button data-testid="button-new-qr-empty">
                  <Plus className="h-4 w-4 mr-2" />
                  New QR Code
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {qrCodes.map((qr) => (
              <Card 
                key={qr.id} 
                className="border-card-border hover-elevate transition-all"
                data-testid={`card-qr-${qr.id}`}
              >
                <CardContent className="p-6">
                  <div className="aspect-square w-32 mx-auto mb-4 bg-white rounded-md p-2">
                    <QRCodeImage
                      content={qr.content}
                      fgColor={qr.foregroundColor}
                      bgColor={qr.backgroundColor}
                      size={120}
                    />
                  </div>
                  <div className="text-center mb-4">
                    <h3 className="font-medium truncate mb-1" data-testid={`text-title-${qr.id}`}>
                      {qr.title}
                    </h3>
                    <div className="flex items-center justify-center gap-2 flex-wrap">
                      <Badge variant="secondary" className="text-xs">
                        {qr.type === "URL" ? (
                          <LinkIcon className="h-3 w-3 mr-1" />
                        ) : (
                          <FileText className="h-3 w-3 mr-1" />
                        )}
                        {qr.type}
                      </Badge>
                      <Badge variant="outline" className="text-xs bg-green-500/10 text-green-600 border-green-500/20">
                        Active
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground mt-2">
                      Created {formatDistanceToNow(new Date(qr.createdAt), { addSuffix: true })}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button 
                      variant="outline" 
                      className="flex-1"
                      onClick={() => setViewQR(qr)}
                      data-testid={`button-view-${qr.id}`}
                    >
                      <Eye className="h-4 w-4 mr-2" />
                      View / Download
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="icon"
                      onClick={() => setDeleteId(qr.id)}
                      data-testid={`button-delete-${qr.id}`}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>

      <AlertDialog open={deleteId !== null} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <div className="mx-auto w-12 h-12 bg-destructive/10 rounded-full flex items-center justify-center mb-4">
              <AlertTriangle className="h-6 w-6 text-destructive" />
            </div>
            <AlertDialogTitle className="text-center">
              Are you sure you want to delete this QR code?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-center">
              This action cannot be undone. The QR code will be permanently deleted.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex-col sm:flex-row gap-2">
            <AlertDialogCancel className="w-full sm:w-auto" data-testid="button-cancel-delete">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              className="w-full sm:w-auto bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => deleteId && deleteMutation.mutate(deleteId)}
              disabled={deleteMutation.isPending}
              data-testid="button-confirm-delete"
            >
              {deleteMutation.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
              ) : null}
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Dialog open={viewQR !== null} onOpenChange={() => setViewQR(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{viewQR?.title}</DialogTitle>
          </DialogHeader>
          {viewQR && (
            <div className="space-y-6">
              <div 
                className="mx-auto rounded-md overflow-hidden"
                style={{ 
                  width: Math.min(getSizeInPx(viewQR.size), 300),
                  height: Math.min(getSizeInPx(viewQR.size), 300),
                  backgroundColor: viewQR.backgroundColor 
                }}
              >
                <QRCodeImage
                  content={viewQR.content}
                  fgColor={viewQR.foregroundColor}
                  bgColor={viewQR.backgroundColor}
                  size={Math.min(getSizeInPx(viewQR.size), 300)}
                />
              </div>
              <div className="text-center space-y-2">
                <p className="text-sm text-muted-foreground font-mono break-all">
                  {viewQR.content.length > 50 
                    ? `${viewQR.content.substring(0, 50)}...` 
                    : viewQR.content}
                </p>
                <div className="flex items-center justify-center gap-2">
                  <Badge variant="secondary" className="text-xs">
                    {viewQR.type}
                  </Badge>
                  <Badge variant="secondary" className="text-xs">
                    {viewQR.size}
                  </Badge>
                </div>
              </div>
              <div className="flex gap-2">
                <Button 
                  className="flex-1"
                  onClick={() => handleDownload(viewQR)}
                  disabled={downloadingId === viewQR.id}
                  data-testid="button-download-png"
                >
                  {downloadingId === viewQR.id ? (
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  ) : (
                    <Download className="h-4 w-4 mr-2" />
                  )}
                  Download PNG
                </Button>
                <Button 
                  variant="outline"
                  onClick={() => setViewQR(null)}
                  data-testid="button-close-view"
                >
                  Close
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
