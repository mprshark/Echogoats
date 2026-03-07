import Link from "next/link";
import { Home } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-black text-foreground p-4">
      <Card className="max-w-md w-full shadow-lg border-primary/20">
        <CardContent className="pt-6 flex flex-col items-center text-center space-y-6">
          <div className="relative w-20 h-20">
            <div className="absolute w-full h-full border-4 border-t-transparent border-blue-400 rounded-full"></div>
            <div className="absolute w-full h-full flex items-center justify-center">
              <span className="text-white text-2xl font-headline">404</span>
            </div>
            <div className="absolute top-0 left-0 w-full h-full border-4 border-blue-400 rounded-full opacity-20"></div>
          </div>
          
          <div className="space-y-2">
            <h1 className="font-headline text-3xl font-bold">Page Not Found</h1>
            <p className="font-body text-muted-foreground">
              The page you are looking for doesn't exist or has been moved.
            </p>
          </div>
          
          <Button asChild variant="default" className="gap-2">
            <Link href="/">
              <Home className="h-4 w-4" />
              <span>Return Home</span>
            </Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
} 