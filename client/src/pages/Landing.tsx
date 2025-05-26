import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Heart, ShoppingBag, Star, Zap } from "lucide-react";

export default function Landing() {
  const handleLogin = () => {
    window.location.href = "/api/login";
  };

  const features = [
    {
      icon: <Heart className="h-8 w-8 text-secondary" />,
      title: "Fashion Vibes",
      description: "Discover your style with our mood-based filtering system"
    },
    {
      icon: <ShoppingBag className="h-8 w-8 text-accent" />,
      title: "Curated Collection",
      description: "Premium dresses, makeup, watches, and shoes for every occasion"
    },
    {
      icon: <Star className="h-8 w-8 text-yellow-500" />,
      title: "Quality Guarantee",
      description: "Only the finest fashion items from trusted brands"
    },
    {
      icon: <Zap className="h-8 w-8 text-purple-500" />,
      title: "Fast Delivery",
      description: "Quick shipping across Bangladesh with multiple payment options"
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary via-gray-800 to-gray-900">
      {/* Header */}
      <header className="relative z-10 px-4 py-6">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <h1 className="text-3xl font-bold text-white">VibeFits</h1>
          <Button 
            onClick={handleLogin}
            className="bg-secondary hover:bg-red-600 text-white font-semibold px-6 py-2"
          >
            Login / Sign Up
          </Button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative px-4 py-16">
        <div className="max-w-7xl mx-auto text-center">
          <div className="mb-8">
            <h2 className="text-6xl md:text-7xl font-bold text-white mb-6">
              Discover Your
              <span className="block text-gradient bg-gradient-to-r from-secondary to-accent bg-clip-text text-transparent">
                Fashion Vibe
              </span>
            </h2>
            <p className="text-xl text-gray-300 max-w-2xl mx-auto mb-8">
              From chill to formal, explore a curated collection of fashion items that match your mood and style. 
              Shop dresses, makeup, watches, and shoes from the comfort of your home.
            </p>
            <Button 
              onClick={handleLogin}
              className="bg-secondary hover:bg-red-600 text-white text-lg px-8 py-4 rounded-lg font-semibold"
            >
              Start Shopping
            </Button>
          </div>

          {/* Hero Image */}
          <div className="relative max-w-4xl mx-auto">
            <div className="relative rounded-2xl overflow-hidden shadow-2xl">
              <img 
                src="https://images.unsplash.com/photo-1469334031218-e382a71b716b?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&h=600" 
                alt="Fashion model in elegant dress"
                className="w-full h-96 object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="px-4 py-16 bg-white/5 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto">
          <h3 className="text-4xl font-bold text-white text-center mb-12">
            Why Choose VibeFits?
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <Card key={index} className="bg-white/10 backdrop-blur-sm border-white/20 hover:bg-white/15 transition-colors">
                <CardContent className="p-6 text-center">
                  <div className="flex justify-center mb-4">
                    {feature.icon}
                  </div>
                  <h4 className="text-lg font-semibold text-white mb-2">
                    {feature.title}
                  </h4>
                  <p className="text-gray-300 text-sm">
                    {feature.description}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Fashion Modes Preview */}
      <section className="px-4 py-16">
        <div className="max-w-7xl mx-auto text-center">
          <h3 className="text-4xl font-bold text-white mb-8">
            Shop by Your Vibe
          </h3>
          <div className="flex flex-wrap justify-center gap-3 mb-12">
            {["Chill", "Classic", "Formal", "Casual", "Desi", "Vintage", "Bold", "Romantic", "Confident", "Retro", "Minimal"].map((mode) => (
              <div key={mode} className="px-6 py-3 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full text-white font-medium hover:bg-white/20 transition-colors cursor-pointer">
                {mode}
              </div>
            ))}
          </div>
          
          <Button 
            onClick={handleLogin}
            className="bg-accent hover:bg-teal-600 text-white text-lg px-8 py-4 rounded-lg font-semibold"
          >
            Explore Collections
          </Button>
        </div>
      </section>

      {/* CTA Section */}
      <section className="px-4 py-16 bg-secondary/10">
        <div className="max-w-4xl mx-auto text-center">
          <h3 className="text-4xl font-bold text-white mb-6">
            Ready to Find Your Perfect Style?
          </h3>
          <p className="text-xl text-gray-300 mb-8">
            Join thousands of fashion enthusiasts who trust VibeFits for their style needs. 
            Sign up now and get access to exclusive collections and special offers.
          </p>
          <Button 
            onClick={handleLogin}
            className="bg-secondary hover:bg-red-600 text-white text-xl px-12 py-6 rounded-lg font-bold"
          >
            Get Started Today
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="px-4 py-8 bg-black/20">
        <div className="max-w-7xl mx-auto text-center">
          <p className="text-gray-400">
            © 2024 VibeFits. All rights reserved. Made with ❤️ in Bangladesh.
          </p>
        </div>
      </footer>
    </div>
  );
}
