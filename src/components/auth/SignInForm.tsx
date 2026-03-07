"use client";

import type { FC } from 'react';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Input } from '@/components/ui/input';
import { signIn } from '@/lib/auth';
import { useToast } from "@/hooks/use-toast";
import { Loader2 } from 'lucide-react';

interface SignInFormProps {
  isLoaded?: boolean;
}

const SignInForm: FC<SignInFormProps> = ({ isLoaded = true }) => {
  const router = useRouter();
  const { toast } = useToast();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      const user = await signIn(identifier, password);

      if (user) {
        toast({
          title: "Sign In Successful",
          description: `Welcome back, ${user.email || user.username}!`,
        });
        
        if (user.role === 'admin') {
          router.push('/admin/dashboard');
        } else {
          router.push('/employee/dashboard');
        }
      } else {
        setError("Invalid credentials. Please try again.");
        toast({
          title: "Sign In Failed",
          description: "Invalid credentials. Please try again.",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error('Sign in error:', error);
      setError("An error occurred during sign in. Please try again.");
      toast({
        title: "Sign In Failed",
        description: "An error occurred during sign in. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div 
      className={`bg-black/30 backdrop-blur-lg rounded-lg border border-white/10 p-6 sm:p-8 w-full max-w-md shadow-2xl overflow-hidden ${isLoaded ? 'animate-scale-in delay-500' : 'opacity-0'}`}
      style={{ boxShadow: '0 0 30px rgba(68, 136, 255, 0.15)' }}
    >
      <h2 className="font-headline text-center text-white text-xl sm:text-2xl mb-4 sm:mb-6">
        Sign In
      </h2>
      
      <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
        <div className="space-y-1 sm:space-y-2">
          <label className="block text-white/80 text-sm mb-1">Email or Username</label>
          <div className="relative">
            <Input
              type="text"
              placeholder="your@email.com or username"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              required
              className="bg-white/5 border-white/10 text-white h-10 sm:h-12 px-3 sm:px-4 focus:border-blue-400 focus:ring-blue-400/30 text-sm sm:text-base"
            />
          </div>
        </div>
        
        <div className="space-y-1 sm:space-y-2">
          <label className="block text-white/80 text-sm mb-1">Password</label>
          <div className="relative">
            <Input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="bg-white/5 border-white/10 text-white h-10 sm:h-12 px-3 sm:px-4 focus:border-blue-400 focus:ring-blue-400/30 text-sm sm:text-base"
            />
          </div>
        </div>
        
        {error && (
          <div className="text-red-400 text-sm text-center">
            {error}
          </div>
        )}
        
        <button
          type="submit"
          disabled={isLoading}
          className="w-full h-10 sm:h-12 rounded font-medium relative overflow-hidden transition-all duration-300 hover:scale-105 focus:outline-none focus:ring-2 focus:ring-blue-400/50 focus:ring-offset-2 focus:ring-offset-black text-sm sm:text-base"
          style={{
            background: 'linear-gradient(90deg, #4488ff 0%, #0055cc 100%)',
            boxShadow: '0 0 15px rgba(68, 136, 255, 0.5)'
          }}
        >
          {isLoading ? (
            <Loader2 className="h-4 w-4 sm:h-5 sm:w-5 animate-spin mx-auto" />
          ) : (
            <span>SIGN IN</span>
          )}
        </button>
      </form>
    </div>
  );
};

export default SignInForm; 