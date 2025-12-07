import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

const MOTIVATIONAL_QUOTES = [
  {
    quote: "Yoga is the journey of the self, through the self, to the self.",
    author: "The Bhagavad Gita"
  },
  {
    quote: "The body benefits from movement, and the mind benefits from stillness.",
    author: "Sakyong Mipham"
  },
  {
    quote: "Yoga is not about touching your toes, it's about what you learn on the way down.",
    author: "Jigar Gor"
  },
  {
    quote: "Yoga is the practice of quieting the mind.",
    author: "Patanjali"
  },
  {
    quote: "Inhale the future, exhale the past.",
    author: "Unknown"
  },
  {
    quote: "Yoga is a light, which once lit, will never dim. The better your practice, the brighter your flame.",
    author: "B.K.S. Iyengar"
  },
  {
    quote: "The nature of yoga is to shine the light of awareness into the darkest corners of the body.",
    author: "Jason Crandell"
  },
  {
    quote: "Yoga teaches us to cure what need not be endured and endure what cannot be cured.",
    author: "B.K.S. Iyengar"
  },
  {
    quote: "You cannot always control what goes on outside, but you can always control what goes on inside.",
    author: "Unknown"
  },
  {
    quote: "Yoga is not a work-out, it is a work-in. And this is the point of spiritual practice; to make us teachable; to open up our hearts and focus our awareness so that we can know what we already know and be who we already are.",
    author: "Rolf Gates"
  },
  {
    quote: "The pose begins when you want to leave it.",
    author: "Baron Baptiste"
  },
  {
    quote: "Yoga is the perfect opportunity to be curious about who you are.",
    author: "Jason Crandell"
  },
  {
    quote: "Yoga is a dance between control and surrender - between pushing and letting go - and when to push and when to let go becomes part of the creative process, part of the open-ended exploration of your being.",
    author: "Joel Kramer"
  },
  {
    quote: "Yoga is not about self-improvement, it's about self-acceptance.",
    author: "Gurmukh Kaur Khalsa"
  },
  {
    quote: "The goal of yoga is to still the mind, to make it like a lake with no ripples.",
    author: "B.K.S. Iyengar"
  },
  {
    quote: "Yoga is the space where flower blossoms.",
    author: "Amit Ray"
  },
  {
    quote: "Yoga is a way to freedom. By its constant practice, we can free ourselves from fear, anguish, and loneliness.",
    author: "Indra Devi"
  },
  {
    quote: "Yoga is the fountain of youth. You're only as young as your spine is flexible.",
    author: "Bob Harper"
  },
  {
    quote: "Yoga is not about being good at something. It's about being good to yourself.",
    author: "Unknown"
  },
  {
    quote: "The very heart of yoga practice is 'abyhasa' - steady effort in the direction you want to go.",
    author: "Sally Kempton"
  }
];

const DailyQuote = () => {
  // Get quote based on day of year (so it changes daily)
  const getDailyQuote = () => {
    const today = new Date();
    const dayOfYear = Math.floor((today.getTime() - new Date(today.getFullYear(), 0, 0).getTime()) / 86400000);
    return MOTIVATIONAL_QUOTES[dayOfYear % MOTIVATIONAL_QUOTES.length];
  };

  const [currentQuote, setCurrentQuote] = useState(getDailyQuote());
  const [isRefreshing, setIsRefreshing] = useState(false);

  const refreshQuote = () => {
    setIsRefreshing(true);
    // Get a random quote (different from current)
    let newQuote;
    do {
      newQuote = MOTIVATIONAL_QUOTES[Math.floor(Math.random() * MOTIVATIONAL_QUOTES.length)];
    } while (newQuote.quote === currentQuote.quote);
    
    setTimeout(() => {
      setCurrentQuote(newQuote);
      setIsRefreshing(false);
    }, 300);
  };

  return (
    <Card className="p-6 bg-gradient-to-br from-green-50 to-blue-50 border-2 border-green-200 shadow-lg">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
          <h3 className="text-lg font-semibold text-gray-800">Daily Inspiration</h3>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={refreshQuote}
          disabled={isRefreshing}
          className="h-8 w-8 p-0"
        >
          <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
        </Button>
      </div>
      <blockquote className="text-xl md:text-2xl font-medium text-gray-800 italic mb-4 leading-relaxed">
        "{currentQuote.quote}"
      </blockquote>
      <p className="text-sm text-gray-600 text-right">— {currentQuote.author}</p>
    </Card>
  );
};

export default DailyQuote;

