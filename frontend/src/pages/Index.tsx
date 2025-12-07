import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ArrowRight, Heart, Sparkles, BookOpen, Quote } from "lucide-react";
import { Link } from "react-router-dom";
import { useBackendAuth } from "@/hooks/useBackendAuth";
import DailyQuote from "@/components/DailyQuote";
import heroImage from "@/assets/hero-yoga.jpg";

const Index = () => {
  const { user, loading } = useBackendAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && user) {
      if (user.onboardingCompleted === true) {
        navigate("/dashboard", { replace: true });
      } else {
        navigate("/onboarding", { replace: true });
      }
    }
  }, [user, loading, navigate]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-blue-50">
      {/* Simple Navigation */}
      <nav className="bg-white/80 backdrop-blur-sm border-b border-green-100 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-green-400 to-blue-500 flex items-center justify-center shadow-md">
              <Heart className="h-6 w-6 text-white" />
            </div>
            <span className="text-2xl font-bold bg-gradient-to-r from-green-600 to-blue-600 bg-clip-text text-transparent">
              YoGuide
            </span>
          </div>
          <div className="flex items-center gap-4">
            {!user ? (
              <>
                <Link to="/auth">
                  <Button variant="ghost" className="text-gray-700 hover:text-green-600">
                    Sign In
                  </Button>
                </Link>
                <Link to="/auth">
                  <Button className="bg-gradient-to-r from-green-500 to-blue-500 hover:from-green-600 hover:to-blue-600 text-white shadow-md">
                    Get Started
                  </Button>
                </Link>
              </>
            ) : (
              <Link to="/dashboard">
                <Button className="bg-gradient-to-r from-green-500 to-blue-500 hover:from-green-600 hover:to-blue-600 text-white shadow-md">
                  Go to Dashboard
                </Button>
              </Link>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section - Simple and Clean */}
      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-green-100 rounded-full text-green-700 text-sm font-medium">
                <Sparkles className="h-4 w-4" />
                Personalized Yoga Programs
              </div>

              <h1 className="text-5xl md:text-6xl font-bold text-gray-800 leading-tight">
                Your Personal
                <span className="block text-transparent bg-clip-text bg-gradient-to-r from-green-600 to-blue-600">
                  Yoga Guide
                </span>
              </h1>

              <p className="text-xl text-gray-600 leading-relaxed">
                Generate personalized yoga programs based on your age, fitness level, health concerns, and goals. 
                Explore our yoga pose library and get daily inspiration.
              </p>

              <div className="flex flex-wrap gap-4">
                <Link to={user ? "/dashboard" : "/onboarding"}>
                  <Button size="lg" className="bg-gradient-to-r from-green-500 to-blue-500 hover:from-green-600 hover:to-blue-600 text-white text-lg px-8 py-6 shadow-lg">
                    Start Your Journey <ArrowRight className="ml-2 h-5 w-5" />
                  </Button>
                </Link>
                <Link to="/poses">
                  <Button size="lg" variant="outline" className="text-lg px-8 py-6 border-2 border-green-300 hover:bg-green-50">
                    Explore Poses
                  </Button>
                </Link>
              </div>
            </div>

            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-br from-green-200 to-blue-200 rounded-3xl blur-2xl opacity-30"></div>
              <img
                src={heroImage}
                alt="Person practicing yoga"
                className="relative rounded-3xl shadow-2xl w-full object-cover aspect-[4/3]"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Daily Quote Section */}
      <section className="py-12 bg-white/50">
        <div className="container mx-auto px-4 max-w-4xl">
          <DailyQuote />
        </div>
      </section>

      {/* Features Section - Simple Grid */}
      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-gray-800 mb-4">Features</h2>
            <p className="text-xl text-gray-600">
              Everything you need for your yoga journey
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <Card className="p-8 text-center hover:shadow-lg transition-shadow border-2 border-green-100 hover:border-green-300">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-green-400 to-green-600 flex items-center justify-center mx-auto mb-4 shadow-md">
                <Sparkles className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-xl font-bold text-gray-800 mb-3">Personalized Assessment</h3>
              <p className="text-gray-600">
                Complete a simple assessment about your age, fitness level, health concerns, and goals to get a customized yoga program.
              </p>
            </Card>

            <Card className="p-8 text-center hover:shadow-lg transition-shadow border-2 border-green-100 hover:border-green-300">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center mx-auto mb-4 shadow-md">
                <BookOpen className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-xl font-bold text-gray-800 mb-3">Yoga Pose Library</h3>
              <p className="text-gray-600">
                Browse our comprehensive library of yoga poses with detailed instructions, benefits, and difficulty levels. Filter by type or difficulty.
              </p>
            </Card>

            <Card className="p-8 text-center hover:shadow-lg transition-shadow border-2 border-green-100 hover:border-green-300">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-purple-400 to-purple-600 flex items-center justify-center mx-auto mb-4 shadow-md">
                <Quote className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-xl font-bold text-gray-800 mb-3">Daily Inspiration</h3>
              <p className="text-gray-600">
                Get a new motivational quote every day to inspire and motivate you on your yoga journey.
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* How It Works - Simple Steps */}
      <section className="py-16 md:py-24 bg-white/50">
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-gray-800 mb-4">How It Works</h2>
            <p className="text-xl text-gray-600">
              Get started in three simple steps
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center space-y-4">
              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-green-400 to-green-600 flex items-center justify-center mx-auto shadow-lg">
                <span className="text-3xl font-bold text-white">1</span>
              </div>
              <h3 className="text-xl font-bold text-gray-800">Complete Assessment</h3>
              <p className="text-gray-600">
                Answer a few questions about your fitness level, health concerns, and wellness goals.
              </p>
            </div>

            <div className="text-center space-y-4">
              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center mx-auto shadow-lg">
                <span className="text-3xl font-bold text-white">2</span>
              </div>
              <h3 className="text-xl font-bold text-gray-800">Get Your Program</h3>
              <p className="text-gray-600">
                Receive a personalized yoga program tailored to your specific needs and goals.
              </p>
            </div>

            <div className="text-center space-y-4">
              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-purple-400 to-purple-600 flex items-center justify-center mx-auto shadow-lg">
                <span className="text-3xl font-bold text-white">3</span>
              </div>
              <h3 className="text-xl font-bold text-gray-800">Start Practicing</h3>
              <p className="text-gray-600">
                Follow your custom program, track your progress, and explore new poses from our library.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4 max-w-4xl text-center">
          <h2 className="text-4xl md:text-5xl font-bold text-gray-800 mb-6">
            Ready to Begin Your Yoga Journey?
          </h2>
          <p className="text-xl text-gray-600 mb-8">
            Join thousands of people who have transformed their health and wellness with personalized yoga programs.
          </p>
          <Link to={user ? "/dashboard" : "/onboarding"}>
            <Button size="lg" className="bg-gradient-to-r from-green-500 to-blue-500 hover:from-green-600 hover:to-blue-600 text-white text-lg px-12 py-6 shadow-lg">
              Get Started Free <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Simple Footer */}
      <footer className="bg-gray-50 border-t border-gray-200 py-8">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-2">
              <Heart className="h-5 w-5 text-green-600" />
              <span className="text-lg font-bold text-gray-800">YoGuide</span>
            </div>
            <div className="flex gap-6">
              <Link to="/poses" className="text-gray-600 hover:text-green-600 transition-colors">
                Pose Library
              </Link>
              {!user && (
                <Link to="/auth" className="text-gray-600 hover:text-green-600 transition-colors">
                  Sign In
                </Link>
              )}
            </div>
            <p className="text-sm text-gray-500">
              © 2025 YoGuide. Your personal yoga companion.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;
