import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { QrCode, ArrowLeft, Loader2, Link as LinkIcon, FileText, Palette } from "lucide-react";
import { Link } from "wouter";
import QRCodeLib from "qrcode";

const qrFormSchema = z.object({
  title: z.string().min(1, "QR Title is required"),
  type: z.enum(["URL", "Text"]),
  content: z.string().min(1, "Content is required").max(500, "Content cannot exceed 500 characters"),
  size: z.enum(["Small", "Medium", "Large"]),
  foregroundColor: z.string(),
  backgroundColor: z.string(),
}).superRefine((data, ctx) => {
  if (data.type === "URL") {
    const urlPattern = /^https?:\/\/.+/;
    if (!urlPattern.test(data.content)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Please enter a valid URL starting with http:// or https://",
        path: ["content"],
      });
    }
  }
});

type QRFormData = z.infer<typeof qrFormSchema>;

function LivePreview({ 
  content, 
  fgColor, 
  bgColor, 
  size 
}: { 
  content: string; 
  fgColor: string; 
  bgColor: string; 
  size: string;
}) {
  const [dataUrl, setDataUrl] = useState<string>("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setIsLoading(true);
    const sizeMap = { Small: 128, Medium: 200, Large: 280 };
    const pxSize = sizeMap[size as keyof typeof sizeMap] || 200;

    const timer = setTimeout(() => {
      QRCodeLib.toDataURL(content || "https://example.com", {
        width: pxSize,
        margin: 2,
        color: {
          dark: fgColor,
          light: bgColor,
        },
      }).then((url) => {
        setDataUrl(url);
        setIsLoading(false);
      }).catch(() => {
        setIsLoading(false);
      });
    }, 150);

    return () => clearTimeout(timer);
  }, [content, fgColor, bgColor, size]);

  if (isLoading || !dataUrl) {
    return (
      <div className="flex items-center justify-center" style={{ minHeight: 200 }}>
        <Skeleton className="w-48 h-48 rounded-md" />
      </div>
    );
  }

  return (
    <div 
      className="mx-auto rounded-md overflow-hidden transition-all duration-300"
      style={{ backgroundColor: bgColor }}
    >
      <img 
        src={dataUrl} 
        alt="QR Code Preview" 
        className="max-w-full h-auto"
      />
    </div>
  );
}

