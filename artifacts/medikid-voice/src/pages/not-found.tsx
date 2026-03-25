import { Link } from "wouter";
import { HeartCrack } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-kids-app flex flex-col items-center justify-center p-6 text-center font-sans">
      <HeartCrack className="w-24 h-24 text-pink-400 mb-6 drop-shadow-md" />
      
      <h1 className="text-5xl md:text-7xl font-black text-purple-800 mb-4 drop-shadow-sm">
        Oopsie!
      </h1>
      
      <p className="text-xl md:text-2xl text-purple-600 font-bold mb-10 max-w-md">
        Dr. Sparkle couldn't find the page you're looking for. It might be hiding!
      </p>
      
      <Link 
        href="/" 
        className="inline-flex items-center justify-center font-black rounded-3xl transition-all duration-100 gap-3 border-4 border-white/40 focus:outline-none focus:ring-4 focus:ring-purple-300 shadow-[0_8px_0_0_rgba(0,0,0,0.15)] hover:-translate-y-1 hover:shadow-[0_12px_0_0_rgba(0,0,0,0.15)] active:translate-y-[8px] active:shadow-[0_0px_0_0_rgba(0,0,0,0.15)] bg-gradient-to-b from-pink-400 to-pink-500 text-white px-10 py-5 text-xl"
      >
        Go Back Home
      </Link>
    </div>
  );
}