export default function QRBuilder() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const form = useForm<QRFormData>({
    resolver: zodResolver(qrFormSchema),
    defaultValues: {
      title: "",
      type: "URL",
      content: "",
      size: "Medium",
      foregroundColor: "#000000",
      backgroundColor: "#FFFFFF",
    },
  });

  const watchedValues = form.watch();

  const createMutation = useMutation({
    mutationFn: async (data: QRFormData) => {
      const res = await apiRequest("POST", "/api/qrcodes", data);
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/qrcodes"] });
      toast({ title: "QR code saved." });
      setLocation("/");
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to save QR code",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: QRFormData) => {
    createMutation.mutate(data);
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 bg-background border-b">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link href="/">
              <Button variant="ghost" size="icon" data-testid="button-back">
                <ArrowLeft className="h-5 w-5" />
              </Button>
            </Link>
            <div className="flex items-center gap-2">
              <div className="p-1.5 bg-primary rounded-md">
                <QrCode className="h-5 w-5 text-primary-foreground" />
              </div>
              <span className="text-xl font-semibold">Create QR Code</span>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <Card className="border-card-border">
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <QrCode className="h-5 w-5" />
                      QR Details
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <FormField
                      control={form.control}
                      name="title"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>QR Title *</FormLabel>
                          <FormControl>
                            <Input 
                              placeholder="My Website QR" 
                              data-testid="input-qr-title"
                              {...field} 
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="type"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>QR Type *</FormLabel>
                          <FormControl>
                            <RadioGroup
                              value={field.value}
                              onValueChange={field.onChange}
                              className="flex gap-4"
                            >
                              <div className="flex items-center space-x-2">
                                <RadioGroupItem value="URL" id="url" data-testid="radio-url" />
                                <Label htmlFor="url" className="flex items-center gap-1 cursor-pointer">
                                  <LinkIcon className="h-4 w-4" />
                                  URL
                                </Label>
                              </div>
                              <div className="flex items-center space-x-2">
                                <RadioGroupItem value="Text" id="text" data-testid="radio-text" />
                                <Label htmlFor="text" className="flex items-center gap-1 cursor-pointer">
                                  <FileText className="h-4 w-4" />
                                  Text
                                </Label>
                              </div>
                            </RadioGroup>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="content"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>
                            {watchedValues.type === "URL" ? "Website URL *" : "Text Content *"}
                          </FormLabel>
                          <FormControl>
                            {watchedValues.type === "URL" ? (
                              <Input 
                                placeholder="https://example.com" 
                                data-testid="input-content"
                                {...field} 
                              />
                            ) : (
                              <Textarea 
                                placeholder="Enter your text content here..."
                                className="min-h-[100px]"
                                data-testid="textarea-content"
                                {...field} 
                              />
                            )}
                          </FormControl>
                          <FormMessage />
                          <p className="text-xs text-muted-foreground">
                            {field.value.length}/500 characters
                          </p>
                        </FormItem>
                      )}
                    />
                  </CardContent>
                </Card>

                <Card className="border-card-border">
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Palette className="h-5 w-5" />
                      Appearance
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <FormField
                      control={form.control}
                      name="size"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Size</FormLabel>
                          <Select value={field.value} onValueChange={field.onChange}>
                            <FormControl>
                              <SelectTrigger data-testid="select-size">
                                <SelectValue placeholder="Select size" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="Small">Small (128px)</SelectItem>
                              <SelectItem value="Medium">Medium (256px)</SelectItem>
                              <SelectItem value="Large">Large (512px)</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="foregroundColor"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>QR Color</FormLabel>
                            <div className="flex items-center gap-2">
                              <FormControl>
                                <input
                                  type="color"
                                  className="h-10 w-14 cursor-pointer rounded-md border border-input"
                                  data-testid="input-fg-color"
                                  {...field}
                                />
                              </FormControl>
                              <Input 
                                value={field.value} 
                                onChange={field.onChange}
                                className="font-mono text-sm flex-1"
                                data-testid="input-fg-color-hex"
                              />
                            </div>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="backgroundColor"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Background</FormLabel>
                            <div className="flex items-center gap-2">
                              <FormControl>
                                <input
                                  type="color"
                                  className="h-10 w-14 cursor-pointer rounded-md border border-input"
                                  data-testid="input-bg-color"
                                  {...field}
                                />
                              </FormControl>
                              <Input 
                                value={field.value} 
                                onChange={field.onChange}
                                className="font-mono text-sm flex-1"
                                data-testid="input-bg-color-hex"
                              />
                            </div>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  </CardContent>
                </Card>

                <div className="flex gap-4">
                  <Link href="/" className="flex-1">
                    <Button 
                      type="button" 
                      variant="outline" 
                      className="w-full"
                      data-testid="button-cancel"
                    >
                      Cancel
                    </Button>
                  </Link>
                  <Button 
                    type="submit" 
                    className="flex-1"
                    disabled={createMutation.isPending}
                    data-testid="button-save-qr"
                  >
                    {createMutation.isPending ? (
                      <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    ) : null}
                    Save QR Code
                  </Button>
                </div>
              </form>
            </Form>
          </div>

          <div className="lg:sticky lg:top-24 lg:self-start">
            <Card className="border-card-border">
              <CardHeader>
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Live Preview
                </CardTitle>
              </CardHeader>
              <CardContent className="flex items-center justify-center p-8">
                <LivePreview
                  content={watchedValues.content}
                  fgColor={watchedValues.foregroundColor}
                  bgColor={watchedValues.backgroundColor}
                  size={watchedValues.size}
                />
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
